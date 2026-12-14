const CollaborationRequest = require("../models/CollaborationRequest");
const Project = require("../models/Project");

const asyncHandler = require("../utils/asyncHandler");
const ErrorHandler = require("../utils/errorHandler");


const sendRequest = async (req, res) => {
    try {
        const { projectId } = req.body;

        // 1. Check if project exists
        const project = await Project.findById(projectId);

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project Not Found",
            });
        }

        // 2. Owner cannot request collaboration on own project
        if (project.owner.toString() === req.user._id.toString()) {
            return res.status(400).json({
                success: false,
                message: "You cannot request to join your own project",
            });
        }

        // 3. Check if user is already a collaborator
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

        // 4. Check for an existing pending request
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

        // 5. Create collaboration request
        const request = await CollaborationRequest.create({
            project: projectId,
            sender: req.user._id,
            receiver: project.owner,
        });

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

    request.status = "Accepted";
    await request.save();

    const project = await Project.findById(request.project);

    if (!project.collaborators.includes(request.sender)) {
        project.collaborators.push(request.sender);
        await project.save();
    }

    res.status(200).json({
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

    request.status = "Rejected";

    await request.save();

    res.status(200).json({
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