const Comment = require("../models/Comment");

// Validate positive integer IDs
function isValidId(id) {
    return /^[1-9]\d*$/.test(String(id));
}

// Get comments for a blog
exports.getComments = async (req, res) => {
    try {
        const { blogId } = req.params;

        if (!isValidId(blogId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid blog ID."
            });
        }

        const comments = await Comment.findByBlogId(blogId);

        res.status(200).json({
            success: true,
            count: comments.length,
            comments
        });

    } catch (error) {
        console.error("Get comments error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to load comments."
        });
    }
};

// Add a comment
exports.addComment = async (req, res) => {
    try {
        const { blogId } = req.params;
        const { comment_text } = req.body;

        if (!isValidId(blogId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid blog ID."
            });
        }

        if (
            typeof comment_text !== "string" ||
            !comment_text.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Comment must be valid text and cannot be empty."
            });
        }

        if (comment_text.trim().length > 2000) {
            return res.status(400).json({
                success: false,
                message: "Comment cannot exceed 2000 characters."
            });
        }

        const commentId = await Comment.create(
            blogId,
            req.user.user_id,
            comment_text.trim()
        );

        res.status(201).json({
            success: true,
            message: "Comment added successfully.",
            comment_id: commentId
        });

    } catch (error) {
        console.error("Add comment error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to add comment."
        });
    }
};

// Delete a comment
exports.deleteComment = async (req, res) => {
    try {
        const { id } = req.params;

        if (!isValidId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid comment ID."
            });
        }

        const comment = await Comment.findById(id);

        if (!comment) {
            return res.status(404).json({
                success: false,
                message: "Comment not found."
            });
        }

        // Only comment owner or admin can delete
        if (
            Number(comment.user_id) !== Number(req.user.user_id) &&
            req.user.role !== "admin"
        ) {
            return res.status(403).json({
                success: false,
                message: "You cannot delete this comment."
            });
        }

        await Comment.delete(id);

        res.status(200).json({
            success: true,
            message: "Comment deleted successfully."
        });

    } catch (error) {
        console.error("Delete comment error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to delete comment."
        });
    }
};
