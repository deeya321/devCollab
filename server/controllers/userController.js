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
            portfolio
        } = req.body;

        const user = await User.findById(req.user._id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found",
            });
        }

        if (fullName) user.fullName = fullName;
        if (bio) user.bio = bio;
        if (skills) {
    user.skills = skills
        .split(",")
        .map(skill => skill.trim())
        .filter(skill => skill.length > 0);
}
        if (github) user.github = github;
        if (linkedin) user.linkedin = linkedin;
        if (portfolio) user.portfolio = portfolio;

        await user.save();

        res.status(200).json({
            success: true,
            message: "Profile Updated Successfully",
            user,
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message,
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