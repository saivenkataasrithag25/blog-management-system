const { pool } = require("../config/db");

class Comment {

    // Add a comment
    static async create(blogId, userId, commentText) {
        const [result] = await pool.execute(
            `INSERT INTO comments
             (blog_id, user_id, comment_text)
             VALUES (?, ?, ?)`,
            [blogId, userId, commentText]
        );

        return result.insertId;
    }

    // Get comments for a blog
    static async findByBlogId(blogId) {
        const [rows] = await pool.execute(
            `SELECT
                c.comment_id,
                c.blog_id,
                c.user_id,
                c.comment_text,
                c.created_at,
                u.username,
                u.profile_image
             FROM comments c
             JOIN users u ON c.user_id = u.user_id
             WHERE c.blog_id = ?
             ORDER BY c.created_at DESC`,
            [blogId]
        );

        return rows;
    }

    // Find comment by ID
    static async findById(commentId) {
        const [rows] = await pool.execute(
            `SELECT comment_id, blog_id, user_id, comment_text
             FROM comments
             WHERE comment_id = ?`,
            [commentId]
        );

        return rows[0];
    }

    // Delete comment
    static async delete(commentId) {
        const [result] = await pool.execute(
            `DELETE FROM comments
             WHERE comment_id = ?`,
            [commentId]
        );

        return result.affectedRows;
    }

}

module.exports = Comment;
