const express = require("express");
const router = express.Router();

const db = require("../../database/db");

// Teacher: Monthly attendance report
router.get("/:studentId/:month", (req, res) => {
    try {
        // Teacher login check
        if (!req.session.user || req.session.user.role !== "teacher") {
            return res.status(401).json({
                success: false,
                message: "Please login as a teacher first!"
            });
        }

        const studentId = Number(req.params.studentId);
        const month = req.params.month;

        // Student ID validation
        if (!Number.isInteger(studentId) || studentId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid student ID!"
            });
        }

        // Month format validation: YYYY-MM
        if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
            return res.status(400).json({
                success: false,
                message: "Month format YYYY-MM hona chahiye!"
            });
        }

        // Student check
        const student = db.prepare(`
            SELECT id, student_name, roll_number
            FROM students
            WHERE id = ?
        `).get(studentId);

        if (!student) {
            return res.status(404).json({
                success: false,
                message: "Student not found!"
            });
        }

        // Monthly attendance totals
        const report = db.prepare(`
            SELECT
                COUNT(*) AS total_records,
                SUM(CASE WHEN status = 'Present' THEN 1 ELSE 0 END) AS present,
                SUM(CASE WHEN status = 'Absent' THEN 1 ELSE 0 END) AS absent,
                SUM(CASE WHEN status = 'Leave' THEN 1 ELSE 0 END) AS leave
            FROM attendance
            WHERE student_id = ?
            AND strftime('%Y-%m', attendance_date) = ?
        `).get(studentId, month);

        res.json({
            success: true,
            student: student,
            month: month,
            report: report
        });

    } catch (error) {
        console.log("Monthly Report Error:", error);

        res.status(500).json({
            success: false,
            message: "Monthly report load nahi ho saki!"
        });
    }
});

module.exports = router;