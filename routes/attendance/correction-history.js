const express = require("express");
const router = express.Router();

const db = require("../../database/db");

// Teacher: Attendance correction history dekhna
router.get("/:attendanceId", (req, res) => {
    try {
        if (!req.session.user || req.session.user.role !== "teacher") {
            return res.status(401).json({
                success: false,
                message: "Please login as a teacher first!"
            });
        }

        const attendanceId = Number(req.params.attendanceId);

        if (!Number.isInteger(attendanceId) || attendanceId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid attendance ID!"
            });
        }

        const history = db.prepare(`
            SELECT
                ac.old_status,
                ac.new_status,
                ac.corrected_at,
                a.attendance_date,
                s.student_name,
                s.roll_number
            FROM attendance_corrections AS ac
            JOIN attendance AS a
                ON ac.attendance_id = a.id
            JOIN students AS s
                ON a.student_id = s.id
            WHERE ac.attendance_id = ?
            ORDER BY ac.corrected_at DESC
        `).all(attendanceId);

        res.json({
            success: true,
            history: history
        });

    } catch (error) {
        console.log("Correction History Error:", error);

        res.status(500).json({
            success: false,
            message: "Correction history load nahi ho saki!"
        });
    }
});

module.exports = router;