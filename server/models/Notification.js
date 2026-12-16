
const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
    {
        recipient: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },

        sender: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null,
        },

        type: {
            type: String,
            enum: [
                "COLLABORATION_REQUEST",
                "REQUEST_ACCEPTED",
                "REQUEST_REJECTED",
                "TASK_ASSIGNED",
                "TASK_STATUS_UPDATED",
            ],
            required: true,
        },

        message: {
            type: String,
            required: true,
            trim: true,
        },

        link: {
            type: String,
            default: "",
        },

        isRead: {
            type: Boolean,
            default: false,
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model("Notification", notificationSchema);
