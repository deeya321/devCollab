const Project = require("../models/Project");
const Task = require("../models/Task");
const asyncHandler = require("../utils/asyncHandler");
const ErrorHandler = require("../utils/errorHandler");
const Comment = require("../models/Comment");
const Activity = require("../models/Activity");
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


const getAllProjects = async (req, res) => {
    try {
        const projects = await Project.find()
            .select("-bookmarks")
            .populate("owner", "fullName username profilePic")
            .populate("collaborators", "fullName username profilePic")
            .sort({ createdAt: -1 })
            .lean();

        return res.status(200).json({
            success: true,
            projects,
        });

    } catch (error) {
        console.error("Get all projects error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch projects",
        });
    }
};

// Get Single Project


const getProjectById = async (req, res) => {
    try {
        const project = await Project.findById(req.params.id)
            .populate("owner", "fullName username profilePic")
            .populate("collaborators", "fullName username profilePic");

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found",
            });
        }

        const userId = req.user._id.toString();

        const isOwner =
            project.owner._id.toString() === userId;

        const isCollaborator = project.collaborators.some(
            (member) => member._id.toString() === userId
        );

        if (!isOwner && !isCollaborator) {
            return res.status(403).json({
                success: false,
                message: "You do not have access to this project",
            });
        }

        return res.status(200).json({
            success: true,
            project,
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Unable to fetch project",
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

        const allowedFields = [
            "title",
            "description",
            "techStack",
            "githubLink",
            "liveLink",
            "status",
        ];

        const invalidFields = Object.keys(req.body).filter(
            (field) => !allowedFields.includes(field)
        );

        if (invalidFields.length > 0) {
            return res.status(400).json({
                success: false,
                message: `Invalid fields: ${invalidFields.join(", ")}`,
            });
        }

        for (const field of allowedFields) {
            if (Object.prototype.hasOwnProperty.call(req.body, field)) {
                project[field] = req.body[field];
            }
        }

        await project.save();

        return res.status(200).json({
            success: true,
            message: "Project Updated Successfully",
            project,
        });
    } catch (error) {
        return res.status(
            error.name === "ValidationError" ? 400 : 500
        ).json({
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
    const keyword = req.query.keyword?.trim();

    if (!keyword) {
        throw new ErrorHandler("Please provide a search keyword", 400);
    }

    if (keyword.length > 100) {
        throw new ErrorHandler("Search keyword is too long", 400);
    }

    // Escape special regex characters
    const safeKeyword = keyword.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    const projects = await Project.find({
        $or: [
            { title: { $regex: safeKeyword, $options: "i" } },
            { description: { $regex: safeKeyword, $options: "i" } },
            { techStack: { $regex: safeKeyword, $options: "i" } },
        ],
    })
        .select("-bookmarks")
        .populate("owner", "fullName username profilePic")
        .populate("collaborators", "fullName username profilePic")
        .sort({ createdAt: -1 })
        .limit(50)
        .lean();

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

// Create Task

const createTask = asyncHandler(async (req, res) => {
    const { title, description, assignedTo } = req.body;

    // 1. Validate required fields
    if (!title || typeof title !== "string" || !title.trim()) {
        throw new ErrorHandler("Task title is required", 400);
    }

    if (description !== undefined && typeof description !== "string") {
        throw new ErrorHandler("Invalid task description", 400);
    }

    if (assignedTo !== undefined && assignedTo !== null &&
        typeof assignedTo !== "string") {
        throw new ErrorHandler("Invalid assignee ID", 400);
    }

    // 2. Find project
    const project = await Project.findById(req.params.id);

    if (!project) {
        throw new ErrorHandler("Project not found", 404);
    }

    // 3. Verify project membership
    const userId = req.user._id.toString();

    const isMember =
        project.owner.toString() === userId ||
        project.collaborators.some(
            (id) => id.toString() === userId
        );

    if (!isMember) {
        throw new ErrorHandler("You are not a member of this project", 403);
    }

    // 4. Validate assignee
    if (assignedTo) {
        const isCollaborator = project.collaborators.some(
            (id) => id.toString() === assignedTo
        );

        if (!isCollaborator) {
            throw new ErrorHandler(
                "Task can only be assigned to a project collaborator",
                400
            );
        }
    }

    // 5. Create task
    const task = await Task.create({
        project: project._id,
        title: title.trim(),
        description: description?.trim() || "",
        assignedTo: assignedTo || null,
        createdBy: req.user._id,
    });

    return res.status(201).json({
        success: true,
        message: "Task created successfully",
        task,
    });
});


// Get Project Tasks
const getProjectTasks = asyncHandler(async (req, res) => {

    const project = await Project.findById(req.params.id);

    if (!project) {
        throw new ErrorHandler("Project not found", 404);
    }

    const isMember =
        project.owner.toString() === req.user._id.toString() ||
        project.collaborators.some(
            (id) => id.toString() === req.user._id.toString()
        );

    if (!isMember) {
        throw new ErrorHandler("You are not a member of this project", 403);
    }

    const tasks = await Task.find({
        project: project._id,
    })
        .populate("assignedTo", "fullName username")
        .populate("createdBy", "fullName username")
        .sort({ createdAt: -1 });

    res.status(200).json({
        success: true,
        tasks,
    });

});

// Update Task Status

const updateTaskStatus = asyncHandler(async (req, res) => {
    const { status } = req.body;

    // 1. Validate status
    const validStatuses = ["Todo", "In Progress", "Completed"];

    if (typeof status !== "string" || !validStatuses.includes(status)) {
        throw new ErrorHandler("Invalid task status", 400);
    }

    // 2. Find task
    const task = await Task.findById(req.params.id);

    if (!task) {
        throw new ErrorHandler("Task not found", 404);
    }

    // 3. Find associated project
    const project = await Project.findById(task.project);

    if (!project) {
        throw new ErrorHandler("Project not found", 404);
    }

    // 4. Verify project membership
    const userId = req.user._id.toString();

    const isMember =
        project.owner.toString() === userId ||
        project.collaborators.some(
            (id) => id.toString() === userId
        );

    if (!isMember) {
        throw new ErrorHandler("Unauthorized", 403);
    }

    // 5. Update status
    task.status = status;
    await task.save();
    await task.populate([
        {
            path: "assignedTo",
            select: "fullName username"
        },
        {
            path: "createdBy",
            select: "fullName username"
        }
    ]);
    return res.status(200).json({
        success: true,
        message: "Task status updated successfully",
        task,
    });
});


// Delete Task
const deleteTask = asyncHandler(async (req, res) => {

    const task = await Task.findById(req.params.id);

    if (!task) {
        throw new ErrorHandler("Task not found", 404);
    }

    const project = await Project.findById(task.project);

    if (!project) {
        throw new ErrorHandler("Project not found", 404);
    }

    if (project.owner.toString() !== req.user._id.toString()) {
        throw new ErrorHandler(
            "Only the project owner can delete tasks",
            403
        );
    }

    await task.deleteOne();

    res.status(200).json({
        success: true,
        message: "Task deleted successfully",
    });

});

// Add Comment
const addComment = asyncHandler(async (req, res) => {

    const { text } = req.body;

    if (!text || !text.trim()) {
        throw new ErrorHandler("Comment cannot be empty", 400);
    }

    const project = await Project.findById(req.params.id);

    if (!project) {
        throw new ErrorHandler("Project not found", 404);
    }

    const comment = await Comment.create({
        project: project._id,
        user: req.user._id,
        text: text.trim(),
    });

    await comment.populate("user", "fullName username");

    res.status(201).json({
        success: true,
        message: "Comment added successfully",
        comment,
    });

});

// Get Comments

const getComments = asyncHandler(async (req, res) => {
    const project = await Project.findById(req.params.id);

    if (!project) {
        throw new ErrorHandler("Project not found", 404);
    }

    const userId = req.user._id.toString();

    const isOwner = project.owner.toString() === userId;

    const isCollaborator = project.collaborators.some(
        (member) => member.toString() === userId
    );

    if (!isOwner && !isCollaborator) {
        throw new ErrorHandler(
            "You do not have access to this project's comments",
            403
        );
    }

    const comments = await Comment.find({
        project: project._id,
    })
        .populate("user", "fullName username")
        .sort({ createdAt: -1 });

    res.status(200).json({
        success: true,
        comments,
    });
});


// Delete Comment
const deleteComment = asyncHandler(async (req, res) => {

    const comment = await Comment.findById(req.params.id);

    if (!comment) {
        throw new ErrorHandler("Comment not found", 404);
    }

    if (comment.user.toString() !== req.user._id.toString()) {
        throw new ErrorHandler("Unauthorized", 403);
    }

    await comment.deleteOne();

    res.status(200).json({
        success: true,
        message: "Comment deleted successfully",
    });

});

// Get Project Activities
const getProjectActivities = asyncHandler(async (req, res) => {

    const project = await Project.findById(req.params.id);

    if (!project) {
        throw new ErrorHandler("Project not found", 404);
    }

    const activities = await Activity.find({
        project: project._id,
    })
        .populate("user", "fullName username")
        .sort({ createdAt: -1 })
        .limit(20);

    res.status(200).json({
        success: true,
        activities,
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
    getBookmarkedProjects,
    createTask,
    getProjectTasks,
    updateTaskStatus,
    deleteTask,
    addComment,
    getComments,
    deleteComment,
    getProjectActivities,
};
