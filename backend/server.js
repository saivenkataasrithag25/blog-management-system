const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const dotenv = require("dotenv");
const path = require("path");

const { connectDB } = require("./config/db");

dotenv.config();

const app = express();

// Security Middleware
app.use(
    helmet({
        contentSecurityPolicy: {
            directives: {
                imgSrc: [
                    "'self'",
                    "data:",
                    "blob:",
                    "https://images.unsplash.com"
                ]
            }
        }
    })
);
// General Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve frontend files
app.use(express.static(path.join(__dirname, "../public")));

// Authentication routes
app.use("/api/auth", require("./routes/authRoutes"));

// Blog management routes
app.use("/api/blogs", require("./routes/blogRoutes"));
app.use("/api/admin", require("./routes/adminRoutes"));
app.use("/api/categories", require("./routes/categoryRoutes"));
app.use("/api/comments", require("./routes/commentRoutes"));
app.use("/api/likes", require("./routes/likeRoutes"));
app.use("/api/profile", require("./routes/profileRoutes"));

// Health check route
app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Blogify backend is running!"
    });
});

// Start server
const PORT = process.env.PORT || 3000;

// ========================================
// CENTRALIZED ERROR HANDLING
// ========================================

app.use((err, req, res, next) => {

    console.error("Server Error:", err.message);

    // Multer file size error
    if (err.code === "LIMIT_FILE_SIZE") {
        return res.status(400).json({
            success: false,
            message: "File size cannot exceed 5 MB."
        });
    }

    // Multer unexpected field error
    if (err.code === "LIMIT_UNEXPECTED_FILE") {
        return res.status(400).json({
            success: false,
            message: "Unexpected file field."
        });
    }

    // Invalid file type error
    if (
        err.message &&
        err.message.includes("Only valid JPG")
    ) {
        return res.status(400).json({
            success: false,
            message: err.message
        });
    }

    // Other errors
    res.status(500).json({
        success: false,
        message: "Something went wrong on the server."
    });

});

async function startServer() {
    try {
        await connectDB();

        app.listen(PORT, () => {
            console.log(`Server running at http://localhost:${PORT}`);
        });
    } catch (error) {
        console.error("Server startup failed:", error.message);
    }
}

startServer();