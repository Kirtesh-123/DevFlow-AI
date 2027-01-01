const User = require("../models/User");
const Project = require("../models/Project");
const Task = require("../models/Task");

// OWNER DASHBOARD OVERVIEW
const getOwnerDashboard = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments({ role: "user" });
    const totalProjects = await Project.countDocuments();
    const totalTasks = await Task.countDocuments();

    const completedTasks = await Task.countDocuments({
      status: "Completed",
    });

    const pendingTasks = await Task.countDocuments({
      status: "Todo",
    });

    const inProgressTasks = await Task.countDocuments({
      status: "In Progress",
    });

    const recentUsers = await User.find({ role: "user" })
      .select("name email createdAt")
      .sort({ createdAt: -1 })
      .limit(5);

    const recentProjects = await Project.find()
      .populate("owner", "name email")
      .select("name status priority createdAt owner")
      .sort({ createdAt: -1 })
      .limit(5);

    res.status(200).json({
      success: true,
      overview: {
        totalUsers,
        totalProjects,
        totalTasks,
        completedTasks,
        pendingTasks,
        inProgressTasks,
      },
      recentUsers,
      recentProjects,
    });
  } catch (error) {
    console.log("Owner Dashboard Error:", error);

    res.status(500).json({
      message: "Server error",
    });
  }
};

// GET ALL USERS
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find({ role: "user" })
      .select("name email createdAt")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      users,
    });
  } catch (error) {
    res.status(500).json({
      message: "Server error",
    });
  }
};

// GET ALL PROJECTS
const getAllProjects = async (req, res) => {
  try {
    const projects = await Project.find()
      .populate("owner", "name email")
      .populate("coOwners", "name email")
      .populate("members", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      projects,
    });
  } catch (error) {
    res.status(500).json({
      message: "Server error",
    });
  }
};

// GET ALL TASKS
const getAllTasks = async (req, res) => {
  try {
    const tasks = await Task.find()
      .populate("project", "name")
      .populate("assignedTo", "name email")
      .populate("createdBy", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      tasks,
    });
  } catch (error) {
    res.status(500).json({
      message: "Server error",
    });
  }
};

module.exports = {
  getOwnerDashboard,
  getAllUsers,
  getAllProjects,
  getAllTasks,
};
