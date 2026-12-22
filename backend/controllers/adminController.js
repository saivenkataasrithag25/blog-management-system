const { pool } = require("../config/db");

// Get admin dashboard statistics and all blog posts
exports.getDashboardData = async (req, res) => {
    try {
        const [userCount] = await pool.execute(
            "SELECT COUNT(*) AS total FROM users"
        );

        const [blogCounts] = await pool.execute(`
            SELECT
                COUNT(*) AS total,
                SUM(status = 'published') AS published,
                SUM(status = 'draft') AS drafts
            FROM blogs
        `);

        const [blogs] = await pool.execute(`
            SELECT
                b.blog_id,
                b.title,
                b.status,
                b.views,
                b.created_at,
                u.username,
                c.category_name
            FROM blogs b
            JOIN users u ON b.user_id = u.user_id
            LEFT JOIN categories c ON b.category_id = c.category_id
            ORDER BY b.created_at DESC
        `);

        res.status(200).json({
            success: true,
            stats: {
                totalUsers: userCount[0].total,
                totalBlogs: blogCounts[0].total,
                publishedBlogs: blogCounts[0].published || 0,
                draftBlogs: blogCounts[0].drafts || 0
            },
            blogs
        });

    } catch (error) {
        console.error("Admin dashboard error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to load dashboard data."
        });
    }
};
