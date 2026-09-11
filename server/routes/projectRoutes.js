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
    getBookmarkedProjects
} = require("../controllers/projectController");

router.post("/create", isAuthenticated, createProject);

router.get("/", getAllProjects);

router.get("/search", searchProjects);

router.get("/bookmarks", isAuthenticated, getBookmarkedProjects);

router.get("/my-projects", isAuthenticated, getMyProjects);

router.get("/:id", getProjectById);

router.put("/update/:id", isAuthenticated, updateProject);

router.delete("/delete/:id", isAuthenticated, deleteProject);

router.put("/like/:id", isAuthenticated, toggleLike);

router.put("/bookmark/:id", isAuthenticated, toggleBookmark);

module.exports = router;