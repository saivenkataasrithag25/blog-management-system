const User = require("../models/User");

// Get logged-in user's profile
exports.getProfile = async (req, res) => {
    try {
        const userId = req.user.user_id;

        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        res.status(200).json({
            success: true,
            profile: user
        });

    } catch (error) {
        console.error("Get Profile Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to fetch profile."
        });
    }
};

// Update logged-in user's profile
exports.updateProfile = async (req, res) => {
    try {
        const userId = req.user.user_id;

        const { username, bio } = req.body;

        // Validate username
        if (typeof username !== "string" || !username.trim()) {
            return res.status(400).json({
                success: false,
                message: "Username is required."
            });
        }

        const trimmedUsername = username.trim();

        if (
            trimmedUsername.length < 3 ||
            trimmedUsername.length > 30
        ) {
            return res.status(400).json({
                success: false,
                message: "Username must contain between 3 and 30 characters."
            });
        }

        if (!/^[a-zA-Z0-9_ ]+$/.test(trimmedUsername)) {
            return res.status(400).json({
                success: false,
                message: "Username can only contain letters, numbers, spaces and underscores."
            });
        }

        // Validate bio
        if (
            bio !== undefined &&
            bio !== null &&
            typeof bio !== "string"
        ) {
            return res.status(400).json({
                success: false,
                message: "Bio must be valid text."
            });
        }

        const trimmedBio = bio ? bio.trim() : "";

        if (trimmedBio.length > 500) {
            return res.status(400).json({
                success: false,
                message: "Bio cannot exceed 500 characters."
            });
        }

        const existingUser = await User.findById(userId);

        if (!existingUser) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        const profileImage = req.file
            ? `/uploads/${req.file.filename}`
            : existingUser.profile_image;

        const updatedProfile = await User.updateProfile(
            userId,
            trimmedUsername,
            trimmedBio,
            profileImage
        );

        res.status(200).json({
            success: true,
            message: "Profile updated successfully.",
            profile: updatedProfile
        });

    } catch (error) {
        console.error("Update Profile Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to update profile."
        });
    }
};
