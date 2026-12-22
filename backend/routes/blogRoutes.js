const express = require("express");
const router = express.Router();

const {
    getAllBlogs,
    getBlogBySlug,
    getMyBlogs,
    createBlog,
    updateBlog,
    deleteBlog,
    searchBlogs
} = require("../controllers/blogController");

const { protect } = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

// Public routes
router.get("/search", searchBlogs);
router.get("/", getAllBlogs);
router.get("/slug/:slug", getBlogBySlug);

// Protected routes
router.get("/my-blogs", protect, getMyBlogs);

// Create blog with featured image upload
router.post(
    "/",
    protect,
    upload.single("featured_image"),
    createBlog
);

// Update blog with optional featured image upload
router.put(
    "/:id",
    protect,
    upload.single("featured_image"),
    updateBlog
);

// Delete blog
router.delete("/:id", protect, deleteBlog);

module.exports = router;
