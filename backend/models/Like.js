const { pool } = require("../config/db");

class Like {

    // Add a like
    static async create(blogId, userId) {
        const [result] = await pool.execute(
            `INSERT INTO likes (blog_id, user_id)
             VALUES (?, ?)`,
            [blogId, userId]
        );

        return result.insertId;
    }

    // Remove a like
    static async delete(blogId, userId) {
        const [result] = await pool.execute(
            `DELETE FROM likes
             WHERE blog_id = ? AND user_id = ?`,
            [blogId, userId]
        );

        return result.affectedRows;
    }

    // Get total likes for a blog
    static async countByBlogId(blogId) {
        const [rows] = await pool.execute(
            `SELECT COUNT(*) AS totalLikes
             FROM likes
             WHERE blog_id = ?`,
            [blogId]
        );

        return rows[0].totalLikes;
    }

    // Check whether user liked a blog
    static async findByUserAndBlog(blogId, userId) {
        const [rows] = await pool.execute(
            `SELECT like_id
             FROM likes
             WHERE blog_id = ? AND user_id = ?`,
            [blogId, userId]
        );

        return rows.length > 0;
    }

}

module.exports = Like;
