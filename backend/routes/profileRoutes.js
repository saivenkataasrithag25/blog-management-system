const express = require("express");
const router = express.Router();

const {
    getProfile,
    updateProfile
} = require("../controllers/profileController");

const { protect } = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

// Get logged-in user's profile
router.get("/me", protect, getProfile);

// Update profile with optional profile image
router.put(
    "/me",
    protect,
    upload.single("profile_image"),
    updateProfile
);

module.exports = router;
