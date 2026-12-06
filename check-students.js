const db = require("./database/db");

const students = db.prepare(`
    SELECT
        students.student_name,
        students.roll_number,
        users.username
    FROM students
    JOIN users
    ON students.user_id = users.id
`).all();

console.log(students);

db.close();