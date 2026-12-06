const db = require("./database/db");

// Database ki tamam tables check karo
const tables = db.prepare(`
    SELECT name
    FROM sqlite_master
    WHERE type = 'table'
    AND name NOT LIKE 'sqlite_%'
`).all();

console.log("Database Tables:");

tables.forEach((table, index) => {
    console.log(`${index + 1}. ${table.name}`);
});

db.close();