
const express = require("express");
const router = express.Router();

const isAuthenticated = require("../middleware/authMiddleware");

const {
    getNotifications,
    markNotificationRead,
    markAllNotificationsRead,
} = require("../controllers/notificationController");

router.get("/", isAuthenticated, getNotifications);

router.put("/read-all", isAuthenticated, markAllNotificationsRead);

router.put("/:id/read", isAuthenticated, markNotificationRead);

module.exports = router;
