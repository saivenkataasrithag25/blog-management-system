const express = require("express");
const router = express.Router();

const {
    getLikes,
    addLike,
    removeLike
} = require("../controllers/likeController");

const {
    protect,
    optionalProtect
} = require("../middleware/authMiddleware");

// Get likes (works for logged-in and guest users)
router.get("/:blogId", optionalProtect, getLikes);

// Add like (login required)
router.post("/:blogId", protect, addLike);

// Remove like (login required)
router.delete("/:blogId", protect, removeLike);

module.exports = router;
