
const express = require("express");
const router = express.Router();

const db = require("../database/db");
const bcrypt = require("bcryptjs");

// ===============================
// TEACHER LOGIN API
// ===============================

router.post("/teacher-login", (req, res) => {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({
                success: false,
                message: "Username and password required!"
            });
        }

        const teacher = db.prepare(`
            SELECT
                users.id,
                users.username,
                users.password_hash,
                users.role,
                teachers.id AS teacher_id,
                teachers.teacher_name
            FROM users
            JOIN teachers
            ON users.id = teachers.user_id
            WHERE users.username = ?
            AND users.role = 'teacher'
        `).get(username);

        if (!teacher) {
            return res.status(401).json({
                success: false,
                message: "Invalid username or password!"
            });
        }

        const passwordMatch = bcrypt.compareSync(
            password,
            teacher.password_hash
        );

        if (!passwordMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid username or password!"
            });
        }

        req.session.user = {
            id: teacher.id,
            teacher_id: teacher.teacher_id,
            username: teacher.username,
            role: teacher.role
        };

        res.json({
            success: true,
            message: "Teacher login successful!",
            teacher: {
                id: teacher.teacher_id,
                name: teacher.teacher_name,
                username: teacher.username
            }
        });

    } catch (error) {
        console.log("Teacher Login Error:", error);

        res.status(500).json({
            success: false,
            message: "Login failed!"
        });
    }
});


// ===============================
// CHECK TEACHER SESSION
// ===============================

router.get("/check-session", (req, res) => {
    if (req.session.user && req.session.user.role === "teacher") {
        return res.json({
            success: true,
            message: "Teacher is logged in!",
            teacher: req.session.user
        });
    }

    res.status(401).json({
        success: false,
        message: "Teacher is not logged in!"
    });
});


// ===============================
// STUDENT LOGIN API
// ===============================

router.post("/student-login", (req, res) => {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({
                success: false,
                message: "Username and password required!"
            });
        }

        const student = db.prepare(`
            SELECT
                users.id,
                users.username,
                users.password_hash,
                users.role,
                students.id AS student_id,
                students.student_name
            FROM users
            JOIN students
            ON users.id = students.user_id
            WHERE users.username = ?
            AND users.role = 'student'
            AND students.is_active = 1
        `).get(username);

        if (!student) {
            return res.status(401).json({
                success: false,
                message: "Invalid username or password!"
            });
        }

        const passwordMatch = bcrypt.compareSync(
            password,
            student.password_hash
        );

        if (!passwordMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid username or password!"
            });
        }

        req.session.user = {
            id: student.id,
            student_id: student.student_id,
            username: student.username,
            role: student.role
        };

        res.json({
            success: true,
            message: "Student login successful!",
            student: {
                id: student.student_id,
                name: student.student_name,
                username: student.username
            }
        });

    } catch (error) {
        console.log("Student Login Error:", error);

        res.status(500).json({
            success: false,
            message: "Login failed!"
        });
    }
});


// ===============================
// LOGOUT API
// ===============================

router.post("/logout", (req, res) => {
    req.session.destroy((error) => {
        if (error) {
            return res.status(500).json({
                success: false,
                message: "Logout failed!"
            });
        }

        res.clearCookie("connect.sid");

        res.json({
            success: true,
            message: "Logout successful!"
        });
    });
});


// ===============================
// CHECK STUDENT SESSION
// ===============================

router.get("/student-check-session", (req, res) => {
    if (!req.session.user || req.session.user.role !== "student") {
        return res.status(401).json({
            success: false,
            message: "Please login as a student first!"
        });
    }

    const student = db.prepare(`
        SELECT student_name, roll_number, is_active
        FROM students
        WHERE id = ?
    `).get(req.session.user.student_id);

    if (!student || student.is_active !== 1) {
        return req.session.destroy(() => {
            res.clearCookie("connect.sid");

            res.status(401).json({
                success: false,
                message: "Your student account is inactive. Please contact your teacher."
            });
        });
    }

    res.json({
        success: true,
        message: "Student is logged in!",
        student: {
            name: student.student_name,
            roll_number: student.roll_number,
            username: req.session.user.username
        }
    });
});


module.exports = router;
