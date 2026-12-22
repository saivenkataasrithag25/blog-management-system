const express = require("express");
const router = express.Router();

const {
    getAllCategories,
    createCategory,
    updateCategory,
    deleteCategory
} = require("../controllers/categoryController");

const {
    protect,
    adminOnly
} = require("../middleware/authMiddleware");

// Public: Get all categories
router.get("/", getAllCategories);

// Admin only: Create category
router.post("/", protect, adminOnly, createCategory);

// Admin only: Update category
router.put("/:id", protect, adminOnly, updateCategory);

// Admin only: Delete category
router.delete("/:id", protect, adminOnly, deleteCategory);

module.exports = router;
