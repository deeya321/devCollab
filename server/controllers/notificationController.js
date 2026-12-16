
const asyncHandler = require("../utils/asyncHandler");
const ErrorHandler = require("../utils/ErrorHandler");
const Notification = require("../models/Notification");

// Get logged-in user's notifications
const getNotifications = asyncHandler(async (req, res) => {
    const notifications = await Notification.find({
        recipient: req.user._id,
    })
        .populate("sender", "fullName username")
        .sort({ createdAt: -1 });

    return res.status(200).json({
        success: true,
        notifications,
    });
});

// Mark one notification as read
const markNotificationRead = asyncHandler(async (req, res) => {
    const notification = await Notification.findOne({
        _id: req.params.id,
        recipient: req.user._id,
    });

    if (!notification) {
        throw new ErrorHandler("Notification not found", 404);
    }

    notification.isRead = true;
    await notification.save();

    return res.status(200).json({
        success: true,
        message: "Notification marked as read",
        notification,
    });
});

// Mark all notifications as read
const markAllNotificationsRead = asyncHandler(async (req, res) => {
    await Notification.updateMany(
        {
            recipient: req.user._id,
            isRead: false,
        },
        {
            $set: { isRead: true },
        }
    );

    return res.status(200).json({
        success: true,
        message: "All notifications marked as read",
    });
});

module.exports = {
    getNotifications,
    markNotificationRead,
    markAllNotificationsRead,
};
