const db = require("./db");

// Users table create karo
db.exec(`
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        role TEXT NOT NULL CHECK (role IN ('student', 'teacher')),
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
`);

console.log("Users Table Created Successfully!");
// Classes table create karo
db.exec(`
    CREATE TABLE IF NOT EXISTS classes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        class_name TEXT NOT NULL,
        section TEXT NOT NULL,
        academic_year TEXT NOT NULL
    )
`);

console.log("Classes Table Created Successfully!");
// Students table create karo
db.exec(`
    CREATE TABLE IF NOT EXISTS students (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL UNIQUE,
        student_name TEXT NOT NULL,
        roll_number TEXT NOT NULL UNIQUE,
        class_id INTEGER,
        FOREIGN KEY (user_id) REFERENCES users(id),
        FOREIGN KEY (class_id) REFERENCES classes(id)
    )
`);

console.log("Students Table Created Successfully!");

// Students table mein active status add karo
const studentColumns = db.prepare("PRAGMA table_info(students)").all();

if (!studentColumns.some(column => column.name === "is_active")) {
    db.exec(`
        ALTER TABLE students
        ADD COLUMN is_active INTEGER NOT NULL DEFAULT 1
    `);
}

console.log("Student Active Status Ready!");
// Teachers table create karo
db.exec(`
    CREATE TABLE IF NOT EXISTS teachers (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL UNIQUE,
        teacher_name TEXT NOT NULL,
        FOREIGN KEY (user_id) REFERENCES users(id)
    )
`);

console.log("Teachers Table Created Successfully!");
// Attendance table create karo
db.exec(`
    CREATE TABLE IF NOT EXISTS attendance (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        student_id INTEGER NOT NULL,
        marked_by INTEGER NOT NULL,
        attendance_date TEXT NOT NULL,
        status TEXT NOT NULL CHECK (
            status IN ('Present', 'Absent', 'Leave')
        ),

        FOREIGN KEY (student_id) REFERENCES students(id),
        FOREIGN KEY (marked_by) REFERENCES teachers(id),

        UNIQUE (student_id, attendance_date)
    )
`);

console.log("Attendance Table Created Successfully!");
// Leave Requests table create karo
db.exec(`
    CREATE TABLE IF NOT EXISTS leave_requests (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        student_id INTEGER NOT NULL,
        start_date TEXT NOT NULL,
        end_date TEXT NOT NULL,
        reason TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'Pending'
            CHECK (status IN ('Pending', 'Approved', 'Rejected')),
        reviewed_by INTEGER,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,

        FOREIGN KEY (student_id) REFERENCES students(id),
        FOREIGN KEY (reviewed_by) REFERENCES teachers(id)
    )
`);

console.log("Leave Requests Table Created Successfully!");

// Attendance Corrections History Table
db.exec(`
    CREATE TABLE IF NOT EXISTS attendance_corrections (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        attendance_id INTEGER NOT NULL,
        old_status TEXT NOT NULL,
        new_status TEXT NOT NULL,
        corrected_by INTEGER NOT NULL,
        corrected_at DATETIME DEFAULT CURRENT_TIMESTAMP,

        FOREIGN KEY (attendance_id) REFERENCES attendance(id),
        FOREIGN KEY (corrected_by) REFERENCES teachers(id)
    )
`);

console.log("Attendance Corrections Table Created Successfully!");