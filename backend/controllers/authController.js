const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// ========================================
// GENERATE JWT TOKEN
// ========================================

const generateToken = (user) => {

    if (!process.env.JWT_SECRET) {
        throw new Error("JWT_SECRET is not configured.");
    }

    return jwt.sign(
        {
            user_id: user.user_id,
            email: user.email,
            role: user.role
        },
        process.env.JWT_SECRET,
        { expiresIn: "7d" }
    );

};


// ========================================
// VALIDATE EMAIL
// ========================================

const isValidEmail = (email) => {

    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

};


// ========================================
// USER REGISTRATION
// ========================================

exports.register = async (req, res) => {

    try {

        const { username, email, password } = req.body;

        // Check required fields
        if (
            typeof username !== "string" ||
            typeof email !== "string" ||
            typeof password !== "string"
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide valid registration details."
            });
        }

        const cleanUsername = username.trim();
        const cleanEmail = email.trim().toLowerCase();

        // Username validation
        if (cleanUsername.length < 3 || cleanUsername.length > 30) {

            return res.status(400).json({
                success: false,
                message: "Username must contain 3 to 30 characters."
            });

        }

        if (!/^[a-zA-Z0-9_ ]+$/.test(cleanUsername)) {

            return res.status(400).json({
                success: false,
                message: "Username can contain letters, numbers, spaces and underscores only."
            });

        }

        // Email validation
        if (
            cleanEmail.length > 254 ||
            !isValidEmail(cleanEmail)
        ) {

            return res.status(400).json({
                success: false,
                message: "Please enter a valid email address."
            });

        }

        // Password validation
        if (password.length < 8 || password.length > 72) {

            return res.status(400).json({
                success: false,
                message: "Password must contain between 8 and 72 characters."
            });

        }

        if (!/[A-Z]/.test(password)) {

            return res.status(400).json({
                success: false,
                message: "Password must contain at least one uppercase letter."
            });

        }

        if (!/[a-z]/.test(password)) {

            return res.status(400).json({
                success: false,
                message: "Password must contain at least one lowercase letter."
            });

        }

        if (!/[0-9]/.test(password)) {

            return res.status(400).json({
                success: false,
                message: "Password must contain at least one number."
            });

        }

        // Check existing user
        const existingUser = await User.findByEmail(cleanEmail);

        if (existingUser) {

            return res.status(409).json({
                success: false,
                message: "Email already registered."
            });

        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 12);

        // Create user
        const userId = await User.create(
            cleanUsername,
            cleanEmail,
            hashedPassword
        );

        const user = await User.findById(userId);

        const token = generateToken(user);

        // Remove password before sending response
        const { password: storedPassword, ...safeUser } = user;

        res.status(201).json({
            success: true,
            message: "Registration successful!",
            token,
            user: safeUser
        });

    } catch (error) {

        console.error("Registration Error:", error);

        res.status(500).json({
            success: false,
            message: "Registration failed."
        });

    }

};


// ========================================
// USER LOGIN
// ========================================

exports.login = async (req, res) => {

    try {

        const { email, password } = req.body;

        if (
            typeof email !== "string" ||
            typeof password !== "string" ||
            !email.trim() ||
            !password
        ) {

            return res.status(400).json({
                success: false,
                message: "Please enter a valid email and password."
            });

        }

        const cleanEmail = email.trim().toLowerCase();

        if (
            cleanEmail.length > 254 ||
            !isValidEmail(cleanEmail) ||
            password.length > 72
        ) {

            return res.status(400).json({
                success: false,
                message: "Invalid email or password format."
            });

        }

        // Find user
        const user = await User.findByEmail(cleanEmail);

        if (!user) {

            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });

        }

        // Compare password
        const isMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!isMatch) {

            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });

        }

        const token = generateToken(user);

        const { password: storedPassword, ...safeUser } = user;

        res.status(200).json({
            success: true,
            message: "Login successful!",
            token,
            user: safeUser
        });

    } catch (error) {

        console.error("Login Error:", error);

        res.status(500).json({
            success: false,
            message: "Login failed."
        });

    }

};


// ========================================
// GET LOGGED-IN USER
// ========================================

exports.getMe = async (req, res) => {

    try {

        const user = await User.findById(req.user.user_id);

        if (!user) {

            return res.status(404).json({
                success: false,
                message: "User not found."
            });

        }

        const { password: storedPassword, ...safeUser } = user;

        res.status(200).json({
            success: true,
            user: safeUser
        });

    } catch (error) {

        console.error("Get User Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to fetch user details."
        });

    }

};
