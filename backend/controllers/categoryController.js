const Category = require("../models/Category");

// Get all categories
exports.getAllCategories = async (req, res) => {
    try {
        const categories = await Category.findAll();

        res.status(200).json({
            success: true,
            count: categories.length,
            categories
        });

    } catch (error) {
        console.error("Category loading error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to load categories."
        });
    }
};

// Create category
exports.createCategory = async (req, res) => {
    try {
        const { category_name, description } = req.body;

        if (!category_name || !category_name.trim()) {
            return res.status(400).json({
                success: false,
                message: "Category name is required."
            });
        }

        const categoryId = await Category.create(
            category_name.trim(),
            description
        );

        res.status(201).json({
            success: true,
            message: "Category created successfully.",
            category_id: categoryId
        });

    } catch (error) {
        console.error("Create category error:", error);

        res.status(error.code === "ER_DUP_ENTRY" ? 409 : 500).json({
            success: false,
            message: error.code === "ER_DUP_ENTRY"
                ? "This category already exists."
                : "Unable to create category."
        });
    }
};

// Update category
exports.updateCategory = async (req, res) => {
    try {
        const { category_name, description } = req.body;
        const { id } = req.params;

        if (!category_name || !category_name.trim()) {
            return res.status(400).json({
                success: false,
                message: "Category name is required."
            });
        }

        const updated = await Category.update(
            id,
            category_name.trim(),
            description
        );

        if (!updated) {
            return res.status(404).json({
                success: false,
                message: "Category not found."
            });
        }

        res.status(200).json({
            success: true,
            message: "Category updated successfully."
        });

    } catch (error) {
        console.error("Update category error:", error);

        res.status(error.code === "ER_DUP_ENTRY" ? 409 : 500).json({
            success: false,
            message: error.code === "ER_DUP_ENTRY"
                ? "This category name already exists."
                : "Unable to update category."
        });
    }
};

// Delete category
exports.deleteCategory = async (req, res) => {
    try {
        const { id } = req.params;

        const deleted = await Category.delete(id);

        if (!deleted) {
            return res.status(404).json({
                success: false,
                message: "Category not found."
            });
        }

        res.status(200).json({
            success: true,
            message: "Category deleted successfully."
        });

    } catch (error) {
        console.error("Delete category error:", error);

        res.status(500).json({
            success: false,
            message: error.code === "ER_ROW_IS_REFERENCED_2"
                ? "Cannot delete this category because blogs are using it."
                : "Unable to delete category."
        });
    }
};
