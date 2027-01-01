import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

import { useAuth } from "../context/AuthContext";
import Sidebar from "../components/dashboard/Sidebar";
import Header from "../components/dashboard/Header";

const API_URL = "https://devflow-ai-6oe8.onrender.com/api";

// DATE HELPERS

function getDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getSafeDateKey(value) {
  if (!value) {
    return "";
  }

  if (typeof value === "string") {
    const match = value.match(/^(\d{4}-\d{2}-\d{2})/);

    if (match) {
      return match[1];
    }
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return getDateKey(date);
}

function formatDate(dateKey) {
  if (!dateKey) {
    return "Not set";
  }

  const [year, month, day] = dateKey.split("-").map(Number);

  return new Date(year, month - 1, day).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

// STATUS HELPERS

function getStatus(status) {
  return String(status || "")
    .trim()
    .toLowerCase();
}

function getStatusLabel(status) {
  const value = getStatus(status);

  if (value === "completed") return "Completed";
  if (value === "in progress") return "In Progress";
  if (value === "planning") return "Planning";
  if (value === "on hold") return "On Hold";
  if (value === "todo") return "To Do";

  return status || "Not set";
}

function getStatusStyle(status) {
  const value = getStatus(status);

  if (value === "completed") {
    return "bg-[#E8F3E9] text-[#47784D] border-[#D4E8D6]";
  }

  if (value === "in progress") {
    return "bg-[#FDF0DF] text-[#A66A25] border-[#F2DFC4]";
  }

  if (value === "on hold") {
    return "bg-[#F1EAF5] text-[#79548D] border-[#E4D8EC]";
  }

  return "bg-[#F3EEE9] text-[#806B5A] border-[#E9DED4]";
}

function getEventStyle(event) {
  if (getStatus(event.status) === "completed") {
    return "bg-[#E8F3E9] text-[#47784D] border-l-2 border-[#6C9A70]";
  }

  if (event.type === "Project") {
    return "bg-[#F4E9DF] text-[#8B5E3C] border-l-2 border-[#B58A68]";
  }

  return "bg-[#EEEAE5] text-[#6D5847] border-l-2 border-[#8D7967]";
}

// PROJECT AND TASK HELPERS

function getTaskProjectId(task) {
  if (task.project && typeof task.project === "object") {
    return task.project._id || task.project.id || "";
  }

  return task.project || "";
}

function getTaskProjectName(task, projects) {
  if (task.project && typeof task.project === "object") {
    return task.project.name || "Project not found";
  }

  const projectId = String(getTaskProjectId(task));

  const project = projects.find((item) => String(item._id) === projectId);

  return project?.name || "Project not found";
}

function getProjectStartDate(project) {
  return getSafeDateKey(project.startDate) || getSafeDateKey(project.createdAt);
}

function getProjectDeadline(project) {
  return getSafeDateKey(project.deadline);
}

function Calendar() {
  const navigate = useNavigate();
  const { user, token, logout } = useAuth();

  // STATES

  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);

  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(getDateKey(new Date()));

  const [selectedProject, setSelectedProject] = useState("All");
  const [filter, setFilter] = useState("All");
  const [viewMode, setViewMode] = useState("month");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // CURRENT DATE INFORMATION

  const today = getDateKey(new Date());

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const monthKey = `${year}-${String(month + 1).padStart(2, "0")}`;

  const monthLabel = currentDate.toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });

  // LOGOUT

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  // LOAD PROJECTS AND TASKS

  const fetchCalendarData = async () => {
    if (!token) {
      return;
    }

    try {
      setLoading(true);
      setError("");

      const [projectResponse, taskResponse] = await Promise.all([
        axios.get(`${API_URL}/projects`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }),

        axios.get(`${API_URL}/tasks`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }),
      ]);

      const projectList = projectResponse.data.projects;
      const taskList = taskResponse.data.tasks;

      if (Array.isArray(projectList)) {
        setProjects(projectList);
      } else {
        setProjects([]);
      }

      if (Array.isArray(taskList)) {
        setTasks(taskList);
      } else {
        setTasks([]);
      }
    } catch (error) {
      if (error.response?.status === 401) {
        logout();
        navigate("/login");
        return;
      }

      const message =
        error.response?.data?.message ||
        "Unable to load calendar data. Please try again.";

      setError(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCalendarData();
  }, [token]);

  // MONTHLY PROJECTS

  // Project is active between its start date and deadline.

  const monthlyProjects = projects.filter((project) => {
    const startDate = getProjectStartDate(project);
    const deadline = getProjectDeadline(project);

    if (!startDate || !deadline) {
      return false;
    }

    const isOverlapping =
      startDate.slice(0, 7) <= monthKey && deadline.slice(0, 7) >= monthKey;

    const matchesProject =
      selectedProject === "All" ||
      String(project._id) === String(selectedProject);

    return isOverlapping && matchesProject;
  });

  // CREATE PROJECT EVENTS

  const projectEvents = projects.flatMap((project) => {
    const startDate = getProjectStartDate(project);
    const deadline = getProjectDeadline(project);

    const events = [];

    if (startDate) {
      events.push({
        id: `${project._id}-start`,
        title: project.name || "Untitled Project",
        type: "Project",
        label: "PROJECT START",
        date: startDate,
        status: project.status,
        priority: project.priority,
        projectId: project._id,
        projectName: project.name,
      });
    }

    if (deadline) {
      events.push({
        id: `${project._id}-deadline`,
        title: project.name || "Untitled Project",
        type: "Project",
        label: "PROJECT DEADLINE",
        date: deadline,
        status: project.status,
        priority: project.priority,
        projectId: project._id,
        projectName: project.name,
      });
    }

    return events;
  });

  // CREATE TASK EVENTS

  const taskEvents = tasks
    .filter((task) => getSafeDateKey(task.dueDate))
    .map((task) => ({
      id: task._id,
      title: task.title || "Untitled Task",
      type: "Task",
      label: "TASK DUE DATE",
      date: getSafeDateKey(task.dueDate),
      status: task.status,
      priority: task.priority,
      projectId: getTaskProjectId(task),
      projectName: getTaskProjectName(task, projects),
    }));

  // COMBINE PROJECT AND TASK EVENTS

  const events = [...projectEvents, ...taskEvents];

  // FILTER EVENTS

  const filteredEvents = events.filter((event) => {
    const completed = getStatus(event.status) === "completed";

    if (
      selectedProject !== "All" &&
      String(event.projectId) !== String(selectedProject)
    ) {
      return false;
    }

    if (filter === "Projects" && event.type !== "Project") {
      return false;
    }

    if (filter === "Tasks" && event.type !== "Task") {
      return false;
    }

    if (filter === "Upcoming") {
      if (event.date < today || completed) {
        return false;
      }
    }

    if (filter === "Overdue") {
      if (event.date >= today || completed) {
        return false;
      }
    }

    if (filter === "Completed" && !completed) {
      return false;
    }

    return true;
  });

  // MONTH EVENTS

  const monthEvents = filteredEvents
    .filter((event) => event.date.startsWith(monthKey))
    .sort((a, b) => a.date.localeCompare(b.date));

  // MONTH TASKS

  const monthTasks = tasks.filter((task) => {
    const taskDate = getSafeDateKey(task.dueDate);

    if (!taskDate.startsWith(monthKey)) {
      return false;
    }

    if (selectedProject === "All") {
      return true;
    }

    return String(getTaskProjectId(task)) === String(selectedProject);
  });

  // MONTH TASK STATISTICS

  const completedMonthTasks = monthTasks.filter(
    (task) => getStatus(task.status) === "completed",
  ).length;

  const pendingMonthTasks = monthTasks.length - completedMonthTasks;

  // PROJECT TASK GROUPS

  const monthlyProjectGroups = monthlyProjects.map((project) => {
    const projectTasks = monthTasks
      .filter((task) => String(getTaskProjectId(task)) === String(project._id))
      .sort((a, b) =>
        getSafeDateKey(a.dueDate).localeCompare(getSafeDateKey(b.dueDate)),
      );

    const allProjectTasks = tasks.filter(
      (task) => String(getTaskProjectId(task)) === String(project._id),
    );

    const completed = allProjectTasks.filter(
      (task) => getStatus(task.status) === "completed",
    ).length;

    let progress = 0;

    if (allProjectTasks.length > 0) {
      progress = Math.round((completed / allProjectTasks.length) * 100);
    }

    const completedThisMonth = projectTasks.filter(
      (task) => getStatus(task.status) === "completed",
    ).length;

    return {
      project,
      tasks: projectTasks,
      total: projectTasks.length,
      completed,
      pending: projectTasks.length - completedThisMonth,
      progress,
      allProjectTasks: allProjectTasks.length,
    };
  });

  // SELECTED DATE EVENTS

  const selectedEvents = filteredEvents
    .filter((event) => event.date === selectedDate)
    .sort((a, b) => a.title.localeCompare(b.title));

  let scheduleEvents = monthEvents;

  if (viewMode === "day") {
    scheduleEvents = selectedEvents;
  }

  // SELECTED DATE TASKS BY PROJECT

  const selectedDateTaskGroups = projects
    .filter((project) => {
      if (selectedProject === "All") {
        return true;
      }

      return String(project._id) === String(selectedProject);
    })
    .map((project) => {
      const projectTasks = tasks.filter(
        (task) =>
          String(getTaskProjectId(task)) === String(project._id) &&
          getSafeDateKey(task.dueDate) === selectedDate,
      );

      return {
        project,
        tasks: projectTasks,
      };
    })
    .filter((group) => group.tasks.length > 0);

  // CALENDAR DAYS

  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);

  const startingDay = (firstDay.getDay() + 6) % 7;
  const totalDays = lastDay.getDate();

  const calendarDays = Array.from({ length: 42 }, (_, index) => {
    const dayNumber = index - startingDay + 1;

    if (dayNumber < 1 || dayNumber > totalDays) {
      return null;
    }

    return new Date(year, month, dayNumber);
  });

  // WEEKLY WORKLOAD

  const weeklyWorkload = Array.from({ length: 5 }, (_, index) => {
    const startDay = index * 7 + 1;
    const endDay = Math.min(startDay + 6, totalDays);

    const count = monthTasks.filter((task) => {
      const dateKey = getSafeDateKey(task.dueDate);

      if (!dateKey) {
        return false;
      }

      const day = Number(dateKey.split("-")[2]);

      return day >= startDay && day <= endDay;
    }).length;

    return {
      label: `Week ${index + 1}`,
      range: `${startDay} - ${endDay}`,
      count,
    };
  });

  const maxWeeklyTasks = Math.max(
    ...weeklyWorkload.map((week) => week.count),
    1,
  );

  // MONTH NAVIGATION

  const previousMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
    setViewMode("month");
  };

  const nextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
    setViewMode("month");
  };

  const goToToday = () => {
    const now = new Date();

    setCurrentDate(now);
    setSelectedDate(getDateKey(now));
    setViewMode("day");
  };

  const handleMonthChange = (value) => {
    if (!value) {
      return;
    }

    const [newYear, newMonth] = value.split("-").map(Number);

    setCurrentDate(new Date(newYear, newMonth - 1, 1));
    setViewMode("month");
  };

  const selectCalendarDate = (dateKey) => {
    setSelectedDate(dateKey);
    setViewMode("day");
  };

  // GET EVENTS FOR A DATE

  const getEventsForDate = (dateKey) => {
    return filteredEvents.filter((event) => event.date === dateKey);
  };

  // OPEN EVENT

  const handleEventClick = (event) => {
    if (event.type === "Project" && event.projectId) {
      navigate(`/projects/${event.projectId}`);
      return;
    }

    navigate("/tasks");
  };

  const filterOptions = [
    "All",
    "Projects",
    "Tasks",
    "Upcoming",
    "Overdue",
    "Completed",
  ];

  return (
    <div className="flex min-h-screen bg-[#FAF9F6]">
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onLogout={handleLogout}
      />

      <div className="min-w-0 flex-1">
        <Header
          userName={user?.name}
          onLogout={handleLogout}
          onMenuClick={() => setSidebarOpen(true)}
          title="Calendar"
          guideKey="calendar"
        />

        <main className="p-4 sm:p-6 lg:p-8">
          <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-[#A87956]">
                Workspace Management
              </p>

              <h1 className="text-2xl font-bold tracking-tight text-[#392B23] sm:text-3xl">
                Project Timeline Calendar
              </h1>

              <p className="mt-2 text-sm text-[#998D83]">
                Plan projects across months and track their tasks and deadlines.
              </p>
            </div>

            <button
              type="button"
              onClick={goToToday}
              className="cursor-pointer rounded-2xl border border-[#EEE5DC] bg-white px-5 py-3 text-sm font-semibold text-[#8B5E3C] shadow-sm transition hover:bg-[#F8F1EB]"
            >
              Go to Today
            </button>
          </div>

          {loading && (
            <div className="rounded-3xl border border-[#EEE7E0] bg-white p-12 text-center shadow-sm">
              <div className="mx-auto mb-4 h-9 w-9 animate-spin rounded-full border-4 border-[#EADCCF] border-t-[#8B5E3C]" />
              <p className="font-semibold text-[#8B5E3C]">
                Loading your calendar...
              </p>
            </div>
          )}

          {!loading && error && (
            <div className="rounded-3xl border border-red-200 bg-red-50 p-6">
              <h2 className="font-bold text-red-800">
                Calendar could not load
              </h2>
              <p className="mt-2 text-sm text-red-700">{error}</p>
              <button
                onClick={fetchCalendarData}
                className="mt-4 cursor-pointer rounded-xl bg-[#8B5E3C] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#5C3B28]"
              >
                Retry Loading
              </button>
            </div>
          )}

          {!loading && !error && (
            <>
              {/* Project filter */}
              <section className="mb-6 rounded-3xl border border-[#EEE7E0] bg-white p-5 shadow-sm">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h2 className="font-bold text-[#392B23]">
                      Project Calendar Filter
                    </h2>
                    <p className="mt-1 text-sm text-[#A3978D]">
                      Select a project or view all your projects.
                    </p>
                  </div>

                  <select
                    value={selectedProject}
                    onChange={(e) => setSelectedProject(e.target.value)}
                    className="w-full cursor-pointer rounded-xl border border-[#EDE3DA] bg-[#FAF7F3] px-4 py-3 text-sm font-semibold text-[#5C3B28] outline-none focus:border-[#B58A68] sm:max-w-xs"
                  >
                    <option value="All">All Projects</option>
                    {projects.map((project) => (
                      <option key={project._id} value={project._id}>
                        {project.name}
                      </option>
                    ))}
                  </select>
                </div>
              </section>

              {/* Month and year selector */}
              <section className="mb-6 rounded-3xl border border-[#EEE7E0] bg-white p-5 shadow-sm">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.15em] text-[#A87956]">
                      Timeline Navigation
                    </p>
                    <h2 className="mt-1 text-xl font-bold text-[#392B23]">
                      {monthLabel}
                    </h2>
                    <p className="mt-1 text-sm text-[#A3978D]">
                      Jump directly to any month and year.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      onClick={previousMonth}
                      aria-label="Previous month"
                      className="h-11 w-11 cursor-pointer rounded-xl border border-[#EDE3DA] text-xl text-[#8B5E3C] hover:bg-[#F8F1EB]"
                    >
                      ←
                    </button>

                    <input
                      type="month"
                      value={monthKey}
                      onChange={(e) => handleMonthChange(e.target.value)}
                      className="min-h-11 cursor-pointer rounded-xl border border-[#EDE3DA] bg-[#FAF7F3] px-3 text-sm font-semibold text-[#5C3B28] outline-none focus:border-[#B58A68]"
                    />

                    <button
                      onClick={nextMonth}
                      aria-label="Next month"
                      className="h-11 w-11 cursor-pointer rounded-xl border border-[#EDE3DA] text-xl text-[#8B5E3C] hover:bg-[#F8F1EB]"
                    >
                      →
                    </button>
                  </div>
                </div>
              </section>

              {/* Monthly statistics */}
              <section className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {[
                  {
                    label: "Active Projects",
                    value: monthlyProjects.length,
                    note: "Projects spanning this month",
                    color: "text-[#8B5E3C]",
                  },
                  {
                    label: "Monthly Events",
                    value: monthEvents.length,
                    note: "Starts, deadlines and tasks",
                    color: "text-[#392B23]",
                  },
                  {
                    label: "Tasks Due",
                    value: monthTasks.length,
                    note: "Tasks scheduled this month",
                    color: "text-[#392B23]",
                  },
                  {
                    label: "Completed Tasks",
                    value: completedMonthTasks,
                    note: `${pendingMonthTasks} tasks remaining`,
                    color: "text-[#47784D]",
                  },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="rounded-3xl border border-[#EEE7E0] bg-white p-5 shadow-sm"
                  >
                    <p className="text-sm font-medium text-[#94867B]">
                      {item.label}
                    </p>
                    <p className={`mt-4 text-3xl font-bold ${item.color}`}>
                      {item.value}
                    </p>
                    <p className="mt-1 text-xs text-[#A3978D]">{item.note}</p>
                  </div>
                ))}
              </section>

              {/* Monthly workload */}
              <section className="mb-7 rounded-3xl border border-[#EEE7E0] bg-white p-5 shadow-sm sm:p-6">
                <div className="mb-5">
                  <p className="text-xs font-bold uppercase tracking-[0.15em] text-[#A87956]">
                    Workload Analytics
                  </p>
                  <h2 className="mt-2 text-xl font-bold text-[#392B23]">
                    Monthly Task Distribution
                  </h2>
                  <p className="mt-1 text-sm text-[#A3978D]">
                    Tasks due in each week of {monthLabel}.
                  </p>
                </div>

                <div className="space-y-5">
                  {weeklyWorkload.map((week) => (
                    <div key={week.label}>
                      <div className="mb-2 flex items-center justify-between">
                        <div>
                          <p className="text-sm font-semibold text-[#49392F]">
                            {week.label}
                          </p>
                          <p className="text-xs text-[#A3978D]">
                            Days {week.range}
                          </p>
                        </div>
                        <p className="text-sm font-bold text-[#8B5E3C]">
                          {week.count} Tasks
                        </p>
                      </div>

                      <div className="h-3 overflow-hidden rounded-full bg-[#F1EAE3]">
                        <div
                          className="h-full rounded-full bg-[#B58A68] transition-all duration-500"
                          style={{
                            width: `${(week.count / maxWeeklyTasks) * 100}%`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* Calendar */}
              <section className="rounded-3xl border border-[#EEE7E0] bg-white p-4 shadow-sm sm:p-6">
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-bold text-[#392B23] sm:text-2xl">
                      {monthLabel}
                    </h2>
                    <p className="mt-1 text-xs text-[#A3978D]">
                      Select a date to see its scheduled work.
                    </p>
                  </div>

                  <button
                    onClick={() => setViewMode("month")}
                    className={`cursor-pointer rounded-xl px-4 py-2.5 text-sm font-semibold ${
                      viewMode === "month"
                        ? "bg-[#8B5E3C] text-white"
                        : "border border-[#EDE3DA] text-[#8B5E3C]"
                    }`}
                  >
                    Month View
                  </button>
                </div>

                <div className="mb-5 flex flex-wrap gap-4 text-xs font-medium text-[#796657]">
                  <span>🟤 Project Start / Deadline</span>
                  <span>⚫ Task Due Date</span>
                  <span>🟢 Completed</span>
                </div>

                <div className="grid grid-cols-7 border-b border-[#F0EAE4] pb-3">
                  {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(
                    (day) => (
                      <div
                        key={day}
                        className="text-center text-xs font-bold text-[#A3978D] sm:text-sm"
                      >
                        {day}
                      </div>
                    ),
                  )}
                </div>

                <div className="grid grid-cols-7">
                  {calendarDays.map((date, index) => {
                    if (!date) {
                      return (
                        <div
                          key={`empty-${index}`}
                          className="min-h-24 border-b border-[#F4EFEA] sm:min-h-32"
                        />
                      );
                    }

                    const dateKey = getDateKey(date);
                    const dayEvents = getEventsForDate(dateKey);
                    const isToday = dateKey === today;
                    const isSelected = dateKey === selectedDate;

                    return (
                      <button
                        key={dateKey}
                        onClick={() => selectCalendarDate(dateKey)}
                        className={`min-h-24 min-w-0 cursor-pointer border-b border-[#F4EFEA] p-1 text-left transition hover:bg-[#FAF5F0] sm:min-h-32 sm:p-2 ${
                          isSelected ? "bg-[#F8F1EB]" : ""
                        }`}
                      >
                        <div className="flex justify-center sm:justify-start">
                          <span
                            className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold sm:h-8 sm:w-8 sm:text-sm ${
                              isToday
                                ? "bg-[#8B5E3C] text-white"
                                : isSelected
                                  ? "bg-[#EADCCF] text-[#5C3B28]"
                                  : "text-[#49392F]"
                            }`}
                          >
                            {date.getDate()}
                          </span>
                        </div>

                        <div className="mt-2 space-y-1">
                          {dayEvents.slice(0, 2).map((event) => (
                            <div
                              key={`${event.type}-${event.id}`}
                              title={`${event.label}: ${event.title}`}
                              className={`truncate rounded-md px-1 py-1 text-[9px] font-semibold sm:text-[10px] ${getEventStyle(event)}`}
                            >
                              <span className="sm:hidden">
                                {event.type === "Project" ? "P" : "T"}
                              </span>
                              <span className="hidden sm:inline">
                                {event.type === "Task"
                                  ? `${event.title} · ${event.projectName}`
                                  : `${event.label}: ${event.title}`}
                              </span>
                            </div>
                          ))}

                          {dayEvents.length > 2 && (
                            <p className="px-1 text-[9px] font-semibold text-[#8B5E3C]">
                              +{dayEvents.length - 2} more
                            </p>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#FAF7F3] px-4 py-3">
                  <p className="text-xs font-medium text-[#796657]">
                    Events in {monthLabel}
                  </p>
                  <p className="text-sm font-bold text-[#8B5E3C]">
                    {monthEvents.length} Events
                  </p>
                </div>
              </section>

              {/* Project timelines */}
              <section className="mt-7">
                <div className="mb-5">
                  <p className="text-xs font-bold uppercase tracking-[0.15em] text-[#A87956]">
                    Project Roadmap
                  </p>
                  <h2 className="mt-2 text-xl font-bold text-[#392B23]">
                    Projects Active in {monthLabel}
                  </h2>
                  <p className="mt-1 text-sm text-[#A3978D]">
                    Projects appear here for every month between their start
                    date and deadline.
                  </p>
                </div>

                {monthlyProjectGroups.length === 0 ? (
                  <div className="rounded-3xl border border-[#EEE7E0] bg-white p-10 text-center shadow-sm">
                    <h3 className="font-bold text-[#49392F]">
                      No active project timelines this month
                    </h3>
                    <p className="mt-2 text-sm text-[#A3978D]">
                      Try another month or change the project filter.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-5">
                    {monthlyProjectGroups.map((group) => {
                      const startDate = getProjectStartDate(group.project);
                      const deadline = getProjectDeadline(group.project);

                      return (
                        <article
                          key={group.project._id}
                          className="overflow-hidden rounded-3xl border border-[#EEE7E0] bg-white shadow-sm"
                        >
                          <div className="border-b border-[#F0EAE4] bg-[#FAF7F3] p-5 sm:p-6">
                            <div className="flex flex-wrap items-start justify-between gap-4">
                              <div className="min-w-0">
                                <span className="rounded-lg bg-[#F0E1D4] px-3 py-1.5 text-[10px] font-bold tracking-wide text-[#8B5E3C]">
                                  ACTIVE PROJECT
                                </span>

                                <h3 className="mt-3 break-words text-lg font-bold text-[#392B23]">
                                  {group.project.name}
                                </h3>

                                <p className="mt-2 text-xs text-[#796657]">
                                  Start: {formatDate(startDate)}
                                  {" · "}
                                  Deadline: {formatDate(deadline)}
                                </p>
                              </div>

                              <button
                                onClick={() =>
                                  navigate(`/projects/${group.project._id}`)
                                }
                                className="cursor-pointer rounded-xl bg-[#8B5E3C] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#5C3B28]"
                              >
                                Open Project →
                              </button>
                            </div>

                            <div className="mt-5">
                              <div className="mb-2 flex items-center justify-between">
                                <span className="text-xs font-semibold text-[#796657]">
                                  Overall Project Task Progress
                                </span>
                                <span className="text-sm font-bold text-[#8B5E3C]">
                                  {group.progress}%
                                </span>
                              </div>

                              <div className="h-3 overflow-hidden rounded-full bg-[#EDE4DB]">
                                <div
                                  className="h-full rounded-full bg-[#8B5E3C] transition-all duration-500"
                                  style={{ width: `${group.progress}%` }}
                                />
                              </div>
                            </div>

                            <div className="mt-5 grid grid-cols-3 gap-3">
                              <div className="rounded-xl border border-[#EEE5DC] bg-white p-3">
                                <p className="text-xs text-[#A3978D]">
                                  This Month
                                </p>
                                <p className="mt-1 text-xl font-bold text-[#392B23]">
                                  {group.total}
                                </p>
                              </div>

                              <div className="rounded-xl border border-[#EEE5DC] bg-white p-3">
                                <p className="text-xs text-[#A3978D]">
                                  Completed
                                </p>
                                <p className="mt-1 text-xl font-bold text-[#47784D]">
                                  {group.completed}
                                </p>
                              </div>

                              <div className="rounded-xl border border-[#EEE5DC] bg-white p-3">
                                <p className="text-xs text-[#A3978D]">
                                  Remaining
                                </p>
                                <p className="mt-1 text-xl font-bold text-[#A66A25]">
                                  {group.pending}
                                </p>
                              </div>
                            </div>

                            <p className="mt-3 text-xs text-[#A3978D]">
                              Progress is calculated from all{" "}
                              {group.allProjectTasks} task(s) in this project.
                            </p>
                          </div>

                          <div className="p-5 sm:p-6">
                            <div className="mb-4 flex items-center justify-between gap-3">
                              <h4 className="font-bold text-[#392B23]">
                                Tasks Due in {monthLabel}
                              </h4>
                              <span className="rounded-lg bg-[#F8F1EB] px-3 py-1.5 text-xs font-semibold text-[#8B5E3C]">
                                {group.total} Tasks
                              </span>
                            </div>

                            {group.tasks.length === 0 ? (
                              <div className="rounded-2xl bg-[#FAF7F3] p-6 text-center">
                                <p className="font-semibold text-[#49392F]">
                                  No tasks due in this month
                                </p>
                                <p className="mt-1 text-xs text-[#A3978D]">
                                  This project is active, but no task due dates
                                  fall in this month.
                                </p>
                              </div>
                            ) : (
                              <div className="space-y-3">
                                {group.tasks.map((task) => (
                                  <div
                                    key={task._id}
                                    className="flex flex-col justify-between gap-3 rounded-2xl border border-[#F0EAE4] p-4 sm:flex-row sm:items-center"
                                  >
                                    <div className="min-w-0">
                                      <h5 className="break-words font-semibold text-[#49392F]">
                                        {task.title}
                                      </h5>
                                      <p className="mt-1 text-xs font-medium text-[#8B5E3C]">
                                        Project: {group.project.name}
                                      </p>
                                      <div className="mt-2 flex flex-wrap items-center gap-2">
                                        <span
                                          className={`rounded-full border px-3 py-1 text-[11px] font-semibold ${getStatusStyle(task.status)}`}
                                        >
                                          {getStatusLabel(task.status)}
                                        </span>
                                        <span className="rounded-full bg-[#F5F0EB] px-3 py-1 text-[11px] font-semibold text-[#806B5A]">
                                          {task.priority || "No Priority"}
                                        </span>
                                      </div>
                                      <p className="mt-2 text-xs text-[#A3978D]">
                                        Due:{" "}
                                        {formatDate(
                                          getSafeDateKey(task.dueDate),
                                        )}
                                      </p>
                                    </div>

                                    <button
                                      onClick={() => navigate("/tasks")}
                                      className="w-full shrink-0 cursor-pointer rounded-xl border border-[#EDE3DA] px-4 py-2.5 text-xs font-semibold text-[#8B5E3C] transition hover:bg-[#F8F1EB] sm:w-auto"
                                    >
                                      Manage Task →
                                    </button>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </section>

              {/* Event filters and schedule */}
              <section className="mt-8">
                <div className="mb-4">
                  <h2 className="text-xl font-bold text-[#392B23]">
                    Explore Events
                  </h2>
                  <p className="mt-1 text-sm text-[#A3978D]">
                    Filter project starts, deadlines and task due dates.
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  {filterOptions.map((option) => (
                    <button
                      key={option}
                      onClick={() => setFilter(option)}
                      className={`cursor-pointer rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                        filter === option
                          ? "bg-[#8B5E3C] text-white shadow-sm"
                          : "border border-[#EDE3DA] bg-white text-[#796657] hover:bg-[#F8F1EB]"
                      }`}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              </section>

              <section className="mt-7 rounded-3xl border border-[#EEE7E0] bg-white p-5 shadow-sm sm:p-6">
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.15em] text-[#A87956]">
                      {viewMode === "month"
                        ? "Monthly Schedule"
                        : "Daily Schedule"}
                    </p>
                    <h2 className="mt-2 text-xl font-bold text-[#392B23]">
                      {viewMode === "month"
                        ? monthLabel
                        : formatDate(selectedDate)}
                    </h2>
                    <p className="mt-1 text-sm text-[#A3978D]">
                      {scheduleEvents.length} matching event(s)
                    </p>
                  </div>

                  {viewMode === "day" && (
                    <button
                      onClick={() => setViewMode("month")}
                      className="cursor-pointer rounded-xl border border-[#EDE3DA] px-3 py-2 text-xs font-semibold text-[#8B5E3C] hover:bg-[#F8F1EB]"
                    >
                      View Month
                    </button>
                  )}
                </div>

                {scheduleEvents.length === 0 ? (
                  <div className="rounded-2xl bg-[#FAF7F3] px-4 py-10 text-center">
                    <h3 className="font-bold text-[#49392F]">
                      No matching events
                    </h3>
                    <p className="mt-2 text-sm text-[#A3978D]">
                      Try another date, month or filter.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {scheduleEvents.map((event) => (
                      <article
                        key={`${event.type}-${event.id}`}
                        className="rounded-2xl border border-[#F0EAE4] p-4 transition hover:border-[#D9C5B3] hover:shadow-sm"
                      >
                        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                          <div className="min-w-0">
                            {viewMode === "month" && (
                              <p className="mb-2 text-xs font-bold text-[#A87956]">
                                {formatDate(event.date)}
                              </p>
                            )}

                            <div className="mb-2 flex flex-wrap items-center gap-2">
                              <span
                                className={`rounded-lg px-3 py-1.5 text-[10px] font-bold ${getEventStyle(event)}`}
                              >
                                {event.label}
                              </span>
                              <span
                                className={`rounded-full border px-3 py-1 text-xs font-semibold ${getStatusStyle(event.status)}`}
                              >
                                {getStatusLabel(event.status)}
                              </span>
                            </div>

                            <h3 className="break-words text-lg font-bold text-[#392B23]">
                              {event.title}
                            </h3>
                            <p className="mt-1 text-sm text-[#998D83]">
                              {event.type === "Task"
                                ? `Project: ${event.projectName}`
                                : event.label}
                            </p>
                            <p className="mt-2 text-xs text-[#796657]">
                              Priority: {event.priority || "Not set"}
                              {" · "}
                              {formatDate(event.date)}
                            </p>
                          </div>

                          <button
                            onClick={() => handleEventClick(event)}
                            className="w-full shrink-0 cursor-pointer rounded-xl bg-[#8B5E3C] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#5C3B28] sm:w-auto"
                          >
                            {event.type === "Project"
                              ? "View Project →"
                              : "View Tasks →"}
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </section>

              {/* Selected date tasks by project */}
              {viewMode === "day" && (
                <section className="mt-7 rounded-3xl border border-[#EEE7E0] bg-white p-5 shadow-sm sm:p-6">
                  <div className="mb-5">
                    <p className="text-xs font-bold uppercase tracking-[0.15em] text-[#A87956]">
                      Selected Date Overview
                    </p>
                    <h2 className="mt-2 text-xl font-bold text-[#392B23]">
                      Tasks by Project
                    </h2>
                    <p className="mt-1 text-sm text-[#A3978D]">
                      Tasks due on {formatDate(selectedDate)}.
                    </p>
                  </div>

                  {selectedDateTaskGroups.length === 0 ? (
                    <div className="rounded-2xl bg-[#FAF7F3] p-8 text-center">
                      <p className="font-semibold text-[#49392F]">
                        No project tasks due on this date
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {selectedDateTaskGroups.map((group) => (
                        <div
                          key={group.project._id}
                          className="rounded-2xl border border-[#F0EAE4] p-4"
                        >
                          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                            <div>
                              <h3 className="font-bold text-[#392B23]">
                                {group.project.name}
                              </h3>
                              <p className="mt-1 text-xs text-[#A3978D]">
                                {group.tasks.length} task(s)
                              </p>
                            </div>
                            <button
                              onClick={() =>
                                navigate(`/projects/${group.project._id}`)
                              }
                              className="cursor-pointer rounded-xl border border-[#EDE3DA] px-3 py-2 text-xs font-semibold text-[#8B5E3C] hover:bg-[#F8F1EB]"
                            >
                              Open Project →
                            </button>
                          </div>

                          <div className="space-y-2">
                            {group.tasks.map((task) => (
                              <div
                                key={task._id}
                                className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#FAF7F3] p-3"
                              >
                                <div>
                                  <p className="font-semibold text-[#49392F]">
                                    {task.title}
                                  </p>
                                  <p className="mt-1 text-xs text-[#A3978D]">
                                    Due:{" "}
                                    {formatDate(getSafeDateKey(task.dueDate))}
                                  </p>
                                </div>
                                <span
                                  className={`rounded-full border px-3 py-1 text-xs font-semibold ${getStatusStyle(task.status)}`}
                                >
                                  {getStatusLabel(task.status)}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              )}

              <div className="mt-6 rounded-2xl border border-[#EEE5DC] bg-[#FBF7F2] p-4">
                <p className="text-sm font-semibold text-[#5C3B28]">
                  Calendar Information
                </p>
                <p className="mt-1 text-xs leading-5 text-[#88796D]">
                  Projects appear in every month between their Start Date and
                  Deadline. For existing projects without a Start Date, the
                  project creation date is used. Monthly task lists are based on
                  task due dates, and project progress uses all tasks linked to
                  that project.
                </p>
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
}

export default Calendar;
