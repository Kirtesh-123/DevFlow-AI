const mongoose = require("mongoose");

const Project = require("../models/Project");
const Task = require("../models/Task");

// ======================================
// DATE HELPERS
// ======================================

const getRangeStart = (range) => {
  const days = {
    "7d": 7,
    "30d": 30,
    "90d": 90,
  };

  const start = new Date();

  start.setUTCHours(0, 0, 0, 0);
  start.setUTCDate(start.getUTCDate() - days[range] + 1);

  return start;
};

const getDateKey = (date) => {
  return new Date(date).toISOString().slice(0, 10);
};

const getDaysRemaining = (deadline) => {
  if (!deadline) return null;

  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);

  const target = new Date(deadline);
  target.setUTCHours(0, 0, 0, 0);

  return Math.ceil(
    (target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24),
  );
};

const isOverdue = (task) => {
  return (
    task.status !== "Completed" &&
    task.dueDate &&
    new Date(task.dueDate) < new Date()
  );
};

const getCompletionRate = (completed, total) => {
  if (total === 0) return 0;

  return Number(((completed / total) * 100).toFixed(1));
};

// ======================================
// COMMON ERROR HANDLER
// ======================================

const handleError = (res, error) => {
  console.error("Analytics Error:", error);

  return res.status(error.status || 500).json({
    message: error.message || "Failed to generate analytics",
  });
};

// ======================================
// MAIN ANALYTICS DASHBOARD
// ======================================

const getAnalyticsOverview = async (req, res) => {
  try {
    const { range = "30d", projectId, memberId } = req.query;

    // Validate date range
    if (!["7d", "30d", "90d"].includes(range)) {
      return res.status(400).json({
        message: "Invalid range. Use 7d, 30d or 90d.",
      });
    }

    // Validate project ID
    if (projectId && !mongoose.Types.ObjectId.isValid(projectId)) {
      return res.status(400).json({
        message: "Invalid project ID",
      });
    }

    // Validate member ID
    if (memberId && !mongoose.Types.ObjectId.isValid(memberId)) {
      return res.status(400).json({
        message: "Invalid member ID",
      });
    }

    // ==================================
    // 1. FETCH ACCESSIBLE PROJECTS
    // ==================================

    let projects = await Project.find({
      $or: [{ owner: req.user.id }, { members: req.user.id }],
    })
      .populate("owner", "name email")
      .populate("members", "name email")
      .sort({ createdAt: -1 });

    // Apply project filter
    if (projectId) {
      projects = projects.filter(
        (project) => project._id.toString() === projectId.toString(),
      );

      if (projects.length === 0) {
        return res.status(404).json({
          message: "Project not found or access denied",
        });
      }
    }

    const projectIds = projects.map((project) => project._id);

    // ==================================
    // 2. GET AVAILABLE TEAM MEMBERS
    // ==================================

    const teamMap = new Map();

    projects.forEach((project) => {
      const team = [project.owner, ...project.members];

      team.forEach((member) => {
        if (!member) return;

        const memberId = member._id.toString();

        const isOwner =
          project.owner && memberId === project.owner._id.toString();

        const existingMember = teamMap.get(memberId);

        teamMap.set(memberId, {
          id: member._id,
          name: member.name,
          email: member.email,

          // Owner role always gets priority over Member role
          role:
            isOwner || existingMember?.role === "Owner" ? "Owner" : "Member",
        });
      });
    });

    const teamMembers = Array.from(teamMap.values());

    // Validate selected member belongs to accessible team
    if (memberId) {
      const memberExists = teamMembers.some(
        (member) => member.id.toString() === memberId.toString(),
      );

      if (!memberExists) {
        return res.status(403).json({
          message: "Selected member is not part of your accessible projects",
        });
      }
    }

    // ==================================
    // 3. FETCH ACTUAL TASK DATA
    // ==================================

    let tasks = [];

    if (projectIds.length > 0) {
      tasks = await Task.find({
        project: {
          $in: projectIds,
        },
      })
        .select(
          "title status priority dueDate completedAt createdAt project assignedTo",
        )
        .populate("assignedTo", "name email")
        .lean();
    }

    // Apply team member filter
    if (memberId) {
      tasks = tasks.filter(
        (task) =>
          task.assignedTo &&
          task.assignedTo._id.toString() === memberId.toString(),
      );
    }

    const now = new Date();
    const rangeStart = getRangeStart(range);

    // Tasks created inside selected date range
    const rangeTasks = tasks.filter(
      (task) => task.createdAt && new Date(task.createdAt) >= rangeStart,
    );

    // ==================================
    // 4. OVERVIEW KPI METRICS
    // ==================================

    const totalTasks = rangeTasks.length;

    const completedTasks = rangeTasks.filter(
      (task) => task.status === "Completed",
    ).length;

    const inProgressTasks = rangeTasks.filter(
      (task) => task.status === "In Progress",
    ).length;

    const pendingTasks = rangeTasks.filter(
      (task) => task.status === "Todo",
    ).length;

    const overdueTasks = rangeTasks.filter((task) => isOverdue(task)).length;

    const completionRate = getCompletionRate(completedTasks, totalTasks);

    const overview = {
      totalProjects: projects.length,
      totalTasks,
      completedTasks,
      pendingTasks,
      inProgressTasks,
      overdueTasks,
      completionRate,
    };

    // ==================================
    // 5. TASK STATUS DISTRIBUTION
    // ==================================

    const taskStatus = [
      {
        status: "Todo",
        count: pendingTasks,
        percentage: getCompletionRate(pendingTasks, totalTasks),
      },
      {
        status: "In Progress",
        count: inProgressTasks,
        percentage: getCompletionRate(inProgressTasks, totalTasks),
      },
      {
        status: "Completed",
        count: completedTasks,
        percentage: getCompletionRate(completedTasks, totalTasks),
      },
    ];

    // ==================================
    // 6. PRODUCTIVITY TREND
    // ==================================

    const completedInRange = tasks.filter(
      (task) =>
        task.status === "Completed" &&
        task.completedAt &&
        new Date(task.completedAt) >= rangeStart &&
        new Date(task.completedAt) <= now,
    );

    const productivityMap = {};

    const totalDays = {
      "7d": 7,
      "30d": 30,
      "90d": 90,
    }[range];

    for (let i = 0; i < totalDays; i++) {
      const date = new Date(rangeStart);

      date.setUTCDate(date.getUTCDate() + i);

      const dateKey = getDateKey(date);

      productivityMap[dateKey] = 0;
    }

    completedInRange.forEach((task) => {
      const dateKey = getDateKey(task.completedAt);

      if (productivityMap[dateKey] !== undefined) {
        productivityMap[dateKey]++;
      }
    });

    const productivity = Object.entries(productivityMap).map(
      ([date, completed]) => ({
        date,
        completed,
      }),
    );

    // ==================================
    // 7. TEAM WORKLOAD
    // ==================================

    const workloadMembers = memberId
      ? teamMembers.filter(
          (member) => member.id.toString() === memberId.toString(),
        )
      : teamMembers;

    const teamWorkload = workloadMembers.map((member) => {
      const memberTasks = tasks.filter(
        (task) =>
          task.assignedTo &&
          task.assignedTo._id.toString() === member.id.toString(),
      );

      const completed = memberTasks.filter(
        (task) => task.status === "Completed",
      ).length;

      const inProgress = memberTasks.filter(
        (task) => task.status === "In Progress",
      ).length;

      const todo = memberTasks.filter((task) => task.status === "Todo").length;

      const overdue = memberTasks.filter((task) => isOverdue(task)).length;

      const openTasks = inProgress + todo;

      return {
        id: member.id,
        name: member.name,
        email: member.email,
        role: member.role,
        totalAssigned: memberTasks.length,
        completed,
        inProgress,
        todo,
        pending: openTasks,
        overdue,
        workload:
          openTasks >= 6 ? "Heavy" : openTasks >= 3 ? "Moderate" : "Light",
      };
    });

    // Unassigned tasks are shown separately
    const unassignedTasks = memberId
      ? []
      : tasks.filter((task) => !task.assignedTo && task.status !== "Completed");

    // ==================================
    // 8. PROJECT HEALTH
    // ==================================

    const projectHealth = projects.map((project) => {
      const projectTasks = tasks.filter(
        (task) => task.project.toString() === project._id.toString(),
      );

      const total = projectTasks.length;

      const completed = projectTasks.filter(
        (task) => task.status === "Completed",
      ).length;

      const pending = projectTasks.filter(
        (task) => task.status !== "Completed",
      ).length;

      const overdue = projectTasks.filter((task) => isOverdue(task)).length;

      const rate = getCompletionRate(completed, total);

      const daysRemaining = getDaysRemaining(project.deadline);

      let health = "Insufficient Data";

      if (total > 0) {
        if (
          overdue > 0 ||
          (daysRemaining !== null && daysRemaining < 0 && pending > 0)
        ) {
          health = "At Risk";
        } else if (
          daysRemaining !== null &&
          daysRemaining <= 7 &&
          pending > 0
        ) {
          health = "Needs Attention";
        } else {
          health = "On Track";
        }
      }

      return {
        id: project._id,
        name: project.name,
        status: project.status,
        totalTasks: total,
        completed,
        pending,
        overdue,
        completionRate: rate,
        deadline: project.deadline,
        daysRemaining,
        health,
      };
    });

    // ==================================
    // 9. SMART INSIGHTS
    // ==================================

    const insights = [];

    const allOverdue = tasks.filter((task) => isOverdue(task));

    if (allOverdue.length > 0) {
      insights.push({
        type: "warning",
        title: "Overdue Tasks Detected",
        description: `${allOverdue.length} open tasks have passed their due dates.`,
        metric: {
          label: "Overdue Tasks",
          value: allOverdue.length,
        },
        recommendation:
          "Review overdue tasks and update their progress or due dates.",
      });
    }

    if (unassignedTasks.length > 0) {
      insights.push({
        type: "warning",
        title: "Unassigned Work",
        description: `${unassignedTasks.length} open tasks currently have no assigned team member.`,
        metric: {
          label: "Unassigned Tasks",
          value: unassignedTasks.length,
        },
        recommendation: "Assign these tasks to suitable project team members.",
      });
    }

    projectHealth.forEach((project) => {
      if (project.health === "At Risk") {
        insights.push({
          type: "danger",
          title: "Project At Risk",
          projectId: project.id,
          projectName: project.name,
          description: `${project.name} has ${project.overdue} overdue tasks and ${project.pending} open tasks.`,
          metric: {
            label: "Overdue Tasks",
            value: project.overdue,
          },
          recommendation:
            "Review the project deadline and prioritize overdue work.",
        });
      } else if (project.health === "Needs Attention") {
        insights.push({
          type: "warning",
          title: "Upcoming Project Deadline",
          projectId: project.id,
          projectName: project.name,
          description: `${project.name} has ${project.pending} open tasks and its deadline is approaching.`,
          metric: {
            label: "Days Remaining",
            value: project.daysRemaining,
          },
          recommendation:
            "Review remaining tasks and plan the team's priorities.",
        });
      }
    });

    teamWorkload.forEach((member) => {
      if (member.workload === "Heavy") {
        insights.push({
          type: "warning",
          title: "Heavy Team Workload",
          description: `${member.name} has ${member.pending} open assigned tasks.`,
          metric: {
            label: "Open Tasks",
            value: member.pending,
          },
          recommendation:
            "Review task distribution and consider balancing the workload.",
        });
      }
    });

    if (tasks.length === 0) {
      insights.push({
        type: "info",
        title: "Not Enough Task Data",
        description: "No tasks are available for the selected filters.",
        metric: {
          label: "Available Tasks",
          value: 0,
        },
        recommendation:
          "Create tasks or select another project or team member.",
      });
    }

    // ==================================
    // 10. FINAL RESPONSE
    // ==================================

    return res.status(200).json({
      message: "Analytics generated successfully",

      filters: {
        range,
        projectId: projectId || null,
        memberId: memberId || null,
        from: rangeStart,
        to: now,
      },

      overview,

      taskStatus,

      productivity: {
        range,
        totalCompleted: completedInRange.length,
        data: productivity,
        historicalDataAvailable: completedInRange.length > 0,
      },

      teamWorkload: {
        members: teamWorkload,
        unassignedCount: unassignedTasks.length,
        unassignedTasks: unassignedTasks.map((task) => ({
          id: task._id,
          title: task.title,
          status: task.status,
          priority: task.priority,
          dueDate: task.dueDate,
        })),
      },

      projectHealth,

      insights,
    });
  } catch (error) {
    return handleError(res, error);
  }
};

module.exports = {
  getAnalyticsOverview,
};
