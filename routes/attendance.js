
const express = require("express");
const router = express.Router();

const db = require("../database/db");

// Student Attendance Summary API
router.get("/my-summary", (req, res) => {

    try {

        // Check karo student login hai ya nahi
        if (!req.session.user || req.session.user.role !== "student") {
            return res.status(401).json({
                success: false,
                message: "Please login as a student first!"
            });
        }

        const studentId = req.session.user.student_id;

        // Attendance count nikalo
        const summary = db.prepare(`
            SELECT
                COUNT(CASE WHEN status = 'Present' THEN 1 END) AS present_days,
                COUNT(CASE WHEN status = 'Absent' THEN 1 END) AS absent_days,
                COUNT(CASE WHEN status = 'Leave' THEN 1 END) AS leave_days
            FROM attendance
            WHERE student_id = ?
        `).get(studentId);

        // Attendance percentage calculate karo
        const totalDays = summary.present_days + summary.absent_days;

        const percentage = totalDays > 0
            ? (summary.present_days / totalDays) * 100
            : 0;

        res.json({
            success: true,
            summary: {
                present_days: summary.present_days,
                absent_days: summary.absent_days,
                leave_days: summary.leave_days,
                percentage: percentage.toFixed(2)
            }
        });

    } catch (error) {

        console.log("Attendance Summary Error:", error);

        res.status(500).json({
            success: false,
            message: "Attendance summary load nahi ho saki!"
        });

    }

});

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

        // Data validation
        if (!student_id || !attendance_date || !status) {
            return res.status(400).json({
                success: false,
                message: "Please provide all attendance details!"
            });
        }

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


// Student Leave Request API
router.post("/leave-request", (req, res) => {

    try {

        // Student login check
        if (!req.session.user || req.session.user.role !== "student") {
            return res.status(401).json({
                success: false,
                message: "Please login as a student first!"
            });
        }

        const { start_date, end_date, reason } = req.body;

        // Required fields check
        if (!start_date || !end_date || !reason || !reason.trim()) {
            return res.status(400).json({
                success: false,
                message: "Please fill all leave details!"
            });
        }

        // Date validation
        if (
            !/^\d{4}-\d{2}-\d{2}$/.test(start_date) ||
            !/^\d{4}-\d{2}-\d{2}$/.test(end_date) ||
            start_date > end_date
        ) {
            return res.status(400).json({
                success: false,
                message: "Please enter valid leave dates!"
            });
        }

        // Database mein request save karo
        db.prepare(`
            INSERT INTO leave_requests
            (student_id, start_date, end_date, reason)
            VALUES (?, ?, ?, ?)
        `).run(
            req.session.user.student_id,
            start_date,
            end_date,
            reason.trim()
        );

        res.json({
            success: true,
            message: "Leave request submitted successfully!"
        });

    } catch (error) {

        console.log("Leave Request Error:", error);

        res.status(500).json({
            success: false,
            message: "Leave request submit nahi ho saki!"
        });

    }

});
// Teacher: Get All Leave Requests
router.get("/leave-requests", (req, res) => {

    try {

        if (!req.session.user || req.session.user.role !== "teacher") {
            return res.status(401).json({
                success: false,
                message: "Please login as a teacher first!"
            });
        }

        const requests = db.prepare(`
            SELECT
                leave_requests.id,
                students.student_name,
                students.roll_number,
                leave_requests.start_date,
                leave_requests.end_date,
                leave_requests.reason,
                leave_requests.status
            FROM leave_requests
            JOIN students
                ON leave_requests.student_id = students.id
            ORDER BY leave_requests.id DESC
        `).all();

        res.json({
            success: true,
            requests: requests
        });

    } catch (error) {

        console.log("Leave Requests Error:", error);

        res.status(500).json({
            success: false,
            message: "Leave requests load nahi ho sakin!"
        });

    }

});


// Teacher: Approve or Reject Leave Request
router.put("/leave-request/:id", (req, res) => {

    try {

        if (!req.session.user || req.session.user.role !== "teacher") {
            return res.status(401).json({
                success: false,
                message: "Please login as a teacher first!"
            });
        }

        const { status } = req.body;
        const requestId = Number(req.params.id);

        if (!Number.isInteger(requestId) || requestId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid leave request ID!"
            });
        }

        if (!["Approved", "Rejected"].includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid status!"
            });
        }

        const result = db.prepare(`
            UPDATE leave_requests
            SET status = ?, reviewed_by = ?
            WHERE id = ?
        `).run(
            status,
            req.session.user.teacher_id,
            requestId
        );

        if (result.changes === 0) {
            return res.status(404).json({
                success: false,
                message: "Leave request not found!"
            });
        }

        res.json({
            success: true,
            message: "Leave request " + status + " successfully!"
        });

    } catch (error) {

        console.log("Leave Review Error:", error);

        res.status(500).json({
            success: false,
            message: "Leave request update nahi ho saki!"
        });

    }

});


// Student: Apni Leave Requests ki History Dekho
router.get("/my-leave-requests", (req, res) => {

    try {

        if (!req.session.user || req.session.user.role !== "student") {
            return res.status(401).json({
                success: false,
                message: "Please login as a student first!"
            });
        }

        const requests = db.prepare(`
            SELECT
                id,
                start_date,
                end_date,
                reason,
                status,
                created_at
            FROM leave_requests
            WHERE student_id = ?
            ORDER BY id DESC
        `).all(req.session.user.student_id);

        res.json({
            success: true,
            requests: requests
        });

    } catch (error) {

        console.log("My Leave Requests Error:", error);

        res.status(500).json({
            success: false,
            message: "Leave requests load nahi ho sakin!"
        });

    }

});


// Student: Apni Attendance History Dekho
router.get("/my-history", (req, res) => {

    try {

        if (!req.session.user || req.session.user.role !== "student") {
            return res.status(401).json({
                success: false,
                message: "Please login as a student first!"
            });
        }

        const records = db.prepare(`
            SELECT attendance_date, status
            FROM attendance
            WHERE student_id = ?
            ORDER BY attendance_date DESC
        `).all(req.session.user.student_id);

        res.json({
            success: true,
            records: records
        });

    } catch (error) {

        console.log("Attendance History Error:", error);

        res.status(500).json({
            success: false,
            message: "Attendance history load nahi ho saki!"
        });

    }

});


module.exports = router;

