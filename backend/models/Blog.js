const { pool } = require("../config/db");

class Blog {

    // Create a new blog
    static async create(blogData) {

        const {
            user_id,
            category_id,
            title,
            slug,
            content,
            featured_image,
            status
        } = blogData;

        const [result] = await pool.execute(
            `INSERT INTO blogs
            (user_id, category_id, title, slug, content,
             featured_image, status)
            VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [
                user_id,
                category_id || null,
                title,
                slug,
                content,
                featured_image || null,
                status || "draft"
            ]
        );

        return result.insertId;
    }


    // Get all published blogs
    static async findAll() {

        const [rows] = await pool.execute(
            `SELECT
                b.blog_id,
                b.user_id,
                b.category_id,
                b.title,
                b.slug,
                b.content,
                b.featured_image,
                b.status,
                b.views,
                b.created_at,
                b.updated_at,
                u.username,
                c.category_name
             FROM blogs b
             JOIN users u ON b.user_id = u.user_id
             LEFT JOIN categories c
                ON b.category_id = c.category_id
             WHERE b.status = 'published'
             ORDER BY b.created_at DESC`
        );

        return rows;
    }


    // Search, filter, sort and paginate published blogs
    static async searchBlogs({
        search = "",
        category = "",
        sort = "latest",
        page = 1,
        limit = 6
    }) {

        const conditions = ["b.status = 'published'"];
        const params = [];

        // Search by title and content
        if (search.trim()) {
            conditions.push(
                "(b.title LIKE ? OR b.content LIKE ?)"
            );

            const searchTerm = `%${search.trim()}%`;

            params.push(searchTerm, searchTerm);
        }

        // Filter by category
        if (category) {
            conditions.push("b.category_id = ?");
            params.push(category);
        }

        // Sorting - allow only predefined SQL expressions
        const allowedSortOptions = {
            latest: "b.created_at DESC",
            oldest: "b.created_at ASC",
            popular: "b.views DESC"
        };

        const orderBy = allowedSortOptions[sort];

        if (!orderBy) {
            throw new Error("Invalid sorting option.");
        }

        const whereClause = conditions.join(" AND ");

        const pageNumber = Math.max(1, Number(page) || 1);
        const pageSize = Math.min(
            50,
            Math.max(1, Number(limit) || 6)
        );

        const offset = (pageNumber - 1) * pageSize;

        // Get total matching blogs
        const [countRows] = await pool.execute(
            `SELECT COUNT(*) AS total
             FROM blogs b
             WHERE ${whereClause}`,
            params
        );

        const total = Number(countRows[0].total);

        // Get paginated blogs
        const [rows] = await pool.execute(
            `SELECT
                b.blog_id,
                b.user_id,
                b.category_id,
                b.title,
                b.slug,
                b.content,
                b.featured_image,
                b.status,
                b.views,
                b.created_at,
                b.updated_at,
                u.username,
                c.category_name
             FROM blogs b
             JOIN users u ON b.user_id = u.user_id
             LEFT JOIN categories c
                ON b.category_id = c.category_id
             WHERE ${whereClause}
             ORDER BY ${orderBy}
             LIMIT ? OFFSET ?`,
            [...params, pageSize, offset]
        );

        return {
            blogs: rows,
            pagination: {
                currentPage: pageNumber,
                totalBlogs: total,
                totalPages: Math.ceil(total / pageSize),
                limit: pageSize
            }
        };
    }


    // Get a single published blog using slug
    static async findBySlug(slug) {

        const [rows] = await pool.execute(
            `SELECT
                b.*,
                u.username,
                c.category_name
             FROM blogs b
             JOIN users u ON b.user_id = u.user_id
             LEFT JOIN categories c
                ON b.category_id = c.category_id
             WHERE b.slug = ?
             AND b.status = 'published'`,
            [slug]
        );

        return rows[0];
    }


    // Get blog by ID
    static async findById(blogId) {

        const [rows] = await pool.execute(
            `SELECT * FROM blogs
             WHERE blog_id = ?`,
            [blogId]
        );

        return rows[0];
    }


    // Get blogs belonging to a user
    static async findByUser(userId) {

        const [rows] = await pool.execute(
            `SELECT
                b.*,
                c.category_name
             FROM blogs b
             LEFT JOIN categories c
                ON b.category_id = c.category_id
             WHERE b.user_id = ?
             ORDER BY b.created_at DESC`,
            [userId]
        );

        return rows;
    }


    // Update a blog
    static async update(blogId, blogData) {

        const {
            category_id,
            title,
            slug,
            content,
            featured_image,
            status
        } = blogData;

        const [result] = await pool.execute(
            `UPDATE blogs
             SET category_id = ?,
                 title = ?,
                 slug = ?,
                 content = ?,
                 featured_image = ?,
                 status = ?
             WHERE blog_id = ?`,
            [
                category_id || null,
                title,
                slug,
                content,
                featured_image || null,
                status,
                blogId
            ]
        );

        return result.affectedRows;
    }


    // Delete a blog
    static async delete(blogId) {

        const [result] = await pool.execute(
            `DELETE FROM blogs
             WHERE blog_id = ?`,
            [blogId]
        );

        return result.affectedRows;
    }


    // Increase blog views
    static async incrementViews(blogId) {

        await pool.execute(
            `UPDATE blogs
             SET views = views + 1
             WHERE blog_id = ?`,
            [blogId]
        );

    }

}

module.exports = Blog;
