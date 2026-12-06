
const express = require("express");
const router = express.Router();

const db = require("../../database/db");

// Selected date ki saved attendance load karo
router.get("/:date", (req, res) => {
    try {
        // Teacher login check
        if (!req.session.user || req.session.user.role !== "teacher") {
            return res.status(401).json({
                success: false,
                message: "Please login as a teacher first!"
            });
        }

        const selectedDate = req.params.date;

        // Date validation
        if (!/^\d{4}-\d{2}-\d{2}$/.test(selectedDate)) {
            return res.status(400).json({
                success: false,
                message: "Invalid date format!"
            });
        }

        // Database se selected date ki attendance lao
        const records = db.prepare(`
            SELECT
                student_id,
                status,
                attendance_date
            FROM attendance
            WHERE attendance_date = ?
        `).all(selectedDate);

        res.json({
            success: true,
            records: records
        });

    } catch (error) {
        console.log("Selected Date Attendance Error:", error);

        res.status(500).json({
            success: false,
            message: "Selected date ki attendance load nahi ho saki!"
        });
    }
});

module.exports = router;
