
require("dotenv").config();

if (!process.env.JWT_SECRET) {
    console.error("FATAL ERROR: JWT_SECRET is not configured.");
    process.exit(1);
}

const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const http = require("http");
const { Server } = require("socket.io");

const userRoutes = require("./routes/userRoutes");
const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const projectRoutes = require("./routes/projectRoutes");
const errorHandler = require("./middleware/errorMiddleware");
const collaborationRoutes = require("./routes/collaborationRoutes");
const socketAuth = require("./middleware/socketAuth");
const notificationRoutes = require("./routes/notificationRoutes");

const app = express();

// Allowed frontend origins
const allowedOrigins = [
    process.env.CLIENT_URL || "http://localhost:5173",
];

// Create HTTP server
const server = http.createServer(app);

// Initialize Socket.IO
const io = new Server(server, {
    cors: {
        origin: allowedOrigins,
        methods: ["GET", "POST", "PUT", "DELETE"],
        credentials: true,
    },
});

// Make Socket.IO accessible in controllers
app.set("io", io);

// Authenticate every Socket.IO connection
io.use(socketAuth);

// Handle authenticated connections
io.on("connection", (socket) => {
    const userId = socket.user._id.toString();

    // Join user's personal notification room
    socket.join(userId);

    console.log(`User connected to Socket.IO: ${userId}`);

    socket.on("disconnect", () => {
        console.log(`User disconnected: ${userId}`);
    });
});

// Middleware
app.use(cors({
    origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
            return callback(null, true);
        }

        return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/collaboration", collaborationRoutes);
app.use("/api/notifications", notificationRoutes);

// Health check
app.get("/", (req, res) => {
    res.status(200).send("DevCollab API Running");
});

// Centralized error handling
app.use(errorHandler);

// Server configuration
const PORT = process.env.PORT || 5000;

// Start server only after database connection
const startServer = async () => {
    try {
        await connectDB();

        server.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
            console.log("Socket.IO initialized");
        });

    } catch (error) {
        console.error("Failed to start server:", error.message);
        process.exit(1);
    }
};

startServer();
