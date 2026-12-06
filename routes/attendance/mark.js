
const express = require("express");
const router = express.Router();

// Database connection
// mark.js attendance folder ke andar hai,
// is liye database tak jane ke liye ../../ use hoga.
const db = require("../../database/db");

// Teacher Attendance Mark API
router.post("/mark", (req, res) => {
    try {
        // Check karo teacher login hai ya nahi
        if (!req.session.user || req.session.user.role !== "teacher") {
            return res.status(401).json({
                success: false,
                message: "Please login as a teacher first!"
            });
        }

        const { student_id, attendance_date, status } = req.body;

        // Required fields check
        if (!student_id || !attendance_date || !status) {
            return res.status(400).json({
                success: false,
                message: "Please provide all attendance details!"
            });
        }

        // Attendance status validation
        if (!["Present", "Absent", "Leave"].includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid attendance status!"
            });
        }

        // Attendance database mein save karo
        const result = db.prepare(`
            INSERT INTO attendance
            (student_id, marked_by, attendance_date, status)
            VALUES (?, ?, ?, ?)
            ON CONFLICT(student_id, attendance_date)
            DO UPDATE SET
                status = excluded.status,
                marked_by = excluded.marked_by
        `).run(
            student_id,
            req.session.user.teacher_id,
            attendance_date,
            status
        );

        res.json({
            success: true,
            message: "Attendance marked successfully!",
            attendance_id: result.lastInsertRowid
        });

    } catch (error) {
        console.log("Attendance Mark Error:", error);

        res.status(400).json({
            success: false,
            message: "Attendance already marked or invalid data!"
        });
    }
});

module.exports = router;
