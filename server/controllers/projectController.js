const Project = require("../models/Project");
const asyncHandler = require("../utils/asyncHandler");
const ErrorHandler = require("../utils/errorHandler");
// Create Project
const createProject = async (req, res) => {
    try {

        const {
            title,
            description,
            techStack,
            githubLink,
            liveLink,
            status,
        } = req.body;

        const project = await Project.create({
            title,
            description,
            techStack,
            githubLink,
            liveLink,
            status,
            owner: req.user._id,
        });

        res.status(201).json({
            success: true,
            message: "Project Created Successfully",
            project,
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message,
        });

    }
};

// Get All Projects
const getAllProjects = async (req, res) => {
    try {

        const projects = await Project.find().populate(
            "owner",
            "fullName username profilePic"
        );

        res.status(200).json({
            success: true,
            projects,
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message,
        });

    }
};

// Get Single Project
const getProjectById = async (req, res) => {
    try {

        const project = await Project.findById(req.params.id).populate(
            "owner",
            "fullName username profilePic"
        );

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project Not Found",
            });
        }

        res.status(200).json({
            success: true,
            project,
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message,
        });

    }
};

// Update Project
const updateProject = async (req, res) => {
    try {

        const project = await Project.findById(req.params.id);

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project Not Found",
            });
        }

        if (project.owner.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: "Unauthorized",
            });
        }

        Object.assign(project, req.body);

        await project.save();

        res.status(200).json({
            success: true,
            message: "Project Updated Successfully",
            project,
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message,
        });

    }
};

// Delete Project
const deleteProject = async (req, res) => {
    try {

        const project = await Project.findById(req.params.id);

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project Not Found",
            });
        }

        if (project.owner.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: "Unauthorized",
            });
        }

        await project.deleteOne();

        res.status(200).json({
            success: true,
            message: "Project Deleted Successfully",
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message,
        });

    }
};

//like/unlike
const toggleLike = asyncHandler(async (req, res) => {

    const project = await Project.findById(req.params.id);

    if (!project) {
        throw new ErrorHandler("Project not found", 404);
    }

    const alreadyLiked = project.likes.some(
        (id) => id.toString() === req.user._id.toString()
    );

    if (alreadyLiked) {

        project.likes = project.likes.filter(
            (id) => id.toString() !== req.user._id.toString()
        );

        await project.save();

        return res.status(200).json({
            success: true,
            message: "Project unliked",
            likesCount: project.likes.length,
            liked: false,
        });
    }

    project.likes.push(req.user._id);

    await project.save();

    res.status(200).json({
        success: true,
        message: "Project liked",
        likesCount: project.likes.length,
        liked: true,
    });

});

const toggleBookmark = asyncHandler(async (req, res) => {

    const project = await Project.findById(req.params.id);

    if (!project) {
        throw new ErrorHandler("Project not found", 404);
    }

    const alreadyBookmarked = project.bookmarks.some(
        (id) => id.toString() === req.user._id.toString()
    );
    if (alreadyBookmarked) {

        project.bookmarks = project.bookmarks.filter(
            (id) => id.toString() !== req.user._id.toString()
        );

        await project.save();

        return res.status(200).json({
            success: true,
            message: "Bookmark removed",
            bookmarksCount: project.bookmarks.length,
            bookmarked: false,
        });
    }

    project.bookmarks.push(req.user._id);

    await project.save();

    res.status(200).json({
        success: true,
        message: "Project bookmarked",
        bookmarksCount: project.bookmarks.length,
        bookmarked: true,
    });

});

const searchProjects = asyncHandler(async (req, res) => {

    const keyword = req.query.keyword;

    if (!keyword) {
        throw new ErrorHandler("Please provide a search keyword", 400);
    }

    const projects = await Project.find({
        $or: [
            {
                title: {
                    $regex: keyword,
                    $options: "i",
                },
            },
            {
                description: {
                    $regex: keyword,
                    $options: "i",
                },
            },
            {
                techStack: {
                    $regex: keyword,
                    $options: "i",
                },
            },
        ],
    })
        .populate("owner", "fullName username")
        .populate("collaborators", "fullName username");

    res.status(200).json({
        success: true,
        count: projects.length,
        projects,
    });

});

const getMyProjects = asyncHandler(async (req, res) => {

    const projects = await Project.find({
        owner: req.user._id,
    });

    res.status(200).json({
        success: true,
        projects,
    });

});

const getBookmarkedProjects = asyncHandler(async (req, res) => {

    const projects = await Project.find({
        bookmarks: req.user._id,
    }).populate("owner", "fullName");

    res.status(200).json({
        success: true,
        projects,
    });

});

module.exports = {
    createProject,
    getAllProjects,
    getProjectById,
    updateProject,
    deleteProject,
    toggleLike,
    toggleBookmark,
    searchProjects,
    getMyProjects,
    getBookmarkedProjects
};
