const Blog = require("../models/Blog");
const { pool } = require("../config/db");
const fs = require("fs");
const path = require("path");
const sanitizeHtml = require("sanitize-html");

// Generate URL-friendly slug
function generateSlug(title) {
    return title
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9\s-]/g, "")
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-");
}

// Sanitize blog content to prevent stored XSS
function sanitizeBlogContent(content) {
    return sanitizeHtml(content, {
        allowedTags: [
            "h1", "h2", "h3", "h4",
            "p", "br", "b", "strong",
            "i", "em", "u", "s",
            "ul", "ol", "li",
            "blockquote", "pre", "code",
            "a"
        ],
        allowedAttributes: {
            "a": ["href", "target", "rel"]
        },
        allowedSchemes: ["http", "https", "mailto"],
        transformTags: {
            "a": sanitizeHtml.simpleTransform(
                "a",
                { rel: "nofollow noopener noreferrer" },
                true
            )
        }
    });
}

// Validate blog input
function validateBlogInput(data, isUpdate = false) {
    const { title, content, category_id, status } = data;

    if (typeof title !== "string" || !title.trim()) {
        return "Blog title is required.";
    }

    if (title.trim().length < 3 || title.trim().length > 200) {
        return "Title must contain between 3 and 200 characters.";
    }

    if (typeof content !== "string" || !content.trim()) {
        return "Blog content is required.";
    }

    if (content.length > 200000) {
        return "Blog content cannot exceed 200000 characters.";
    }

    if (
        category_id !== undefined &&
        category_id !== null &&
        category_id !== "" &&
        (!/^\d+$/.test(String(category_id)) || Number(category_id) < 1)
    ) {
        return "Invalid category ID.";
    }

    if (isUpdate && !["draft", "published"].includes(status)) {
        return "Invalid blog status.";
    }

    if (!isUpdate && status !== undefined &&
        !["draft", "published"].includes(status)) {
        return "Invalid blog status.";
    }

    return null;
}

// Check whether a user owns a blog or is an admin
function canManageBlog(blog, user) {
    return (
        blog &&
        (
            user.role === "admin" ||
            Number(blog.user_id) === Number(user.user_id)
        )
    );
}

// Delete uploaded image safely
function deleteUploadedImage(imagePath) {
    if (!imagePath || !imagePath.startsWith("/uploads/")) {
        return;
    }

    const filename = path.basename(imagePath);

    const filePath = path.join(
        __dirname,
        "../../public/uploads",
        filename
    );

    if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
    }
}

// ========================================
// CREATE BLOG
// ========================================

exports.createBlog = async (req, res) => {
    try {
        const {
            title,
            content,
            category_id,
            featured_image,
            status
        } = req.body;

        // Validate blog input
        const validationError = validateBlogInput({
            title,
            content,
            category_id,
            status
        });

        if (validationError) {
            if (req.file && fs.existsSync(req.file.path)) {
                fs.unlinkSync(req.file.path);
            }

            return res.status(400).json({
                success: false,
                message: validationError
            });
        }

        const blogStatus = status || "draft";

        if (category_id) {
            const [categories] = await pool.execute(
                "SELECT category_id FROM categories WHERE category_id = ?",
                [category_id]
            );

            if (categories.length === 0) {
                if (req.file) fs.unlinkSync(req.file.path);

                return res.status(400).json({
                    success: false,
                    message: "Selected category does not exist."
                });
            }
        }

        const slug = generateSlug(title);

        if (!slug) {
            if (req.file) fs.unlinkSync(req.file.path);

            return res.status(400).json({
                success: false,
                message: "Please provide a valid blog title."
            });
        }

        const [existingSlugs] = await pool.execute(
            "SELECT blog_id FROM blogs WHERE slug = ?",
            [slug]
        );

        if (existingSlugs.length > 0) {
            if (req.file) fs.unlinkSync(req.file.path);

            return res.status(409).json({
                success: false,
                message: "A blog with a similar title already exists."
            });
        }

        const imagePath = req.file
            ? `/uploads/${req.file.filename}`
            : (featured_image || null);

        const safeContent = sanitizeBlogContent(content);

        const blogId = await Blog.create({
            user_id: req.user.user_id,
            category_id: category_id || null,
            title: title.trim(),
            slug,
            content: safeContent,
            featured_image: imagePath,
            status: blogStatus
        });

        res.status(201).json({
            success: true,
            message: "Blog created successfully!",
            blog_id: blogId,
            slug,
            featured_image: imagePath
        });

    } catch (error) {
        if (req.file && fs.existsSync(req.file.path)) {
            fs.unlinkSync(req.file.path);
        }

        console.error("Create Blog Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to create blog."
        });
    }
};

// ========================================
// GET ALL PUBLISHED BLOGS
// ========================================

exports.getAllBlogs = async (req, res) => {
    try {
        const blogs = await Blog.findAll();

        res.status(200).json({
            success: true,
            count: blogs.length,
            blogs
        });

    } catch (error) {
        console.error("Fetch Blogs Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to fetch blogs."
        });
    }
};

// ========================================
// SEARCH, FILTER, SORT AND PAGINATE BLOGS
// ========================================
exports.searchBlogs = async (req, res) => {
    try {
        const {
            search = "",
            category = "",
            sort = "latest",
            page = "1",
            limit = "6"
        } = req.query;

        // Ensure query parameters are strings
        if (
            typeof search !== "string" ||
            typeof category !== "string" ||
            typeof sort !== "string" ||
            typeof page !== "string" ||
            typeof limit !== "string"
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid search parameters."
            });
        }

        // Validate search text
        if (search.trim().length > 200) {
            return res.status(400).json({
                success: false,
                message: "Search text cannot exceed 200 characters."
            });
        }

        // Validate category
        if (
            category !== "" &&
            (!/^\d+$/.test(category) || Number(category) < 1)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid category."
            });
        }

        // Validate sorting option
        const allowedSortOptions = [
            "latest",
            "oldest",
            "popular"
        ];

        if (!allowedSortOptions.includes(sort)) {
            return res.status(400).json({
                success: false,
                message: "Invalid sorting option."
            });
        }

        // Validate pagination
        const pageNumber = Number(page);
        const limitNumber = Number(limit);

        if (
            !/^\d+$/.test(page) ||
            !/^\d+$/.test(limit) ||
            !Number.isSafeInteger(pageNumber) ||
            pageNumber < 1 ||
            !Number.isSafeInteger(limitNumber) ||
            limitNumber < 1
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid pagination values."
            });
        }

        // Fetch filtered blogs
        const result = await Blog.searchBlogs({
            search: search.trim(),
            category,
            sort,
            page: pageNumber,
            limit: Math.min(limitNumber, 50)
        });

        res.status(200).json({
            success: true,
            ...result
        });

    } catch (error) {
        console.error("Search Blogs Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to search blogs."
        });
    }
};


// ========================================
// GET SINGLE BLOG
// ========================================

exports.getBlogBySlug = async (req, res) => {
    try {
        const { slug } = req.params;

        const blog = await Blog.findBySlug(slug);

        if (!blog) {
            return res.status(404).json({
                success: false,
                message: "Blog not found."
            });
        }

        await Blog.incrementViews(blog.blog_id);

        res.status(200).json({
            success: true,
            blog: {
                ...blog,
                views: blog.views + 1
            }
        });

    } catch (error) {
        console.error("Fetch Single Blog Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to fetch blog."
        });
    }
};

// ========================================
// GET MY BLOGS
// ========================================

exports.getMyBlogs = async (req, res) => {
    try {
        const blogs = await Blog.findByUser(req.user.user_id);

        res.status(200).json({
            success: true,
            count: blogs.length,
            blogs
        });

    } catch (error) {
        console.error("Fetch My Blogs Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to fetch your blogs."
        });
    }
};

// ========================================
// UPDATE BLOG
// ========================================

exports.updateBlog = async (req, res) => {
    try {
        const { id } = req.params;

        const {
            title,
            content,
            category_id,
            featured_image,
            status
        } = req.body;

        const blog = await Blog.findById(id);

        if (!blog) {
            if (req.file) fs.unlinkSync(req.file.path);

            return res.status(404).json({
                success: false,
                message: "Blog not found."
            });
        }

        if (!canManageBlog(blog, req.user)) {
            if (req.file) fs.unlinkSync(req.file.path);

            return res.status(403).json({
                success: false,
                message: "You cannot edit this blog."
            });
        }

        // Validate blog input
        const validationError = validateBlogInput({
            title,
            content,
            category_id,
            status
        }, true);

        if (validationError) {
            if (req.file && fs.existsSync(req.file.path)) {
                fs.unlinkSync(req.file.path);
            }

            return res.status(400).json({
                success: false,
                message: validationError
            });
        }

        if (category_id) {
            const [categories] = await pool.execute(
                "SELECT category_id FROM categories WHERE category_id = ?",
                [category_id]
            );

            if (categories.length === 0) {
                if (req.file) fs.unlinkSync(req.file.path);

                return res.status(400).json({
                    success: false,
                    message: "Selected category does not exist."
                });
            }
        }

        const slug = generateSlug(title);

        if (!slug) {
            if (req.file) fs.unlinkSync(req.file.path);

            return res.status(400).json({
                success: false,
                message: "Invalid blog title."
            });
        }

        const [existingSlugs] = await pool.execute(
            `SELECT blog_id FROM blogs
             WHERE slug = ? AND blog_id != ?`,
            [slug, id]
        );

        if (existingSlugs.length > 0) {
            if (req.file) fs.unlinkSync(req.file.path);

            return res.status(409).json({
                success: false,
                message: "Another blog already uses this title."
            });
        }

        const newImagePath = req.file
            ? `/uploads/${req.file.filename}`
            : (
                featured_image !== undefined
                    ? featured_image
                    : blog.featured_image
            );

        const safeContent = sanitizeBlogContent(content);

        await Blog.update(id, {
            category_id: category_id || null,
            title: title.trim(),
            slug,
            content: safeContent,
            featured_image: newImagePath,
            status
        });

        // Delete old uploaded image after successful update
        if (
            blog.featured_image &&
            blog.featured_image !== newImagePath
        ) {
            deleteUploadedImage(blog.featured_image);
        }

        res.status(200).json({
            success: true,
            message: "Blog updated successfully!",
            featured_image: newImagePath
        });

    } catch (error) {
        if (req.file && fs.existsSync(req.file.path)) {
            fs.unlinkSync(req.file.path);
        }

        console.error("Update Blog Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to update blog."
        });
    }
};

// ========================================
// DELETE BLOG
// ========================================

exports.deleteBlog = async (req, res) => {
    try {
        const { id } = req.params;

        const blog = await Blog.findById(id);

        if (!blog) {
            return res.status(404).json({
                success: false,
                message: "Blog not found."
            });
        }

        if (!canManageBlog(blog, req.user)) {
            return res.status(403).json({
                success: false,
                message: "You cannot delete this blog."
            });
        }

        await Blog.delete(id);

        deleteUploadedImage(blog.featured_image);

        res.status(200).json({
            success: true,
            message: "Blog deleted successfully!"
        });

    } catch (error) {
        console.error("Delete Blog Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to delete blog."
        });
    }
};
