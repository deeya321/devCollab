
const Task = require("../models/Task");
const Project = require("../models/Project");
const Notification = require("../models/Notification");

const asyncHandler = require("../utils/asyncHandler");
const ErrorHandler = require("../utils/errorHandler");



const createTask = asyncHandler(async (req, res) => {
    const {
        title,
        description,
        assignedTo,
        priority,
        dueDate,
    } = req.body;

    // 1. Validate title
    if (!title || typeof title !== "string" || !title.trim()) {
        throw new ErrorHandler("Task title is required", 400);
    }

    // 2. Validate description
    if (description !== undefined && typeof description !== "string") {
        throw new ErrorHandler("Invalid task description", 400);
    }

    // 3. Validate assignee
    if (
        assignedTo !== undefined &&
        assignedTo !== null &&
        typeof assignedTo !== "string"
    ) {
        throw new ErrorHandler("Invalid assignee ID", 400);
    }

    // 4. Validate priority
    const validPriorities = ["Low", "Medium", "High"];
    const taskPriority = priority ?? "Medium";

    if (
        typeof taskPriority !== "string" ||
        !validPriorities.includes(taskPriority)
    ) {
        throw new ErrorHandler("Invalid task priority", 400);
    }

    // 5. Validate due date
    let parsedDueDate = null;

    if (dueDate !== undefined && dueDate !== null && dueDate !== "") {
        if (
            typeof dueDate !== "string" ||
            !/^\d{4}-\d{2}-\d{2}$/.test(dueDate)
        ) {
            throw new ErrorHandler("Invalid due date", 400);
        }

        const date = new Date(`${dueDate}T00:00:00.000Z`);

        if (
            Number.isNaN(date.getTime()) ||
            date.toISOString().slice(0, 10) !== dueDate
        ) {
            throw new ErrorHandler("Invalid due date", 400);
        }

        parsedDueDate = date;
    }

    // 6. Find project
    const project = await Project.findById(req.params.id);

    if (!project) {
        throw new ErrorHandler("Project not found", 404);
    }

    // 7. Verify project membership
    const userId = req.user._id.toString();

    const isMember =
        project.owner.toString() === userId ||
        project.collaborators.some(
            (id) => id.toString() === userId
        );

    if (!isMember) {
        throw new ErrorHandler(
            "You are not a member of this project",
            403
        );
    }

    // 8. Validate assignee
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

    // 9. Create task
    const task = await Task.create({
        project: project._id,
        title: title.trim(),
        description: description?.trim() || "",
        assignedTo: assignedTo || null,
        priority: taskPriority,
        dueDate: parsedDueDate,
        createdBy: req.user._id,
    });

    // 10. Notify assigned collaborator
    if (assignedTo && assignedTo !== userId) {
        try {
            const notification = await Notification.create({
                recipient: assignedTo,
                sender: req.user._id,
                type: "TASK_ASSIGNED",
                message: `${req.user.fullName || req.user.username} assigned you a task: ${task.title}`,
                link: "",
            });

            const io = req.app.get("io");

            if (io) {
                io.to(assignedTo).emit("notification", notification);
            }
        } catch (notificationError) {
            console.error("Notification error:", notificationError);
        }
    }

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
        throw new ErrorHandler(
            "You are not a member of this project",
            403
        );
    }

    const tasks = await Task.find({
        project: project._id,
    })
        .populate("assignedTo", "fullName username")
        .populate("createdBy", "fullName username")
        .sort({ createdAt: -1 });

    return res.status(200).json({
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

    // 5. Store previous status and update
    const previousStatus = task.status;

    task.status = status;
    await task.save();

    await task.populate([
        {
            path: "assignedTo",
            select: "fullName username",
        },
        {
            path: "createdBy",
            select: "fullName username",
        },
    ]);

    // 6. Notify task creator about status change
    if (
        previousStatus !== status &&
        task.createdBy._id.toString() !== userId
    ) {
        try {
            const notification = await Notification.create({
                recipient: task.createdBy._id,
                sender: req.user._id,
                type: "TASK_STATUS_UPDATED",
                message: `Task "${task.title}" status changed from ${previousStatus} to ${status}`,
                link: "",
            });

            const io = req.app.get("io");

            if (io) {
                io.to(task.createdBy._id.toString()).emit(
                    "notification",
                    notification
                );
            }
        } catch (notificationError) {
            console.error("Notification error:", notificationError);
        }
    }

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

    return res.status(200).json({
        success: true,
        message: "Task deleted successfully",
    });
});


module.exports = {
    createTask,
    getProjectTasks,
    updateTaskStatus,
    deleteTask,
};
