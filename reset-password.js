const db = require("./database/db");
const bcrypt = require("bcryptjs");

// Naya password
const newPassword = "Zeeshan@123";

// Password hash karo
const passwordHash = bcrypt.hashSync(newPassword, 10);

// Zeeshan ka password update karo
const result = db.prepare(`
    UPDATE users
    SET password_hash = ?
    WHERE username = ?
`).run(passwordHash, "zeeshan44");

console.log("Password Reset Successfully!");
console.log("Username: zeeshan44");
console.log("New Password: Zeeshan@123");

db.close();