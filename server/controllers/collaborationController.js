const CollaborationRequest = require("../models/CollaborationRequest");
const Project = require("../models/Project");
const Notification = require("../models/Notification");
const asyncHandler = require("../utils/asyncHandler");
const ErrorHandler = require("../utils/errorHandler");



const sendRequest = async (req, res) => {
    try {
        const { projectId } = req.body;

        const project = await Project.findById(projectId);

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project Not Found",
            });
        }

        if (project.owner.toString() === req.user._id.toString()) {
            return res.status(400).json({
                success: false,
                message: "You cannot request to join your own project",
            });
        }

        const alreadyCollaborator = project.collaborators.some(
            (collaboratorId) =>
                collaboratorId.toString() === req.user._id.toString()
        );

        if (alreadyCollaborator) {
            return res.status(400).json({
                success: false,
                message: "You are already a collaborator on this project",
            });
        }

        const existingRequest = await CollaborationRequest.findOne({
            project: projectId,
            sender: req.user._id,
            status: "Pending",
        });

        if (existingRequest) {
            return res.status(400).json({
                success: false,
                message: "You already have a pending request",
            });
        }

        const request = await CollaborationRequest.create({
            project: projectId,
            sender: req.user._id,
            receiver: project.owner,
        });

        // Create and send notification to project owner
        try {
            const senderName =
                req.user.fullName || req.user.username || "Someone";

            const notification = await Notification.create({
                recipient: project.owner,
                sender: req.user._id,
                type: "COLLABORATION_REQUEST",
                message: `${senderName} sent you a collaboration request for ${project.title}`,
                link: "",
            });

            const io = req.app.get("io");

            if (io) {
                io.to(project.owner.toString()).emit(
                    "notification",
                    notification
                );
            }
        } catch (notificationError) {
            console.error("Notification error:", notificationError);
        }

        return res.status(201).json({
            success: true,
            message: "Collaboration request sent successfully",
            request,
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};





const acceptRequest = asyncHandler(async (req, res) => {
    const request = await CollaborationRequest.findById(req.params.id);

    if (!request) {
        throw new ErrorHandler("Request not found", 404);
    }

    if (request.receiver.toString() !== req.user._id.toString()) {
        throw new ErrorHandler("Unauthorized", 403);
    }

    if (request.status !== "Pending") {
        throw new ErrorHandler(
            "This request has already been processed",
            400
        );
    }

    const project = await Project.findById(request.project);

    if (!project) {
        throw new ErrorHandler("Project no longer exists", 404);
    }

    const alreadyCollaborator = project.collaborators.some(
        (collaboratorId) =>
            collaboratorId.toString() === request.sender.toString()
    );

    if (alreadyCollaborator) {
        throw new ErrorHandler("User is already a collaborator", 400);
    }

    request.status = "Accepted";
    project.collaborators.push(request.sender);

    await request.save();
    await project.save();

    // Notify the user who sent the request
    try {
        const notification = await Notification.create({
            recipient: request.sender,
            sender: req.user._id,
            type: "REQUEST_ACCEPTED",
            message: `Your collaboration request for ${project.title} was accepted`,
            link: "",
        });

        const io = req.app.get("io");

        if (io) {
            io.to(request.sender.toString()).emit(
                "notification",
                notification
            );
        }
    } catch (notificationError) {
        console.error("Notification error:", notificationError);
    }

    return res.status(200).json({
        success: true,
        message: "Request Accepted",
    });
});





const rejectRequest = asyncHandler(async (req, res) => {
    const request = await CollaborationRequest.findById(req.params.id);

    if (!request) {
        throw new ErrorHandler("Request not found", 404);
    }

    if (request.receiver.toString() !== req.user._id.toString()) {
        throw new ErrorHandler("Unauthorized", 403);
    }

    if (request.status !== "Pending") {
        throw new ErrorHandler(
            "This request has already been processed",
            400
        );
    }

    const project = await Project.findById(request.project);

    if (!project) {
        throw new ErrorHandler("Project no longer exists", 404);
    }

    request.status = "Rejected";
    await request.save();

    // Notify the user who sent the request
    try {
        const notification = await Notification.create({
            recipient: request.sender,
            sender: req.user._id,
            type: "REQUEST_REJECTED",
            message: `Your collaboration request for ${project.title} was rejected`,
            link: "",
        });

        const io = req.app.get("io");

        if (io) {
            io.to(request.sender.toString()).emit(
                "notification",
                notification
            );
        }
    } catch (notificationError) {
        console.error("Notification error:", notificationError);
    }

    return res.status(200).json({
        success: true,
        message: "Request Rejected",
    });
});



const getMyRequests = asyncHandler(async (req, res) => {

    const requests = await CollaborationRequest.find({
        receiver: req.user._id,
        status: "Pending",
    })
    .populate("sender", "fullName username profilePic")
    .populate("project", "title");

    res.status(200).json({
        success: true,
        requests,
    });

});

module.exports = {
    sendRequest,
    acceptRequest,
    rejectRequest,
    getMyRequests,
};