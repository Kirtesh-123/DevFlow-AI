const mongoose = require("mongoose");

const Task = require("../models/Task");
const Project = require("../models/Project");
const User = require("../models/User");

// CHECK PROJECT ROLES
const isProjectOwner = (project, userId) => {
  return project.owner.toString() === userId.toString();
};

const isProjectCoOwner = (project, userId) => {
  return (project.coOwners || []).some(
    (coOwner) => coOwner.toString() === userId.toString(),
  );
};

const isProjectMember = (project, userId) => {
  return (project.members || []).some(
    (member) => member.toString() === userId.toString(),
  );
};

const isProjectAdmin = (project, userId) => {
  return isProjectOwner(project, userId) || isProjectCoOwner(project, userId);
};

const canAccessProject = (project, userId) => {
  return isProjectAdmin(project, userId) || isProjectMember(project, userId);
};

// UPDATE COMPLETION DATE
const updateCompletionDate = (task, newStatus) => {
  if (newStatus === "Completed" && task.status !== "Completed") {
    task.completedAt = new Date();
  }

  if (newStatus !== "Completed" && task.status === "Completed") {
    task.completedAt = null;
  }
};

// VALIDATE TASK ASSIGNMENT
const validateAssignment = async (assignedTo, project, res) => {
  if (!assignedTo || assignedTo === "") {
    return null;
  }

  if (!mongoose.Types.ObjectId.isValid(assignedTo)) {
    res.status(400).json({
      message: "Invalid assigned user ID",
    });

    return undefined;
  }

  const user = await User.findById(assignedTo);

  if (!user) {
    res.status(404).json({
      message: "Assigned user not found",
    });

    return undefined;
  }

  const isOwner = isProjectOwner(project, assignedTo);
  const isCoOwner = isProjectCoOwner(project, assignedTo);
  const isMember = isProjectMember(project, assignedTo);

  if (!isOwner && !isCoOwner && !isMember) {
    res.status(400).json({
      message: "Task can only be assigned to project team members",
    });

    return undefined;
  }

  return assignedTo;
};

// CREATE TASK
const createTask = async (req, res) => {
  try {
    const {
      title,
      description,
      status,
      priority,
      dueDate,
      project: projectId,
      assignedTo,
    } = req.body;

    if (typeof title !== "string" || !title.trim()) {
      return res.status(400).json({
        message: "Task title is required",
      });
    }

    if (!projectId || !mongoose.Types.ObjectId.isValid(projectId)) {
      return res.status(400).json({
        message: "Valid Project ID is required",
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
        message: "Only Primary Owner and Co-Owners can create tasks",
      });
    }

    const validAssignedTo = await validateAssignment(assignedTo, project, res);

    if (validAssignedTo === undefined) {
      return;
    }

    const task = await Task.create({
      title: title.trim(),
      description,
      status,
      priority,
      dueDate,
      project: projectId,
      assignedTo: validAssignedTo,
      createdBy: req.user.id,
    });

    return res.status(201).json({
      message: "Task created successfully",
      task,
    });
  } catch (error) {
    console.log("Create Task Error:", error.message);

    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({
        message: error.message,
      });
    }

    return res.status(500).json({
      message: "Failed to create task",
    });
  }
};

// GET ALL AUTHORIZED TASKS
const getTasks = async (req, res) => {
  try {
    const projects = await Project.find({
      $or: [
        { owner: req.user.id },
        { coOwners: req.user.id },
        { members: req.user.id },
      ],
    }).select("_id");

    const projectIds = projects.map((project) => project._id);

    const tasks = await Task.find({
      project: { $in: projectIds },
    })
      .populate("project", "name")
      .populate("assignedTo", "name email")
      .populate("createdBy", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      message: "Tasks fetched successfully",
      tasks,
    });
  } catch (error) {
    console.log("Get Tasks Error:", error.message);

    return res.status(500).json({
      message: "Failed to fetch tasks",
    });
  }
};

// GET SINGLE TASK
const getTaskById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid task ID",
      });
    }

    const task = await Task.findById(id)
      .populate("project", "name owner coOwners members")
      .populate("assignedTo", "name email")
      .populate("createdBy", "name email");

    if (!task || !task.project) {
      return res.status(404).json({
        message: "Task not found",
      });
    }

    if (!canAccessProject(task.project, req.user.id)) {
      return res.status(404).json({
        message: "Task not found",
      });
    }

    return res.status(200).json({
      message: "Task fetched successfully",
      task,
    });
  } catch (error) {
    console.log("Get Single Task Error:", error.message);

    return res.status(500).json({
      message: "Failed to fetch task",
    });
  }
};

// UPDATE TASK
const updateTask = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid task ID",
      });
    }

    const task = await Task.findById(id);

    if (!task) {
      return res.status(404).json({
        message: "Task not found",
      });
    }

    const project = await Project.findById(task.project);

    if (!project || !canAccessProject(project, req.user.id)) {
      return res.status(404).json({
        message: "Task not found",
      });
    }

    const isAdmin = isProjectAdmin(project, req.user.id);
    const isMember = isProjectMember(project, req.user.id);

    // MEMBER PERMISSIONS
    if (!isAdmin && isMember) {
      if (
        !task.assignedTo ||
        task.assignedTo.toString() !== req.user.id.toString()
      ) {
        return res.status(403).json({
          message: "You can only update your assigned tasks",
        });
      }

      const requestedFields = Object.keys(req.body);

      const hasForbiddenFields = requestedFields.some(
        (field) => field !== "status",
      );

      if (hasForbiddenFields) {
        return res.status(403).json({
          message: "Members can only update task status",
        });
      }

      if (!req.body.status) {
        return res.status(400).json({
          message: "Task status is required",
        });
      }

      updateCompletionDate(task, req.body.status);

      task.status = req.body.status;

      await task.save();

      const updatedTask = await Task.findById(id)
        .populate("project", "name")
        .populate("assignedTo", "name email")
        .populate("createdBy", "name email");

      return res.status(200).json({
        message: "Task status updated successfully",
        task: updatedTask,
      });
    }

    // PRIMARY OWNER AND CO-OWNER PERMISSIONS
    const allowedFields = [
      "title",
      "description",
      "status",
      "priority",
      "dueDate",
      "assignedTo",
    ];

    const updateData = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updateData[field] = req.body[field];
      }
    });

    if (updateData.title !== undefined) {
      if (typeof updateData.title !== "string" || !updateData.title.trim()) {
        return res.status(400).json({
          message: "Task title is required",
        });
      }

      updateData.title = updateData.title.trim();
    }

    if (updateData.assignedTo !== undefined) {
      const validAssignedTo = await validateAssignment(
        updateData.assignedTo,
        project,
        res,
      );

      if (validAssignedTo === undefined) {
        return;
      }

      updateData.assignedTo = validAssignedTo;
    }

    if (updateData.status !== undefined) {
      updateCompletionDate(task, updateData.status);
    }

    // UPDATE TASK FIELDS
    if (updateData.title !== undefined) {
      task.title = updateData.title;
    }

    if (updateData.description !== undefined) {
      task.description = updateData.description;
    }

    if (updateData.status !== undefined) {
      task.status = updateData.status;
    }

    if (updateData.priority !== undefined) {
      task.priority = updateData.priority;
    }

    if (updateData.dueDate !== undefined) {
      task.dueDate = updateData.dueDate;
    }

    if (updateData.assignedTo !== undefined) {
      task.assignedTo = updateData.assignedTo;
    }

    await task.save();

    const updatedTask = await Task.findById(id)
      .populate("project", "name")
      .populate("assignedTo", "name email")
      .populate("createdBy", "name email");

    return res.status(200).json({
      message: "Task updated successfully",
      task: updatedTask,
    });
  } catch (error) {
    console.log("Update Task Error:", error.message);

    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({
        message: error.message,
      });
    }

    return res.status(500).json({
      message: "Failed to update task",
    });
  }
};

// DELETE TASK
const deleteTask = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid task ID",
      });
    }

    const task = await Task.findById(id);

    if (!task) {
      return res.status(404).json({
        message: "Task not found",
      });
    }

    const project = await Project.findById(task.project);

    if (!project || !isProjectAdmin(project, req.user.id)) {
      return res.status(403).json({
        message: "Only Primary Owner and Co-Owners can delete tasks",
      });
    }

    await Task.findByIdAndDelete(id);

    return res.status(200).json({
      message: "Task deleted successfully",
    });
  } catch (error) {
    console.log("Delete Task Error:", error.message);

    return res.status(500).json({
      message: "Failed to delete task",
    });
  }
};

module.exports = {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask,
};
