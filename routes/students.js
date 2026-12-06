
const express = require("express");
const router = express.Router();

const db = require("../database/db");
const bcrypt = require("bcryptjs");

const ACADEMIC_YEAR = "2026-2027";

// ==================================
// CLASS / COURSE FIND YA CREATE KARO
// ==================================

function getOrCreateClass(className) {

    const cleanName = className.trim();

    let classRecord = db.prepare(`
        SELECT id
        FROM classes
        WHERE LOWER(TRIM(class_name)) = LOWER(?)
        AND section = ''
        AND academic_year = ?
    `).get(cleanName, ACADEMIC_YEAR);

    if (classRecord) {
        return classRecord.id;
    }

    const result = db.prepare(`
        INSERT INTO classes (class_name, section, academic_year)
        VALUES (?, '', ?)
    `).run(cleanName, ACADEMIC_YEAR);

    return result.lastInsertRowid;
}


// ==================================
// STUDENTS KI LIST
// ==================================

router.get("/", (req, res) => {
    try {

        const students = db.prepare(`
            SELECT
                students.id,
                students.student_name,
                students.roll_number,
                students.class_id,
                students.is_active,
                classes.class_name,
                classes.section,
                users.username
            FROM students
            LEFT JOIN classes
            ON students.class_id = classes.id
            LEFT JOIN users
            ON students.user_id = users.id
        `).all();

        res.json({
            success: true,
            students: students
        });

    } catch (error) {

        console.log("GET STUDENTS ERROR:", error);

        res.status(500).json({
            success: false,
            message: "Students data load nahi ho saka"
        });
    }
});


// ==================================
// NAYA STUDENT ADD KARO
// ==================================

router.post("/", (req, res) => {
    try {

        const {
            username,
            password,
            student_name,
            roll_number,
            class_name
        } = req.body;

        if (
            !username ||
            !password ||
            !student_name ||
            !roll_number ||
            !class_name ||
            !String(class_name).trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "All fields are required!"
            });
        }

        if (String(password).length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must be at least 8 characters!"
            });
        }

        const passwordHash = bcrypt.hashSync(password, 10);

        const addStudent = db.transaction(() => {

            const classId = getOrCreateClass(class_name);

            const user = db.prepare(`
                INSERT INTO users (username, password_hash, role)
                VALUES (?, ?, 'student')
            `).run(username.trim(), passwordHash);

            db.prepare(`
                INSERT INTO students
                (user_id, student_name, roll_number, class_id)
                VALUES (?, ?, ?, ?)
            `).run(
                user.lastInsertRowid,
                student_name.trim(),
                roll_number.trim(),
                classId
            );
        });

        addStudent();

        res.status(201).json({
            success: true,
            message: "Student added successfully!"
        });

    } catch (error) {

        console.log("ADD STUDENT ERROR:", error);

        res.status(400).json({
            success: false,
            message: "Student could not be added. Check username and roll number."
        });
    }
});


// ==================================
// STUDENT PASSWORD RESET
// ==================================

router.put("/:id/reset-password", (req, res) => {
    try {

        const studentId = Number(req.params.id);
        const { password } = req.body;

        if (!Number.isInteger(studentId) || studentId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid student ID!"
            });
        }

        if (typeof password !== "string" || password.trim().length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must be at least 8 characters!"
            });
        }

        const student = db.prepare(`
            SELECT user_id
            FROM students
            WHERE id = ?
        `).get(studentId);

        if (!student || !student.user_id) {
            return res.status(404).json({
                success: false,
                message: "Student account not found!"
            });
        }

        const passwordHash = bcrypt.hashSync(password, 10);

        const result = db.prepare(`
            UPDATE users
            SET password_hash = ?
            WHERE id = ? AND role = 'student'
        `).run(passwordHash, student.user_id);

        if (result.changes === 0) {
            return res.status(404).json({
                success: false,
                message: "Student user account not found!"
            });
        }

        res.json({
            success: true,
            message: "Student password reset successfully!"
        });

    } catch (error) {

        console.log("RESET PASSWORD ERROR:", error);

        res.status(500).json({
            success: false,
            message: "Password reset nahi ho saka!"
        });
    }
});


// ==================================
// STUDENT INFORMATION UPDATE
// ==================================

router.put("/:id", (req, res) => {
    try {

        const studentId = Number(req.params.id);

        const {
            student_name,
            roll_number,
            class_name
        } = req.body;

        if (
            !Number.isInteger(studentId) ||
            studentId <= 0 ||
            !student_name ||
            !roll_number ||
            !class_name ||
            !String(class_name).trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide valid student information!"
            });
        }

        const updateStudent = db.transaction(() => {

            const classId = getOrCreateClass(class_name);

            const result = db.prepare(`
                UPDATE students
                SET
                    student_name = ?,
                    roll_number = ?,
                    class_id = ?
                WHERE id = ?
            `).run(
                student_name.trim(),
                roll_number.trim(),
                classId,
                studentId
            );

            return result;
        });

        const result = updateStudent();

        if (result.changes === 0) {
            return res.status(404).json({
                success: false,
                message: "Student not found!"
            });
        }

        res.json({
            success: true,
            message: "Student updated successfully!"
        });

    } catch (error) {

        console.log("UPDATE ERROR:", error);

        res.status(400).json({
            success: false,
            message: error.message
        });
    }
});


// ==================================
// STUDENT ACTIVATE
// ==================================

router.put("/:id/activate", (req, res) => {
    try {

        const studentId = Number(req.params.id);

        if (!Number.isInteger(studentId) || studentId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid student ID!"
            });
        }

        const result = db.prepare(`
            UPDATE students
            SET is_active = 1
            WHERE id = ? AND (is_active IS NULL OR is_active = 0)
        `).run(studentId);

        if (result.changes === 0) {
            return res.status(404).json({
                success: false,
                message: "Student not found or already active!"
            });
        }

        res.json({
            success: true,
            message: "Student activated successfully!"
        });

    } catch (error) {

        console.log("ACTIVATE ERROR:", error);

        res.status(400).json({
            success: false,
            message: error.message
        });
    }
});


// ==================================
// STUDENT DEACTIVATE
// ==================================

router.delete("/:id", (req, res) => {
    try {

        const studentId = Number(req.params.id);

        if (!Number.isInteger(studentId) || studentId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid student ID"
            });
        }

        const result = db.prepare(`
            UPDATE students
            SET is_active = 0
            WHERE id = ? AND is_active = 1
        `).run(studentId);

        if (result.changes === 0) {
            return res.status(404).json({
                success: false,
                message: "Student not found or already inactive!"
            });
        }

        res.json({
            success: true,
            message: "Student deactivated successfully! History محفوظ hai."
        });

    } catch (error) {

        console.log("DEACTIVATE ERROR:", error);

        res.status(400).json({
            success: false,
            message: error.message
        });
    }
});


// ==================================
// ROUTER EXPORT
// ==================================

module.exports = router;
