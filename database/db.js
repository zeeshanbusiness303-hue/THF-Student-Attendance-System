
const Database = require("better-sqlite3");
const path = require("path");

// Database file ka path
const dbPath = path.join(__dirname, "attendance.db");

// SQLite database connect karo
const db = new Database(dbPath);

// Foreign keys enable karo
db.pragma("foreign_keys = ON");

// Database connection check
console.log("SQLite Database Connected Successfully!");

// Database ko export karo
module.exports = db;
