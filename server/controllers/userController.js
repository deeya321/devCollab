const User = require("../models/User");
const Project = require("../models/Project");
const asyncHandler = require("../utils/asyncHandler");
const ErrorHandler = require("../utils/errorHandler");
// Get Logged-in User Profile
const getMyProfile = async (req, res) => {
    try {

        const user = await User.findById(req.user._id).select("-password");

        res.status(200).json({
            success: true,
            user,
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message,
        });

    }
};

// Update Profile

const updateProfile = async (req, res) => {
    try {
        const {
            fullName,
            bio,
            skills,
            github,
            linkedin,
            portfolio,
        } = req.body;

        const user = await User.findById(req.user._id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found",
            });
        }

        if (fullName !== undefined) {
            if (!fullName.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "Full name cannot be empty",
                });
            }
            user.fullName = fullName.trim();
        }

        if (bio !== undefined) user.bio = bio;

        if (skills !== undefined) {
            user.skills = Array.isArray(skills)
                ? skills.map(skill => String(skill).trim()).filter(Boolean)
                : skills.split(",").map(skill => skill.trim()).filter(Boolean);
        }

        if (github !== undefined) user.github = github;
        if (linkedin !== undefined) user.linkedin = linkedin;
        if (portfolio !== undefined) user.portfolio = portfolio;

        await user.save();

        const safeUser = await User.findById(user._id).select("-password");

        return res.status(200).json({
            success: true,
            message: "Profile updated successfully",
            user: safeUser,
        });

    } catch (error) {
        console.error("Update profile error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to update profile",
        });
    }
};

const getDashboard = asyncHandler(async (req, res) => {

    const userId = req.user._id;

    // Projects created by the user
    const projects = await Project.find({ owner: userId });

    // Projects where the user is a collaborator
    const collaborations = await Project.find({
        collaborators: userId,
    });

    // Total likes received on user's projects
    const likesReceived = projects.reduce((total, project) => {
        return total + project.likes.length;
    }, 0);

    // Total bookmarks received on user's projects
    const bookmarksReceived = projects.reduce((total, project) => {
        return total + project.bookmarks.length;
    }, 0);

    res.status(200).json({
        success: true,
        stats: {
            totalProjects: projects.length,
            collaborations: collaborations.length,
            likesReceived,
            bookmarksReceived,
        },
    });

});

module.exports = {
    getDashboard,
    getMyProfile,
    updateProfile,
};