const express = require("express");
const router = express.Router();

const { getDashboardData } = require("../controllers/adminController");
const { protect, adminOnly } = require("../middleware/authMiddleware");

// Only authenticated administrators can access dashboard data
router.get("/dashboard", protect, adminOnly, getDashboardData);

module.exports = router;
