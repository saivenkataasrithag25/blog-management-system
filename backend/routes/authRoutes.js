const express = require("express");
const router = express.Router();

const { rateLimit } = require("express-rate-limit");

const {
    register,
    login,
    getMe
} = require("../controllers/authController");

const { protect } = require("../middleware/authMiddleware");

// Login rate limiter
const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 5, // Maximum 5 attempts
    message: {
        success: false,
        message: "Too many login attempts. Please try again after 15 minutes."
    },
    standardHeaders: true,
    legacyHeaders: false
});

// Register
router.post("/register", register);

// Login with rate limiting
router.post("/login", loginLimiter, login);

// Get current user
router.get("/me", protect, getMe);

module.exports = router;