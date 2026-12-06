const express = require("express");
const router = express.Router();

const db = require("../../database/db");

// Teacher: Attendance correct karna
router.put("/:attendanceId", (req, res) => {
    try {
        // Teacher login check
        if (!req.session.user || req.session.user.role !== "teacher") {
            return res.status(401).json({
                success: false,
                message: "Please login as a teacher first!"
            });
        }

        const attendanceId = Number(req.params.attendanceId);
        const { status } = req.body;

        // Attendance ID check
        if (!Number.isInteger(attendanceId) || attendanceId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid attendance ID!"
            });
        }

        // New status check
        if (!["Present", "Absent", "Leave"].includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid attendance status!"
            });
        }

        // Database transaction
        const correctAttendance = db.transaction(() => {

            // Purani attendance hasil karo
            const oldAttendance = db.prepare(`
                SELECT id, status
                FROM attendance
                WHERE id = ?
            `).get(attendanceId);

            if (!oldAttendance) {
                throw new Error("ATTENDANCE_NOT_FOUND");
            }

            // Agar status same hai
            if (oldAttendance.status === status) {
                throw new Error("SAME_STATUS");
            }

            // Attendance update karo
            db.prepare(`
                UPDATE attendance
                SET status = ?,
                    marked_by = ?
                WHERE id = ?
            `).run(
                status,
                req.session.user.teacher_id,
                attendanceId
            );

            // Correction history save karo
            db.prepare(`
                INSERT INTO attendance_corrections
                (
                    attendance_id,
                    old_status,
                    new_status,
                    corrected_by
                )
                VALUES (?, ?, ?, ?)
            `).run(
                attendanceId,
                oldAttendance.status,
                status,
                req.session.user.teacher_id
            );

        });

        // Transaction run karo
        correctAttendance();

        res.json({
            success: true,
            message: "Attendance corrected successfully!"
        });

    } catch (error) {

        console.log("Attendance Correction Error:", error);

        if (error.message === "ATTENDANCE_NOT_FOUND") {
            return res.status(404).json({
                success: false,
                message: "Attendance record not found!"
            });
        }

        if (error.message === "SAME_STATUS") {
            return res.status(400).json({
                success: false,
                message: "Attendance already has this status!"
            });
        }

        res.status(500).json({
            success: false,
            message: "Attendance correction failed!"
        });
    }
});

module.exports = router;