// Express aur Path import karo
const express = require("express");
const path = require("path");
const session = require("express-session");
const studentsRoutes = require("./routes/students");
const authRoutes = require("./routes/auth");
const { isTeacher } = require("./middleware/authMiddleware");
const attendanceRoutes = require("./routes/attendance/index");

// Express application banao
const app = express();
app.use(express.json());
// Session configuration
app.use(session({
    secret: "attendance-system-secret-key",
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        sameSite: "lax"
    }
}));

// Frontend folder connect karo
app.use(express.static(path.join(__dirname, "public")));
app.use("/api/students", isTeacher, studentsRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/attendance", attendanceRoutes);
app.use("/api/attendance", require("./routes/attendance.js"));
// Classes ki list lene ki API
app.get("/api/classes", (req, res) => {

    try {

        const db = require("./database/db");

        const classes = db.prepare(`
            SELECT * FROM classes
        `).all();

        res.json({
            success: true,
            classes: classes
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: "Classes load nahi ho sakin"
        });

    }

});

// Server ka port
const PORT = 3000;

// First API
app.get("/api/test", (req, res) => {
    res.json({
        success: true,
        message: "Our First API is Working!"
    });
});

// Server start karo
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});