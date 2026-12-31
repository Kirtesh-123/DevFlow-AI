const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/auth.middleware");

const {
  createProject,
  getProjects,
  getProjectById,
  updateProject,
  deleteProject,
  addProjectMember,
  addProjectCoOwner,
  removeProjectCoOwner,
  getProjectMembers,
  removeProjectMember,
} = require("../controllers/project.controller");

// Project membership routes
router.post("/:projectId/members", authMiddleware, addProjectMember);

router.get("/:projectId/members", authMiddleware, getProjectMembers);

router.delete(
  "/:projectId/members/:userId",
  authMiddleware,
  removeProjectMember,
);

// Co-Owner management routes
router.post("/:projectId/co-owners", authMiddleware, addProjectCoOwner);

router.delete(
  "/:projectId/co-owners/:userId",
  authMiddleware,
  removeProjectCoOwner,
);

// Existing project routes
router.post("/", authMiddleware, createProject);

router.get("/", authMiddleware, getProjects);

router.get("/:id", authMiddleware, getProjectById);

router.put("/:id", authMiddleware, updateProject);

router.delete("/:id", authMiddleware, deleteProject);

module.exports = router;
