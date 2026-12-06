const db = require("./database/db");

// Class create karo
const result = db.prepare(`
    INSERT INTO classes (class_name, section, academic_year)
    VALUES (?, ?, ?)
`).run("Class 10", "A", "2026-2027");

console.log("Class Added Successfully!");
console.log("Class ID:", result.lastInsertRowid);

db.close();