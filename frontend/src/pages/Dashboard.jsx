import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";

import { useAuth } from "../context/AuthContext";

import Sidebar from "../components/dashboard/Sidebar";
import Header from "../components/dashboard/Header";

function Dashboard() {
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [workspaceRole, setWorkspaceRole] = useState("Member");

  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch dashboard data
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        setError("");

        const config = {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        };

        const [projectRes, taskRes] = await Promise.all([
          axios.get("https://devflow-ai-6oe8.onrender.com/api/projects", config),
          axios.get("https://devflow-ai-6oe8.onrender.com/api/tasks", config),
        ]);

        const projectData = projectRes.data.projects || [];
        const taskData = taskRes.data.tasks || [];

        setProjects(projectData);
        setTasks(taskData);

        const isPrimaryOwner = projectData.some(
          (project) => project.userRole === "Primary Owner",
        );

        const isCoOwner = projectData.some(
          (project) => project.userRole === "Co-Owner",
        );

        if (isPrimaryOwner) {
          setWorkspaceRole("Owner");
        } else if (isCoOwner) {
          setWorkspaceRole("Co-Owner");
        } else {
          setWorkspaceRole("Member");
        }
      } catch (err) {
        console.error("Dashboard fetch error:", err);

        const message =
          err.response?.data?.message ||
          "Unable to load dashboard information.";

        setError(message);
      } finally {
        setLoading(false);
      }
    };

    if (token) {
      fetchDashboardData();
    }
  }, [token]);

  // Logout
  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  // Dashboard statistics
  const completedTasks = tasks.filter(
    (task) => task.status === "Completed",
  ).length;

  const pendingTasks = tasks.filter(
    (task) => task.status !== "Completed",
  ).length;

  const inProgressTasks = tasks.filter(
    (task) => task.status === "In Progress",
  ).length;

  const todoTasks = tasks.filter((task) => task.status === "Todo").length;

  const completionPercentage =
    tasks.length > 0 ? Math.round((completedTasks / tasks.length) * 100) : 0;

  // Upcoming deadlines
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const upcomingTasks = tasks
    .filter((task) => {
      if (!task.dueDate || task.status === "Completed") {
        return false;
      }

      const dueDate = new Date(task.dueDate);
      dueDate.setHours(0, 0, 0, 0);

      return dueDate >= today;
    })
    .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
    .slice(0, 4);

  // Recent tasks
  const recentTasks = [...tasks]
    .sort((a, b) => {
      const dateA = new Date(a.updatedAt || a.createdAt || 0);

      const dateB = new Date(b.updatedAt || b.createdAt || 0);

      return dateB - dateA;
    })
    .slice(0, 4);

  // Project progress
  const getProjectProgress = (project) => {
    const projectId = project._id || project.id;

    const projectTasks = tasks.filter((task) => {
      let taskProjectId = task.project;

      if (typeof task.project === "object") {
        taskProjectId = task.project?._id;
      }

      return String(taskProjectId) === String(projectId);
    });

    if (projectTasks.length === 0) {
      return 0;
    }

    const completed = projectTasks.filter(
      (task) => task.status === "Completed",
    ).length;

    return Math.round((completed / projectTasks.length) * 100);
  };

  // Status styles
  const getStatusStyle = (status) => {
    if (status === "Completed") {
      return "bg-green-50 text-green-700";
    }

    if (status === "In Progress") {
      return "bg-amber-50 text-amber-700";
    }

    if (status === "On Hold") {
      return "bg-red-50 text-red-700";
    }

    return "bg-[#F3EEE8] text-[#8B6548]";
  };

  // Format date
  const formatDate = (date) => {
    if (!date) {
      return "No date";
    }

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  // Format short date
  const formatShortDate = (date) => {
    if (!date) {
      return "";
    }

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
    });
  };

  // Dashboard statistics cards
  const stats = [
    {
      title: "Total Projects",
      value: projects.length,
      subtitle: "Your workspace projects",
      icon: "▣",
      color: "bg-[#F3E8DC] text-[#8B5E3C]",
      link: "/projects",
    },
    {
      title: "Total Tasks",
      value: tasks.length,
      subtitle: "All assigned tasks",
      icon: "☑",
      color: "bg-[#EEEAF4] text-[#77628F]",
      link: "/tasks",
    },
    {
      title: "Completed Tasks",
      value: completedTasks,
      subtitle: "Successfully completed",
      icon: "✓",
      color: "bg-[#E7F1E8] text-[#56805B]",
      link: "/tasks",
    },
    {
      title: "Pending Tasks",
      value: pendingTasks,
      subtitle: "Tasks remaining",
      icon: "◷",
      color: "bg-[#F8EDE3] text-[#B07845]",
      link: "/tasks",
    },
  ];

  return (
    <div className="min-h-screen bg-[#F7F4F0] lg:flex">
      {/* Sidebar */}
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onLogout={handleLogout}
      />

      <div className="min-w-0 flex-1 pb-5">
        <Header
          userName={user?.name}
          userRole={workspaceRole}
          onLogout={handleLogout}
          onMenuClick={() => setSidebarOpen(true)}
          guideKey="dashboard"
        />

        <main className="mx-auto max-w-7xl space-y-7 p-5 sm:p-8">
          {/* Welcome Hero */}
          <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#493326] via-[#65452F] to-[#8B5E3C] p-7 text-white shadow-xl shadow-[#69482F]/10 sm:p-10">
            <div className="pointer-events-none absolute -right-12 -top-24 h-72 w-72 rounded-full border-[35px] border-white/5" />

            <div className="pointer-events-none absolute bottom-[-100px] right-32 h-64 w-64 rounded-full bg-[#C49A74]/20 blur-3xl" />

            <div className="relative z-10 flex flex-col justify-between gap-8 md:flex-row md:items-center">
              <div className="max-w-xl">
                <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold text-[#F0D8C1]">
                  <span className="h-2 w-2 rounded-full bg-green-400" />
                  YOUR WORKSPACE IS READY
                </div>

                <h1 className="text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">
                  Welcome back,
                  <br />
                  {user?.name || "Developer"}!
                </h1>

                <p className="mt-4 max-w-md text-sm leading-7 text-[#E5D5C7]">
                  Great things happen when ideas meet execution. Let's make
                  progress on your projects today.
                </p>

                <div className="mt-7 flex flex-wrap gap-3">
                  <Link
                    to="/projects"
                    className="rounded-xl bg-white px-5 py-3 text-sm font-bold text-[#593D2B] transition hover:-translate-y-0.5 hover:bg-[#F5EDE5]"
                  >
                    Explore Projects ↗
                  </Link>

                  <Link
                    to="/ai-assistant"
                    className="rounded-xl border border-white/30 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/20"
                  >
                    ✦ AI Assistant
                  </Link>
                </div>
              </div>

              <div className="relative min-w-[190px] rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-md">
                <p className="text-xs font-medium text-[#E5D5C7]">
                  TASK COMPLETION
                </p>

                <div className="mt-3 flex items-end gap-2">
                  <span className="text-5xl font-extrabold">
                    {completionPercentage}%
                  </span>

                  <span className="mb-2 text-xs text-[#E5D5C7]">completed</span>
                </div>

                <div className="mt-5 h-2 overflow-hidden rounded-full bg-white/20">
                  <div
                    className="h-full rounded-full bg-[#E9C49E] transition-all duration-700"
                    style={{ width: `${completionPercentage}%` }}
                  />
                </div>

                <p className="mt-3 text-xs text-[#E5D5C7]">
                  {completedTasks} of {tasks.length} tasks completed
                </p>
              </div>
            </div>
          </section>

          {/* Error */}
          {error && (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              {error}
            </div>
          )}

          {/* Statistics */}
          <section>
            <div className="mb-5 flex items-end justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#A17A5C]">
                  WORKSPACE INSIGHTS
                </p>

                <h2 className="mt-2 text-2xl font-extrabold text-[#392B23]">
                  Your Overview
                </h2>

                <p className="mt-1 text-sm text-[#A0958B]">
                  A quick look at your workspace performance.
                </p>
              </div>

              <span className="hidden rounded-full border border-[#E8DED3] bg-white px-4 py-2 text-xs font-semibold text-[#8B6548] sm:block">
                Live Workspace Data
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {stats.map((stat) => (
                <Link
                  to={stat.link}
                  key={stat.title}
                  className="group rounded-[1.5rem] border border-[#EEE7DF] bg-[#FFFEFC] p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-[#D9C4B0] hover:shadow-lg hover:shadow-[#6B4B32]/5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-[#8B8177]">
                      {stat.title}
                    </span>

                    <div
                      className={`flex h-11 w-11 items-center justify-center rounded-2xl text-xl ${stat.color}`}
                    >
                      {stat.icon}
                    </div>
                  </div>

                  <div className="mt-5 flex items-end justify-between">
                    <div>
                      <p className="text-4xl font-extrabold tracking-tight text-[#392B23]">
                        {loading ? "—" : stat.value}
                      </p>

                      <p className="mt-2 text-xs text-[#A0958B]">
                        {stat.subtitle}
                      </p>
                    </div>

                    <span className="text-xl text-[#B58A68] transition group-hover:translate-x-1">
                      ↗
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </section>

          {/* Projects and Task Progress */}
          <section className="grid grid-cols-1 gap-6 xl:grid-cols-3">
            {/* Projects */}
            <div className="rounded-[1.75rem] border border-[#EFE7DF] bg-[#FFFEFC] p-6 shadow-sm xl:col-span-2">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#A17A5C]">
                    YOUR WORK
                  </p>

                  <h2 className="mt-2 text-xl font-bold text-[#49392F]">
                    Projects Overview
                  </h2>

                  <p className="mt-1 text-sm text-[#A0958B]">
                    Track your ongoing projects.
                  </p>
                </div>

                <Link
                  to="/projects"
                  className="rounded-xl bg-[#F4EBE2] px-4 py-3 text-xs font-bold text-[#8B5E3C] transition hover:bg-[#EBDCCD]"
                >
                  View All ↗
                </Link>
              </div>

              {loading ? (
                <div className="py-16 text-center text-sm text-[#A0958B]">
                  Loading projects...
                </div>
              ) : projects.length === 0 ? (
                <div className="py-12 text-center">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#F5EDE5] text-3xl text-[#966B4C]">
                    ▣
                  </div>

                  <h3 className="mt-5 font-bold text-[#59483C]">
                    No projects yet
                  </h3>

                  <p className="mt-2 text-sm text-[#A69A90]">
                    Start by creating your first project.
                  </p>

                  <Link
                    to="/projects"
                    className="mt-5 inline-block rounded-xl bg-[#8B5E3C] px-5 py-3 text-sm font-semibold text-white hover:bg-[#70482e]"
                  >
                    Explore Projects +
                  </Link>
                </div>
              ) : (
                <div className="mt-7 space-y-5">
                  {projects.slice(0, 4).map((project) => {
                    const progress = getProjectProgress(project);

                    return (
                      <Link
                        to={`/projects/${project._id}`}
                        key={project._id}
                        className="block rounded-2xl border border-[#F0EAE4] p-4 transition hover:border-[#D8C0AA] hover:bg-[#FCFAF7]"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="min-w-0">
                            <h3 className="truncate font-bold text-[#49392F]">
                              {project.name}
                            </h3>

                            <p className="mt-1 line-clamp-1 text-xs text-[#A0958B]">
                              {project.description ||
                                "No description available"}
                            </p>
                          </div>

                          <span
                            className={`rounded-full px-3 py-1.5 text-[10px] font-bold ${getStatusStyle(project.status)}`}
                          >
                            {project.status || "Planning"}
                          </span>
                        </div>

                        <div className="mt-5">
                          <div className="mb-2 flex justify-between text-xs">
                            <span className="font-semibold text-[#827469]">
                              Task Progress
                            </span>

                            <span className="font-bold text-[#8B5E3C]">
                              {progress}%
                            </span>
                          </div>

                          <div className="h-2 overflow-hidden rounded-full bg-[#F0EAE4]">
                            <div
                              className="h-full rounded-full bg-[#A47754] transition-all duration-700"
                              style={{ width: `${progress}%` }}
                            />
                          </div>
                        </div>

                        <div className="mt-4 flex items-center justify-between text-xs text-[#9D9186]">
                          <span>Priority: {project.priority || "Medium"}</span>

                          <span>
                            Deadline: {formatShortDate(project.deadline)}
                          </span>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Task Distribution */}
            <div className="rounded-[1.75rem] border border-[#EFE7DF] bg-[#FFFEFC] p-6 shadow-sm">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#A17A5C]">
                PRODUCTIVITY
              </p>

              <h2 className="mt-2 text-xl font-bold text-[#49392F]">
                Task Overview
              </h2>

              <p className="mt-1 text-sm text-[#A0958B]">
                Your current task distribution.
              </p>

              <div className="my-8 flex justify-center">
                <div
                  className="relative flex h-44 w-44 items-center justify-center rounded-full"
                  style={{
                    background:
                      tasks.length === 0
                        ? "#EEE7DF"
                        : `conic-gradient(
                          #779579 0% ${(completedTasks / tasks.length) * 100}%,
                          #C79A70 ${(completedTasks / tasks.length) * 100}% ${((completedTasks + inProgressTasks) / tasks.length) * 100}%,
                          #E8D9C9 ${((completedTasks + inProgressTasks) / tasks.length) * 100}% 100%
                        )`,
                  }}
                >
                  <div className="flex h-32 w-32 flex-col items-center justify-center rounded-full bg-[#FFFEFC]">
                    <span className="text-4xl font-extrabold text-[#49392F]">
                      {loading ? "—" : tasks.length}
                    </span>

                    <span className="mt-1 text-xs text-[#A0958B]">
                      Total Tasks
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                {[
                  {
                    label: "Completed",
                    count: completedTasks,
                    color: "bg-[#779579]",
                  },
                  {
                    label: "In Progress",
                    count: inProgressTasks,
                    color: "bg-[#C79A70]",
                  },
                  {
                    label: "To Do",
                    count: todoTasks,
                    color: "bg-[#E8D9C9]",
                  },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <span className={`h-3 w-3 rounded-full ${item.color}`} />

                      <span className="text-sm font-medium text-[#746255]">
                        {item.label}
                      </span>
                    </div>

                    <span className="font-bold text-[#49392F]">
                      {loading ? "—" : item.count}
                    </span>
                  </div>
                ))}
              </div>

              <Link
                to="/tasks"
                className="mt-7 block rounded-xl border border-[#E9DED3] py-3 text-center text-sm font-bold text-[#8B5E3C] transition hover:bg-[#F6EFE8]"
              >
                View All Tasks →
              </Link>
            </div>
          </section>

          {/* Deadlines and Recent Activity */}
          <section className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            {/* Upcoming Deadlines */}
            <div className="rounded-[1.75rem] border border-[#EFE7DF] bg-[#FFFEFC] p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#A17A5C]">
                    STAY ON TRACK
                  </p>

                  <h2 className="mt-2 text-xl font-bold text-[#49392F]">
                    Upcoming Deadlines
                  </h2>

                  <p className="mt-1 text-sm text-[#A0958B]">
                    Tasks that need your attention.
                  </p>
                </div>

                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F5EDE5] text-2xl text-[#966B4C]">
                  ◷
                </div>
              </div>

              {loading ? (
                <p className="py-12 text-center text-sm text-[#A0958B]">
                  Loading deadlines...
                </p>
              ) : upcomingTasks.length === 0 ? (
                <div className="py-12 text-center">
                  <p className="font-semibold text-[#746255]">
                    No upcoming deadlines
                  </p>

                  <p className="mt-2 text-xs text-[#A69A90]">
                    You're all clear for now!
                  </p>
                </div>
              ) : (
                <div className="mt-6 space-y-3">
                  {upcomingTasks.map((task) => (
                    <div
                      key={task._id}
                      className="flex items-center justify-between gap-3 rounded-2xl border border-[#F0EAE4] p-4"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F5EDE5] text-[#8B5E3C]">
                          ✓
                        </div>

                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold text-[#59483C]">
                            {task.title}
                          </p>

                          <p className="mt-1 text-xs text-[#A0958B]">
                            {task.project?.name || "Project Task"}
                          </p>
                        </div>
                      </div>

                      <div className="shrink-0 text-right">
                        <p className="text-xs font-bold text-[#8B5E3C]">
                          {formatShortDate(task.dueDate)}
                        </p>

                        <p className="mt-1 text-[10px] text-[#A0958B]">
                          Due date
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Recent Activity */}
            <div className="rounded-[1.75rem] border border-[#EFE7DF] bg-[#FFFEFC] p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#A17A5C]">
                    WORKSPACE UPDATES
                  </p>

                  <h2 className="mt-2 text-xl font-bold text-[#49392F]">
                    Recent Activity
                  </h2>

                  <p className="mt-1 text-sm text-[#A0958B]">
                    Your latest task updates.
                  </p>
                </div>

                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F5EDE5] text-2xl text-[#966B4C]">
                  ◴
                </div>
              </div>

              {loading ? (
                <p className="py-12 text-center text-sm text-[#A0958B]">
                  Loading updates...
                </p>
              ) : recentTasks.length === 0 ? (
                <div className="py-12 text-center">
                  <p className="font-semibold text-[#746255]">
                    No recent task updates
                  </p>

                  <p className="mt-2 text-xs text-[#A69A90]">
                    Your task updates will appear here.
                  </p>
                </div>
              ) : (
                <div className="mt-6 space-y-5">
                  {recentTasks.map((task, index) => (
                    <div key={task._id} className="flex gap-3">
                      <div className="flex flex-col items-center">
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F5EDE5] text-sm text-[#8B5E3C]">
                          {index === 0 ? "✦" : "✓"}
                        </div>

                        {index !== recentTasks.length - 1 && (
                          <div className="mt-2 h-5 w-px bg-[#E9DED3]" />
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold text-[#59483C]">
                          {task.title}
                        </p>

                        <p className="mt-1 text-xs text-[#A0958B]">
                          Last updated:{" "}
                          {formatDate(task.updatedAt || task.createdAt)}
                        </p>
                      </div>

                      <span
                        className={`h-fit rounded-full px-3 py-1.5 text-[10px] font-bold ${getStatusStyle(task.status)}`}
                      >
                        {task.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* Quick Actions */}
          <section className="rounded-[1.75rem] border border-[#EFE7DF] bg-[#FFFEFC] p-6 shadow-sm sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#A17A5C]">
                  WORK SMARTER
                </p>

                <h2 className="mt-2 text-xl font-bold text-[#49392F]">
                  Quick Actions
                </h2>

                <p className="mt-1 text-sm text-[#A0958B]">
                  Jump directly into your workspace.
                </p>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  icon: "+",
                  title: "Projects",
                  description: "Manage your projects",
                  link: "/projects",
                },
                {
                  icon: "☑",
                  title: "My Tasks",
                  description: "Organize your tasks",
                  link: "/tasks",
                },
                {
                  icon: "♧",
                  title: "Team",
                  description: "Manage your team",
                  link: "/team",
                },
                {
                  icon: "✦",
                  title: "AI Assistant",
                  description: "Get AI assistance",
                  link: "/ai-assistant",
                },
              ].map((item) => (
                <Link
                  key={item.title}
                  to={item.link}
                  className="group flex items-center gap-3 rounded-2xl border border-[#EFE7DF] p-4 transition hover:-translate-y-1 hover:border-[#C9AA8C] hover:bg-[#FAF7F3]"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F4EBE2] text-xl font-bold text-[#8B5E3C] transition group-hover:bg-[#8B5E3C] group-hover:text-white">
                    {item.icon}
                  </div>

                  <div>
                    <p className="text-sm font-bold text-[#59483C]">
                      {item.title}
                    </p>

                    <p className="mt-1 text-xs text-[#A0958B]">
                      {item.description}
                    </p>
                  </div>

                  <span className="ml-auto text-[#B58A68] transition group-hover:translate-x-1">
                    →
                  </span>
                </Link>
              ))}
            </div>
          </section>

          {/* Footer */}
          <footer className="border-t border-[#EAE1D8] py-6 text-center text-xs font-medium text-[#A69A90]">
            DevFlow AI — Think smarter. Work better. Build together.
          </footer>
        </main>
      </div>
    </div>
  );
}

export default Dashboard;
