const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/auth.middleware");
const { ownerMiddleware } = require("../middleware/auth.middleware");

const {
  getOwnerDashboard,
  getAllUsers,
  getAllProjects,
  getAllTasks,
} = require("../controllers/owner.controller");

// Owner Dashboard
router.get("/dashboard", authMiddleware, ownerMiddleware, getOwnerDashboard);

// All Users
router.get("/users", authMiddleware, ownerMiddleware, getAllUsers);

// All Projects
router.get("/projects", authMiddleware, ownerMiddleware, getAllProjects);

// All Tasks
router.get("/tasks", authMiddleware, ownerMiddleware, getAllTasks);

module.exports = router;
