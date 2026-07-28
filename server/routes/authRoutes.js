const express = require("express");
const isAuthenticated = require("../middleware/authMiddleware");
const { register, login } = require("../controllers/authController");

const router = express.Router();

router.post("/register", register);

router.post("/login", login);

router.get("/me", isAuthenticated, (req, res) => {

    res.status(200).json({
        success: true,
        user: req.user,
    });

});
module.exports = router;