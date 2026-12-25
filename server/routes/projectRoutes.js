const express = require("express");

const router = express.Router();

const isAuthenticated = require("../middleware/authMiddleware");

const {
    createProject,
    getAllProjects,
    getProjectById,
    updateProject,
    deleteProject,
    toggleLike,
    toggleBookmark,
    searchProjects,
    getMyProjects,
    getBookmarkedProjects,
    addComment,
    getComments,
    deleteComment,
    getProjectActivities,

} = require("../controllers/projectController");

const {
    createTask,
    getProjectTasks,
    updateTaskStatus,
    deleteTask,
} = require("../controllers/taskController");

router.post("/create", isAuthenticated, createProject);

router.get("/", getAllProjects);

router.get("/search", searchProjects);

router.get("/bookmarks", isAuthenticated, getBookmarkedProjects);

router.get("/my-projects", isAuthenticated, getMyProjects);

// Task routes — keep these BEFORE /:id
router.post("/:id/tasks", isAuthenticated, createTask);

router.get("/:id/tasks", isAuthenticated, getProjectTasks);

router.put("/tasks/:id/status", isAuthenticated, updateTaskStatus);

router.delete("/tasks/:id", isAuthenticated, deleteTask);

router.get("/:id/activities", isAuthenticated, getProjectActivities);

router.post("/:id/comments", isAuthenticated, addComment);

router.get("/:id/comments", isAuthenticated, getComments);

router.delete("/comments/:id", isAuthenticated, deleteComment);

// Project routes
router.get("/:id", isAuthenticated, getProjectById);

router.put("/update/:id", isAuthenticated, updateProject);

router.delete("/delete/:id", isAuthenticated, deleteProject);

router.put("/like/:id", isAuthenticated, toggleLike);

router.put("/bookmark/:id", isAuthenticated, toggleBookmark);

module.exports = router;