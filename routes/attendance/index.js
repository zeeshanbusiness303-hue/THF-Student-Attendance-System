const express = require("express");
const router = express.Router();

// Attendance mark API
router.use(require("./mark"));

// Student attendance history API
router.use("/history", require("./history"));
router.use("/correction", require("./correction"));
// Attendance correction history API
router.use("/correction-history", require("./correction-history"));
// Monthly attendance reports API
router.use("/reports", require("./reports"));
// Yesterday attendance API
router.use("/yesterday", require("./yesterday"));
router.use("/by-date", require("./attendance-by-date"));
module.exports = router;