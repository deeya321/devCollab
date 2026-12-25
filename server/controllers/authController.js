const validator = require("validator");
const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
// Register User

const register = async (req, res) => {
    try {
        let { fullName, username, email, password } = req.body;

        // Validate required fields
        if (!fullName || !username || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "All fields are required",
            });
        }

        // Normalize input
        fullName = fullName.trim();
        username = username.trim().toLowerCase();
        email = email.trim().toLowerCase();

        if (!fullName || !username || !email || !password.trim()) {
            return res.status(400).json({
                success: false,
                message: "All fields are required",
            });
        }

        // Validate full name
        if (fullName.length > 100) {
            return res.status(400).json({
                success: false,
                message: "Full name cannot exceed 100 characters",
            });
        }

        // Validate username
        if (!/^[a-zA-Z0-9_]{3,30}$/.test(username)) {
            return res.status(400).json({
                success: false,
                message: "Username must be 3-30 characters and contain only letters, numbers, and underscores",
            });
        }

        // Validate email
        if (!validator.isEmail(email)) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid email",
            });
        }

        // Validate password
        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must be at least 8 characters",
            });
        }

        if (password.length > 128) {
            return res.status(400).json({
                success: false,
                message: "Password cannot exceed 128 characters",
            });
        }

        // Check existing user
        const existingUser = await User.findOne({
            $or: [{ email }, { username }],
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "Email or username already exists",
            });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 12);

        // Create user
        const user = await User.create({
            fullName,
            username,
            email,
            password: hashedPassword,
        });

        // Return user without password
        const userResponse = user.toObject();
        delete userResponse.password;

        return res.status(201).json({
            success: true,
            message: "User registered successfully",
            user: userResponse,
        });

    } catch (error) {
        // Handle duplicate email/username race conditions
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "Email or username already exists",
            });
        }

        console.error("Registration error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to register user",
        });
    }
};


const login = async (req, res) => {
    try {
        let { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required",
            });
        }

        email = email.trim().toLowerCase();

        const user = await User.findOne({ email }).select("+password");

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password",
            });
        }

        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password",
            });
        }

        const token = jwt.sign(
            { id: user._id },
            process.env.JWT_SECRET,
            { expiresIn: "7d", algorithm: "HS256" }
        );

        const userResponse = user.toObject();
        delete userResponse.password;

        return res.status(200).json({
            success: true,
            message: "Login successful",
            token,
            user: userResponse,
        });

    } catch (error) {
        console.error("Login error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to login",
        });
    }
};


module.exports = {
    register,
    login,
};