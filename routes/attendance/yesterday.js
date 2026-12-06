
const express = require("express");
const router = express.Router();

const db = require("../../database/db");

// Teacher: Pichlay din ki attendance load karna
router.get("/:date", (req, res) => {
    try {
        // Sirf teacher is API ko use kar sakta hai
        if (!req.session.user || req.session.user.role !== "teacher") {
            return res.status(401).json({
                success: false,
                message: "Please login as a teacher first!"
            });
        }

        const selectedDate = req.params.date;

        // Date format check
        if (!/^\d{4}-\d{2}-\d{2}$/.test(selectedDate)) {
            return res.status(400).json({
                success: false,
                message: "Invalid date format!"
            });
        }

        // Selected date se ek din pehle ki attendance
        const students = db.prepare(`
            SELECT
                students.id,
                students.student_name,
                students.roll_number,
                COALESCE(attendance.status, 'Not Marked') AS yesterday_status
            FROM students
            LEFT JOIN attendance
                ON students.id = attendance.student_id
                AND attendance.attendance_date = date(?, '-1 day')
            WHERE students.is_active = 1
            ORDER BY students.student_name
        `).all(selectedDate);

        res.json({
            success: true,
            students: students
        });

    } catch (error) {
        console.log("Yesterday Attendance Error:", error);

        res.status(500).json({
            success: false,
            message: "Yesterday attendance load nahi ho saki!"
        });
    }
});

module.exports = router;
