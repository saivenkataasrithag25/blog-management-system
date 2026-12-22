
const jwt = require("jsonwebtoken");

// Validate JWT secret configuration
const getJwtSecret = () => {
    return process.env.JWT_SECRET;
};

// Extract Bearer token
const getToken = (req) => {
    const authHeader = req.headers.authorization;

    if (
        typeof authHeader !== "string" ||
        !authHeader.startsWith("Bearer ")
    ) {
        return null;
    }

    const token = authHeader.slice(7).trim();

    if (!token || token.includes(" ")) {
        return null;
    }

    return token;
};

// Validate decoded user information
const isValidPayload = (decoded) => {
    return (
        decoded &&
        typeof decoded === "object" &&
        Number.isSafeInteger(decoded.user_id) &&
        decoded.user_id > 0 &&
        typeof decoded.email === "string" &&
        ["user", "admin"].includes(decoded.role)
    );
};

// Required authentication
const protect = (req, res, next) => {
    const secret = getJwtSecret();

    if (!secret) {
        console.error("JWT_SECRET is not configured.");

        return res.status(500).json({
            success: false,
            message: "Authentication service is not configured."
        });
    }

    const token = getToken(req);

    if (!token) {
        return res.status(401).json({
            success: false,
            message: "Authentication required. Please login."
        });
    }

    try {
        const decoded = jwt.verify(token, secret);

        if (!isValidPayload(decoded)) {
            return res.status(401).json({
                success: false,
                message: "Invalid token information."
            });
        }

        req.user = decoded;

        next();

    } catch (error) {
        return res.status(401).json({
            success: false,
            message: "Invalid or expired token."
        });
    }
};

// Optional authentication
const optionalProtect = (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
        return next();
    }

    const secret = getJwtSecret();

    if (!secret) {
        return res.status(500).json({
            success: false,
            message: "Authentication service is not configured."
        });
    }

    const token = getToken(req);

    if (!token) {
        return res.status(401).json({
            success: false,
            message: "Invalid authorization header."
        });
    }

    try {
        const decoded = jwt.verify(token, secret);

        if (!isValidPayload(decoded)) {
            return res.status(401).json({
                success: false,
                message: "Invalid token information."
            });
        }

        req.user = decoded;
        next();

    } catch (error) {
        return res.status(401).json({
            success: false,
            message: "Invalid or expired token."
        });
    }
};

// Admin authorization
const adminOnly = (req, res, next) => {
    if (!req.user || req.user.role !== "admin") {
        return res.status(403).json({
            success: false,
            message: "Access denied. Admin only."
        });
    }

    next();
};

module.exports = {
    protect,
    optionalProtect,
    adminOnly
};
