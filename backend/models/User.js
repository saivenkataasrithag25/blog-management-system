const { pool } = require("../config/db");

class User {

    // Register a new user
    static async create(username, email, password) {
        const [result] = await pool.execute(
            `INSERT INTO users (username, email, password)
             VALUES (?, ?, ?)`,
            [username, email, password]
        );

        return result.insertId;
    }

    // Find user by email
    static async findByEmail(email) {
        const [rows] = await pool.execute(
            "SELECT * FROM users WHERE email = ?",
            [email]
        );

        return rows[0];
    }

    // Find user by ID
    static async findById(userId) {
        const [rows] = await pool.execute(
            `SELECT user_id, username, email, role,
                    profile_image, bio, created_at
             FROM users
             WHERE user_id = ?`,
            [userId]
        );

        return rows[0];
    }

    // Update user profile
    static async updateProfile(userId, username, bio, profileImage) {
        await pool.execute(
            `UPDATE users
             SET username = ?,
                 bio = ?,
                 profile_image = ?
             WHERE user_id = ?`,
            [username, bio, profileImage, userId]
        );

        return this.findById(userId);
    }

}

module.exports = User;
