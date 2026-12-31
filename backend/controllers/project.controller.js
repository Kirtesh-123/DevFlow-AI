const mongoose = require("mongoose");

const Project = require("../models/Project");
const User = require("../models/User");
const Task = require("../models/Task");

// GET USER ID
const getUserId = (user) => {
  if (!user) return null;

  if (user._id) {
    return user._id.toString();
  }

  return user.toString();
};

// CHECK OWNER
const isProjectOwner = (project, userId) => {
  return getUserId(project.owner) === userId.toString();
};

// CHECK CO-OWNER
const isProjectCoOwner = (project, userId) => {
  return (project.coOwners || []).some(
    (user) => getUserId(user) === userId.toString(),
  );
};

// CHECK MEMBER
const isProjectMember = (project, userId) => {
  return (project.members || []).some(
    (user) => getUserId(user) === userId.toString(),
  );
};

// CHECK ADMIN
const isProjectAdmin = (project, userId) => {
  return isProjectOwner(project, userId) || isProjectCoOwner(project, userId);
};

// CHECK PROJECT ACCESS
const hasProjectAccess = (project, userId) => {
  return isProjectAdmin(project, userId) || isProjectMember(project, userId);
};

// CREATE PROJECT
const createProject = async (req, res) => {
  try {
    const { name, description, status, priority, startDate, deadline } =
      req.body;

    if (typeof name !== "string" || !name.trim()) {
      return res.status(400).json({
        message: "Project name is required",
      });
    }

    const project = await Project.create({
      name: name.trim(),
      description,
      status,
      priority,
      startDate,
      deadline,
      owner: req.user.id,
    });

    return res.status(201).json({
      message: "Project created successfully",
      project,
    });
  } catch (error) {
    console.log("Create Project Error:", error.message);

    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({
        message: error.message,
      });
    }

    return res.status(500).json({
      message: "Failed to create project",
    });
  }
};

// GET ALL PROJECTS
const getProjects = async (req, res) => {
  try {
    const projects = await Project.find({
      $or: [
        { owner: req.user.id },
        { coOwners: req.user.id },
        { members: req.user.id },
      ],
    }).sort({ createdAt: -1 });

    const projectsWithRole = projects.map((project) => {
      const projectData = project.toObject();

      if (isProjectOwner(project, req.user.id)) {
        projectData.userRole = "Primary Owner";
      } else if (isProjectCoOwner(project, req.user.id)) {
        projectData.userRole = "Co-Owner";
      } else {
        projectData.userRole = "Member";
      }

      return projectData;
    });

    return res.status(200).json({
      message: "Projects fetched successfully",
      projects: projectsWithRole,
    });
  } catch (error) {
    console.log("Get Projects Error:", error.message);

    return res.status(500).json({
      message: "Failed to fetch projects",
    });
  }
};

// GET SINGLE PROJECT
const getProjectById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid project ID",
      });
    }

    const project = await Project.findById(id)
      .populate("owner", "name email")
      .populate("coOwners", "name email")
      .populate("members", "name email");

    if (!project) {
      return res.status(404).json({
        message: "Project not found",
      });
    }

    if (!hasProjectAccess(project, req.user.id)) {
      return res.status(403).json({
        message: "You are not authorized to access this project",
      });
    }

    const projectData = project.toObject();

    if (isProjectOwner(project, req.user.id)) {
      projectData.userRole = "Primary Owner";
    } else if (isProjectCoOwner(project, req.user.id)) {
      projectData.userRole = "Co-Owner";
    } else {
      projectData.userRole = "Member";
    }

    return res.status(200).json({
      message: "Project fetched successfully",
      project: projectData,
    });
  } catch (error) {
    console.log("Get Project Error:", error.message);

    return res.status(500).json({
      message: "Failed to fetch project",
    });
  }
};

// UPDATE PROJECT
const updateProject = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid project ID",
      });
    }

    const project = await Project.findById(id);

    if (!project) {
      return res.status(404).json({
        message: "Project not found",
      });
    }

    if (!isProjectAdmin(project, req.user.id)) {
      return res.status(403).json({
        message: "Only Primary Owner and Co-Owners can update this project",
      });
    }

    const { name, description, status, priority, startDate, deadline } =
      req.body;

    if (name !== undefined) {
      if (typeof name !== "string" || !name.trim()) {
        return res.status(400).json({
          message: "Project name is required",
        });
      }

      project.name = name.trim();
    }

    if (description !== undefined) project.description = description;
    if (status !== undefined) project.status = status;
    if (priority !== undefined) project.priority = priority;
    if (startDate !== undefined) project.startDate = startDate;
    if (deadline !== undefined) project.deadline = deadline;

    await project.save();

    return res.status(200).json({
      message: "Project updated successfully",
      project,
    });
  } catch (error) {
    console.log("Update Project Error:", error.message);

    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({
        message: error.message,
      });
    }

    return res.status(500).json({
      message: "Failed to update project",
    });
  }
};

// DELETE PROJECT
const deleteProject = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid project ID",
      });
    }

    const project = await Project.findById(id);

    if (!project) {
      return res.status(404).json({
        message: "Project not found",
      });
    }

    if (!isProjectOwner(project, req.user.id)) {
      return res.status(403).json({
        message: "Only the Primary Owner can delete this project",
      });
    }

    await Task.deleteMany({
      project: project._id,
    });

    await Project.findByIdAndDelete(project._id);

    return res.status(200).json({
      message: "Project and its tasks deleted successfully",
    });
  } catch (error) {
    console.log("Delete Project Error:", error.message);

    return res.status(500).json({
      message: "Failed to delete project",
    });
  }
};

// ADD PROJECT MEMBER
const addProjectMember = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { email } = req.body;

    if (!mongoose.Types.ObjectId.isValid(projectId)) {
      return res.status(400).json({
        message: "Invalid project ID",
      });
    }

    const project = await Project.findById(projectId);

    if (!project) {
      return res.status(404).json({
        message: "Project not found",
      });
    }

    if (!isProjectAdmin(project, req.user.id)) {
      return res.status(403).json({
        message: "Only Primary Owner and Co-Owners can add members",
      });
    }

    if (!email || typeof email !== "string") {
      return res.status(400).json({
        message: "Valid email is required",
      });
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase(),
    });

    if (!user) {
      return res.status(404).json({
        message: "User not found. They must register first.",
      });
    }

    if (isProjectOwner(project, user._id)) {
      return res.status(400).json({
        message: "Primary Owner is already part of this project",
      });
    }

    if (isProjectCoOwner(project, user._id)) {
      return res.status(400).json({
        message: "User is already a Co-Owner",
      });
    }

    if (isProjectMember(project, user._id)) {
      return res.status(400).json({
        message: "User is already a project member",
      });
    }

    project.members.push(user._id);

    await project.save();

    return res.status(200).json({
      message: "Project member added successfully",
      project,
    });
  } catch (error) {
    console.log("Add Member Error:", error.message);

    return res.status(500).json({
      message: "Failed to add project member",
    });
  }
};

// ADD CO-OWNER
const addProjectCoOwner = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { email } = req.body;

    if (!mongoose.Types.ObjectId.isValid(projectId)) {
      return res.status(400).json({
        message: "Invalid project ID",
      });
    }

    const project = await Project.findById(projectId);

    if (!project) {
      return res.status(404).json({
        message: "Project not found",
      });
    }

    if (!isProjectOwner(project, req.user.id)) {
      return res.status(403).json({
        message: "Only the Primary Owner can appoint a Co-Owner",
      });
    }

    if (!email || typeof email !== "string") {
      return res.status(400).json({
        message: "Valid email is required",
      });
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase(),
    });

    if (!user) {
      return res.status(404).json({
        message: "User not found. They must register first.",
      });
    }

    if (isProjectOwner(project, user._id)) {
      return res.status(400).json({
        message: "Primary Owner cannot be appointed as Co-Owner",
      });
    }

    if (isProjectCoOwner(project, user._id)) {
      return res.status(400).json({
        message: "User is already a Co-Owner",
      });
    }

    project.members = (project.members || []).filter(
      (member) => getUserId(member) !== user._id.toString(),
    );

    project.coOwners.push(user._id);

    await project.save();

    return res.status(200).json({
      message: "Co-Owner appointed successfully",
      project,
    });
  } catch (error) {
    console.log("Add Co-Owner Error:", error.message);

    return res.status(500).json({
      message: "Failed to appoint Co-Owner",
    });
  }
};

// REMOVE CO-OWNER / CHANGE TO MEMBER
const removeProjectCoOwner = async (req, res) => {
  try {
    const { projectId, userId } = req.params;

    if (
      !mongoose.Types.ObjectId.isValid(projectId) ||
      !mongoose.Types.ObjectId.isValid(userId)
    ) {
      return res.status(400).json({
        message: "Invalid project or user ID",
      });
    }

    const project = await Project.findById(projectId);

    if (!project) {
      return res.status(404).json({
        message: "Project not found",
      });
    }

    if (!isProjectOwner(project, req.user.id)) {
      return res.status(403).json({
        message: "Only the Primary Owner can change Co-Owner roles",
      });
    }

    if (!isProjectCoOwner(project, userId)) {
      return res.status(404).json({
        message: "Co-Owner not found",
      });
    }

    project.coOwners = (project.coOwners || []).filter(
      (coOwner) => getUserId(coOwner) !== userId.toString(),
    );

    if (!isProjectMember(project, userId)) {
      project.members.push(userId);
    }

    await project.save();

    return res.status(200).json({
      message: "Co-Owner changed to Member successfully",
      project,
    });
  } catch (error) {
    console.log("Remove Co-Owner Error:", error.message);

    return res.status(500).json({
      message: "Failed to change Co-Owner role",
    });
  }
};

// GET PROJECT MEMBERS
const getProjectMembers = async (req, res) => {
  try {
    const { projectId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(projectId)) {
      return res.status(400).json({
        message: "Invalid project ID",
      });
    }

    const project = await Project.findById(projectId)
      .populate("owner", "name email")
      .populate("coOwners", "name email")
      .populate("members", "name email");

    if (!project) {
      return res.status(404).json({
        message: "Project not found",
      });
    }

    if (!hasProjectAccess(project, req.user.id)) {
      return res.status(403).json({
        message: "You are not authorized to view project members",
      });
    }

    let userRole = "Member";

    if (isProjectOwner(project, req.user.id)) {
      userRole = "Primary Owner";
    } else if (isProjectCoOwner(project, req.user.id)) {
      userRole = "Co-Owner";
    }

    return res.status(200).json({
      message: "Project members fetched successfully",
      owner: project.owner,
      coOwners: project.coOwners,
      members: project.members,
      userRole,
    });
  } catch (error) {
    console.log("Get Project Members Error:", error.message);

    return res.status(500).json({
      message: "Failed to fetch project members",
    });
  }
};

// REMOVE PROJECT MEMBER
const removeProjectMember = async (req, res) => {
  try {
    const { projectId, userId } = req.params;

    if (
      !mongoose.Types.ObjectId.isValid(projectId) ||
      !mongoose.Types.ObjectId.isValid(userId)
    ) {
      return res.status(400).json({
        message: "Invalid project or user ID",
      });
    }

    const project = await Project.findById(projectId);

    if (!project) {
      return res.status(404).json({
        message: "Project not found",
      });
    }

    if (!isProjectAdmin(project, req.user.id)) {
      return res.status(403).json({
        message: "Only Primary Owner and Co-Owners can remove members",
      });
    }

    if (!isProjectMember(project, userId)) {
      return res.status(404).json({
        message: "Project member not found",
      });
    }

    project.members = (project.members || []).filter(
      (member) => getUserId(member) !== userId.toString(),
    );

    await project.save();

    await Task.updateMany(
      {
        project: projectId,
        assignedTo: userId,
      },
      {
        $set: { assignedTo: null },
      },
    );

    return res.status(200).json({
      message: "Project member removed and their tasks unassigned successfully",
      project,
    });
  } catch (error) {
    console.log("Remove Project Member Error:", error.message);

    return res.status(500).json({
      message: "Failed to remove project member",
    });
  }
};

module.exports = {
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
};
