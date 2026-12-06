
const db = require("./database/db");
const bcrypt = require("bcryptjs");

// Teacher ki login information
const username = "teacher01";
const password = "Teacher@123";
const teacherName = "Admin Teacher";

// Password hash karo
const passwordHash = bcrypt.hashSync(password, 10);

// Database transaction
const addTeacher = db.transaction(() => {

    // Users table mein account banao
    const user = db.prepare(`
        INSERT INTO users (username, password_hash, role)
        VALUES (?, ?, 'teacher')
    `).run(username, passwordHash);

    // Teachers table mein information save karo
    db.prepare(`
        INSERT INTO teachers (user_id, teacher_name)
        VALUES (?, ?)
    `).run(user.lastInsertRowid, teacherName);

});

// Account create karo
try {
    addTeacher();

    console.log("Teacher Account Created Successfully!");
    console.log("Username:", username);
    console.log("Password:", password);

} catch (error) {
    console.log("Teacher Account Error:", error.message);

} finally {
    db.close();
}
