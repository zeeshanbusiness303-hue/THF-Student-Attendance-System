
const express = require("express");
const router = express.Router();

const db = require("../../database/db");

// Teacher: Kisi bhi student ki attendance history
router.get("/:studentId", (req, res) => {
    try {
        // Teacher login check
        if (!req.session.user || req.session.user.role !== "teacher") {
            return res.status(401).json({
                success: false,
                message: "Please login as a teacher first!"
            });
        }

        const studentId = Number(req.params.studentId);

        // Student ID validation
        if (!Number.isInteger(studentId) || studentId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid student ID!"
            });
        }

        // Student information check
        const student = db.prepare(`
            SELECT
                students.id,
                students.student_name,
                students.roll_number,
                classes.class_name,
                classes.section
            FROM students
            LEFT JOIN classes
                ON students.class_id = classes.id
            WHERE students.id = ?
        `).get(studentId);

        if (!student) {
            return res.status(404).json({
                success: false,
                message: "Student not found!"
            });
        }

        // Attendance history
        const records = db.prepare(`
            SELECT
                id,
                attendance_date,
                status,
                marked_by
            FROM attendance
            WHERE student_id = ?
            ORDER BY attendance_date DESC
        `).all(studentId);

        res.json({
            success: true,
            student: student,
            records: records
        });

    } catch (error) {
        console.log("Student Attendance History Error:", error);

        res.status(500).json({
            success: false,
            message: "Attendance history load nahi ho saki!"
        });
    }
});

module.exports = router;
