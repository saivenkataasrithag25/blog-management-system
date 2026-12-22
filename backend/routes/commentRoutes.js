const express = require("express");
const router = express.Router();

const {
    getComments,
    addComment,
    deleteComment
} = require("../controllers/commentController");

const { protect } = require("../middleware/authMiddleware");

// Get comments for a blog
router.get("/:blogId", getComments);

// Add a comment
router.post("/:blogId", protect, addComment);

// Delete a comment
router.delete("/:id", protect, deleteComment);

module.exports = router;
