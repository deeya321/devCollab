const CollaborationRequest = require("../models/CollaborationRequest");
const Project = require("../models/Project");

const asyncHandler = require("../utils/asyncHandler");
const ErrorHandler = require("../utils/errorHandler");

const sendRequest = asyncHandler(async (req, res) => {

    const { projectId, message } = req.body;

    const project = await Project.findById(projectId);

    if (!project) {
        throw new ErrorHandler("Project not found", 404);
    }

    if (project.owner.toString() === req.user._id.toString()) {
        throw new ErrorHandler(
            "You cannot send a request to your own project",
            400
        );
    }

    const existingRequest = await CollaborationRequest.findOne({
        project: projectId,
        sender: req.user._id,
        status: "Pending",
    });

    if (existingRequest) {
        throw new ErrorHandler(
            "Request already sent",
            400
        );
    }

    const request = await CollaborationRequest.create({
        project: projectId,
        sender: req.user._id,
        receiver: project.owner,
        message,
    });

    res.status(201).json({
        success: true,
        message: "Collaboration request sent",
        request,
    });

});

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