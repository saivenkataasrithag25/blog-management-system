const Like = require("../models/Like");

// Validate positive integer IDs
function isValidId(id) {
    return /^[1-9]\d*$/.test(String(id));
}

// Get likes information for a blog
exports.getLikes = async (req, res) => {
    try {
        const { blogId } = req.params;

        if (!isValidId(blogId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid blog ID."
            });
        }

        const totalLikes = await Like.countByBlogId(blogId);

        let isLiked = false;

        if (req.user) {
            isLiked = await Like.findByUserAndBlog(
                blogId,
                req.user.user_id
            );
        }

        res.status(200).json({
            success: true,
            totalLikes,
            isLiked
        });

    } catch (error) {
        console.error("Get likes error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to load likes."
        });
    }
};

// Like a blog
exports.addLike = async (req, res) => {
    try {
        const { blogId } = req.params;
        const userId = req.user.user_id;

        if (!isValidId(blogId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid blog ID."
            });
        }

        const alreadyLiked = await Like.findByUserAndBlog(
            blogId,
            userId
        );

        if (alreadyLiked) {
            return res.status(400).json({
                success: false,
                message: "You have already liked this blog."
            });
        }

        await Like.create(blogId, userId);

        const totalLikes = await Like.countByBlogId(blogId);

        res.status(201).json({
            success: true,
            message: "Blog liked successfully.",
            totalLikes,
            isLiked: true
        });

    } catch (error) {
        console.error("Add like error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to like this blog."
        });
    }
};

// Unlike a blog
exports.removeLike = async (req, res) => {
    try {
        const { blogId } = req.params;
        const userId = req.user.user_id;

        if (!isValidId(blogId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid blog ID."
            });
        }

        const deleted = await Like.delete(blogId, userId);

        if (!deleted) {
            return res.status(400).json({
                success: false,
                message: "You have not liked this blog."
            });
        }

        const totalLikes = await Like.countByBlogId(blogId);

        res.status(200).json({
            success: true,
            message: "Blog unliked successfully.",
            totalLikes,
            isLiked: false
        });

    } catch (error) {
        console.error("Remove like error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to unlike this blog."
        });
    }
};
