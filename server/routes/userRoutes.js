const express = require("express");

const router = express.Router();

const isAuthenticated = require("../middleware/authMiddleware");

const {
    getMyProfile,
    updateProfile,
    getDashboard,
} = require("../controllers/userController");

router.get("/me", isAuthenticated, getMyProfile);

router.put("/update", isAuthenticated, updateProfile);

router.get("/dashboard", isAuthenticated, getDashboard);
module.exports = router;