const express = require("express");
const router = express.Router();

const isAuthenticated = require("../middleware/authMiddleware");

const {
    sendRequest,
    acceptRequest,
    rejectRequest,
    getMyRequests,
} = require("../controllers/collaborationController");

router.post("/send", isAuthenticated, sendRequest);

router.put("/accept/:id", isAuthenticated, acceptRequest);

router.put("/reject/:id", isAuthenticated, rejectRequest);

router.get("/my-requests", isAuthenticated, getMyRequests);

module.exports = router;