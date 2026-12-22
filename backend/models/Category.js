const { pool } = require("../config/db");

class Category {

    // Get all categories
    static async findAll() {
        const [rows] = await pool.execute(
            `SELECT category_id, category_name, description
             FROM categories
             ORDER BY category_name ASC`
        );

        return rows;
    }

    // Create category
    static async create(categoryName, description) {
        const [result] = await pool.execute(
            `INSERT INTO categories (category_name, description)
             VALUES (?, ?)`,
            [categoryName, description || null]
        );

        return result.insertId;
    }

    // Update category
    static async update(id, categoryName, description) {
        const [result] = await pool.execute(
            `UPDATE categories
             SET category_name = ?, description = ?
             WHERE category_id = ?`,
            [categoryName, description || null, id]
        );

        return result.affectedRows;
    }

    // Delete category
    static async delete(id) {
        const [result] = await pool.execute(
            `DELETE FROM categories
             WHERE category_id = ?`,
            [id]
        );

        return result.affectedRows;
    }

}

module.exports = Category;