import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

import { useAuth } from "../context/AuthContext";
import Sidebar from "../components/dashboard/Sidebar";
import Header from "../components/dashboard/Header";

const API_URL = "https://devflow-ai-6oe8.onrender.com/api";

function Tasks() {
  const navigate = useNavigate();
  const { user, token, logout } = useAuth();

  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Form states
  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [projectId, setProjectId] = useState("");
  const [status, setStatus] = useState("Todo");
  const [priority, setPriority] = useState("Medium");
  const [dueDate, setDueDate] = useState("");

  const [saving, setSaving] = useState(false);
  const [updatingTaskId, setUpdatingTaskId] = useState(null);

  // Details modal states
  const [selectedTask, setSelectedTask] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  // Current user ID
  const currentUserId = user?._id || user?.id;

  // Projects that current user can manage
  const manageableProjects = projects.filter((project) => {
    if (project.userRole === "Primary Owner") {
      return true;
    }

    if (project.userRole === "Co-Owner") {
      return true;
    }

    return false;
  });

  const canCreateTask = manageableProjects.length > 0;

  // Get project ID from task
  const getTaskProjectId = (task) => {
    if (task.project?._id) {
      return task.project._id;
    }

    return task.project;
  };

  // Get user's role in task project
  const getProjectRole = (task) => {
    const projectId = getTaskProjectId(task);

    const project = projects.find(
      (item) => String(item._id) === String(projectId),
    );

    return project?.userRole;
  };

  // Check task management permission
  const canManageTask = (task) => {
    const role = getProjectRole(task);

    if (role === "Primary Owner") {
      return true;
    }

    if (role === "Co-Owner") {
      return true;
    }

    return false;
  };

  // Check if task is assigned to current user
  const isAssignedToCurrentUser = (task) => {
    const assignedUserId = task.assignedTo?._id || task.assignedTo;

    if (!assignedUserId || !currentUserId) {
      return false;
    }

    return String(assignedUserId) === String(currentUserId);
  };

  // Logout
  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  // Check login
  const handleUnauthorized = (error) => {
    if (error.response?.status === 401) {
      logout();
      navigate("/login");
      return true;
    }

    return false;
  };

  // Get tasks and projects
  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      const taskResponse = await axios.get(`${API_URL}/tasks`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const projectResponse = await axios.get(`${API_URL}/projects`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setTasks(taskResponse.data.tasks || []);
      setProjects(projectResponse.data.projects || []);
    } catch (error) {
      if (handleUnauthorized(error)) {
        return;
      }

      setError(error.response?.data?.message || "Unable to load tasks.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchData();
    }
  }, [token]);

  // Reset form
  const resetForm = () => {
    setTitle("");
    setDescription("");
    setProjectId("");
    setStatus("Todo");
    setPriority("Medium");
    setDueDate("");

    setEditingTask(null);
    setShowForm(false);
  };

  // Open create form
  const openCreateForm = () => {
    if (!canCreateTask) {
      setMessage("Only project owners and co-owners can create tasks.");
      return;
    }

    resetForm();
    setMessage("");
    setShowForm(true);
  };

  // Open edit form
  const openEditForm = (task) => {
    if (!canManageTask(task)) {
      setMessage("Only project owners and co-owners can edit task details.");
      return;
    }

    setEditingTask(task);

    setTitle(task.title || "");
    setDescription(task.description || "");
    setProjectId(getTaskProjectId(task) || "");
    setStatus(task.status || "Todo");
    setPriority(task.priority || "Medium");

    if (task.dueDate) {
      setDueDate(new Date(task.dueDate).toISOString().split("T")[0]);
    } else {
      setDueDate("");
    }

    setMessage("");
    setShowForm(true);
  };

  // Create or update task
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!title.trim() || !projectId) {
      setMessage("Please enter a task title and select a project.");
      return;
    }

    if (editingTask && !canManageTask(editingTask)) {
      setMessage("You do not have permission to edit this task.");
      return;
    }

    const selectedProject = manageableProjects.find(
      (project) => String(project._id) === String(projectId),
    );

    if (!selectedProject) {
      setMessage("You cannot manage tasks in this project.");
      return;
    }

    const taskData = {
      title: title.trim(),
      description: description,
      project: projectId,
      status: status,
      priority: priority,
      dueDate: dueDate || null,
    };

    try {
      setSaving(true);
      setMessage("");

      if (editingTask) {
        // Update task
        await axios.put(`${API_URL}/tasks/${editingTask._id}`, taskData, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setMessage("Task updated successfully.");
      } else {
        // Create task
        await axios.post(`${API_URL}/tasks`, taskData, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setMessage("Task created successfully.");
      }

      resetForm();
      await fetchData();
    } catch (error) {
      if (handleUnauthorized(error)) {
        return;
      }

      setMessage(error.response?.data?.message || "Unable to save task.");
    } finally {
      setSaving(false);
    }
  };

  // Update task status
  const handleStatusUpdate = async (task, newStatus) => {
    const canUpdateStatus =
      canManageTask(task) || isAssignedToCurrentUser(task);

    if (!canUpdateStatus) {
      setMessage("You can only update your assigned tasks.");
      return;
    }

    if (task.status === newStatus) {
      return;
    }

    try {
      setUpdatingTaskId(task._id);
      setMessage("");

      const response = await axios.put(
        `${API_URL}/tasks/${task._id}`,
        {
          status: newStatus,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const updatedTask = response.data.task;

      const updatedTasks = tasks.map((item) => {
        if (item._id === task._id) {
          return updatedTask;
        }

        return item;
      });

      setTasks(updatedTasks);

      if (selectedTask?._id === task._id) {
        setSelectedTask(updatedTask);
      }

      setMessage("Task status updated successfully.");
    } catch (error) {
      if (handleUnauthorized(error)) {
        return;
      }

      setMessage(
        error.response?.data?.message || "Unable to update task status.",
      );
    } finally {
      setUpdatingTaskId(null);
    }
  };

  // Delete task
  const handleDelete = async (task) => {
    if (!canManageTask(task)) {
      setMessage("Only project owners and co-owners can delete tasks.");
      return;
    }

    const confirmed = window.confirm(
      "Are you sure you want to delete this task?",
    );

    if (!confirmed) {
      return;
    }

    try {
      setMessage("");

      await axios.delete(`${API_URL}/tasks/${task._id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setMessage("Task deleted successfully.");

      if (selectedTask?._id === task._id) {
        setSelectedTask(null);
      }

      await fetchData();
    } catch (error) {
      if (handleUnauthorized(error)) {
        return;
      }

      setMessage(error.response?.data?.message || "Unable to delete task.");
    }
  };

  // View task details
  const handleViewDetails = async (taskId) => {
    try {
      setDetailsLoading(true);
      setSelectedTask(null);

      const response = await axios.get(`${API_URL}/tasks/${taskId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setSelectedTask(response.data.task);
    } catch (error) {
      if (handleUnauthorized(error)) {
        return;
      }

      setMessage(
        error.response?.data?.message || "Unable to load task details.",
      );
    } finally {
      setDetailsLoading(false);
    }
  };

  // Format date
  const formatDate = (date) => {
    if (!date) {
      return "Not set";
    }

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  // Get status color
  const getStatusStyle = (taskStatus) => {
    if (taskStatus === "Completed") {
      return "bg-green-50 text-green-700";
    }

    if (taskStatus === "In Progress") {
      return "bg-orange-50 text-orange-700";
    }

    return "bg-gray-100 text-gray-700";
  };

  // Get priority color
  const getPriorityStyle = (taskPriority) => {
    if (taskPriority === "High") {
      return "bg-red-50 text-red-700";
    }

    if (taskPriority === "Medium") {
      return "bg-orange-50 text-orange-700";
    }

    return "bg-green-50 text-green-700";
  };

  return (
    <div className="flex min-h-screen bg-[#faf9f6]">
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
          title="My Tasks"
          guideKey="tasks"
        />

        <main className="p-4 sm:p-6 lg:p-8">
          {/* Page Heading */}
          <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h1 className="text-2xl font-bold text-[#392B23]">
                Task Management
              </h1>

              <p className="mt-2 text-sm text-[#998D83]">
                Manage and track all your project tasks.
              </p>
            </div>

            <div className="flex gap-3">
              <button
                onClick={fetchData}
                disabled={loading}
                className="rounded-xl border border-[#E8DDD3] bg-white px-4 py-3 text-sm font-semibold text-[#72523D] transition hover:bg-[#F5EEE8] disabled:opacity-50"
              >
                ↻ Refresh
              </button>

              {canCreateTask && (
                <button
                  onClick={openCreateForm}
                  className="rounded-xl bg-[#8B5E3C] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#5C3B28]"
                >
                  + Create Task
                </button>
              )}
            </div>
          </div>

          {/* Message */}
          {message && (
            <div className="mb-5 rounded-xl border border-[#E8DDD3] bg-[#F8F1EB] p-4 text-sm text-[#72523D]">
              {message}
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-5">
              <p className="text-sm text-red-700">{error}</p>

              <button
                onClick={fetchData}
                className="mt-3 text-sm font-semibold text-red-700 underline"
              >
                Try Again
              </button>
            </div>
          )}

          {/* Loading */}
          {loading && (
            <div className="rounded-2xl border border-[#EEE7E0] bg-white p-12 text-center shadow-sm">
              <p className="font-medium text-[#8B5E3C]">Loading tasks...</p>
            </div>
          )}

          {/* Empty State */}
          {!loading && !error && tasks.length === 0 && (
            <div className="rounded-2xl border border-[#EEE7E0] bg-white p-12 text-center shadow-sm">
              <div className="mb-4 text-5xl">☑</div>

              <h2 className="text-xl font-bold text-[#392B23]">No Tasks Yet</h2>

              <p className="mt-2 text-sm text-[#998D83]">
                {canCreateTask
                  ? "Create your first task to start managing your work."
                  : "There are no tasks available in your projects yet."}
              </p>

              {canCreateTask && (
                <button
                  onClick={openCreateForm}
                  className="mt-6 rounded-xl bg-[#8B5E3C] px-5 py-3 text-sm font-semibold text-white hover:bg-[#5C3B28]"
                >
                  + Create Your First Task
                </button>
              )}
            </div>
          )}

          {/* Task List */}
          {!loading && !error && tasks.length > 0 && (
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {tasks.map((task) => {
                const canManage = canManageTask(task);
                const assignedToCurrentUser = isAssignedToCurrentUser(task);

                const canUpdateStatus = canManage || assignedToCurrentUser;

                return (
                  <div
                    key={task._id}
                    className="rounded-2xl border border-[#EEE7E0] bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                  >
                    <div className="mb-4 flex items-start justify-between gap-3">
                      <h2 className="text-lg font-bold text-[#392B23]">
                        {task.title}
                      </h2>

                      <span
                        className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(task.status)}`}
                      >
                        {task.status}
                      </span>
                    </div>

                    <p className="mb-5 min-h-10 text-sm leading-6 text-[#8B8179]">
                      {task.description || "No description available."}
                    </p>

                    <div className="space-y-3 border-t border-[#F1EAE3] pt-4">
                      <div className="flex justify-between gap-3 text-sm">
                        <span className="text-[#998D83]">Project</span>

                        <span className="text-right font-medium text-[#49392F]">
                          {task.project?.name || "Project unavailable"}
                        </span>
                      </div>

                      <div className="flex justify-between gap-3 text-sm">
                        <span className="text-[#998D83]">Assigned To</span>

                        <span className="text-right font-medium text-[#49392F]">
                          {task.assignedTo?.name || "Unassigned"}
                        </span>
                      </div>

                      <div className="flex justify-between gap-3 text-sm">
                        <span className="text-[#998D83]">Priority</span>

                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${getPriorityStyle(task.priority)}`}
                        >
                          {task.priority}
                        </span>
                      </div>

                      <div className="flex justify-between gap-3 text-sm">
                        <span className="text-[#998D83]">Due Date</span>

                        <span className="font-medium text-[#49392F]">
                          {formatDate(task.dueDate)}
                        </span>
                      </div>
                    </div>

                    {/* Task Status Update */}
                    {canUpdateStatus && (
                      <div className="mt-4 rounded-xl border border-[#E8DDD3] bg-[#FAF9F6] p-3">
                        <label className="mb-2 block text-xs font-semibold text-[#72523D]">
                          {canManage
                            ? "Manage Task Status"
                            : "Update Your Task Status"}
                        </label>

                        <select
                          value={task.status}
                          onChange={(e) =>
                            handleStatusUpdate(task, e.target.value)
                          }
                          disabled={updatingTaskId === task._id}
                          className="w-full rounded-lg border border-[#E8DDD3] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#A87956] disabled:opacity-50"
                        >
                          <option value="Todo">Todo</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Completed">Completed</option>
                        </select>

                        {updatingTaskId === task._id && (
                          <p className="mt-2 text-xs text-[#8B5E3C]">
                            Updating status...
                          </p>
                        )}
                      </div>
                    )}

                    {/* Actions */}
                    <div className="mt-5 flex flex-wrap gap-2 border-t border-[#F1EAE3] pt-4">
                      <button
                        onClick={() => handleViewDetails(task._id)}
                        className="flex-1 rounded-lg bg-[#F5EEE8] px-3 py-2.5 text-xs font-semibold text-[#72523D] hover:bg-[#EDE2D7]"
                      >
                        View Details
                      </button>

                      {canManage && (
                        <>
                          <button
                            onClick={() => openEditForm(task)}
                            className="rounded-lg border border-[#E8DDD3] px-3 py-2.5 text-xs font-semibold text-[#72523D] hover:bg-[#F8F1EB]"
                          >
                            Edit
                          </button>

                          <button
                            onClick={() => handleDelete(task)}
                            className="rounded-lg border border-red-100 px-3 py-2.5 text-xs font-semibold text-red-600 hover:bg-red-50"
                          >
                            Delete
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </main>
      </div>

      {/* Create / Edit Modal */}
      {showForm && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-[#30251D]/50 p-4 backdrop-blur-sm">
          <div className="my-5 w-full max-w-xl rounded-2xl bg-white p-6 shadow-2xl sm:p-8">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-[#392B23]">
                  {editingTask ? "Edit Task" : "Create New Task"}
                </h2>

                <p className="mt-1 text-sm text-[#998D83]">
                  Enter your task information below.
                </p>
              </div>

              <button
                onClick={resetForm}
                className="text-2xl text-[#998D83] hover:text-[#392B23]"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#49392F]">
                  Task Title *
                </label>

                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Enter task title"
                  required
                  className="w-full rounded-xl border border-[#E8DDD3] px-4 py-3 text-sm outline-none focus:border-[#A87956]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#49392F]">
                  Description
                </label>

                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Enter task description"
                  rows="3"
                  className="w-full rounded-xl border border-[#E8DDD3] px-4 py-3 text-sm outline-none focus:border-[#A87956]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#49392F]">
                  Select Project *
                </label>

                <select
                  value={projectId}
                  onChange={(e) => setProjectId(e.target.value)}
                  required
                  className="w-full rounded-xl border border-[#E8DDD3] bg-white px-4 py-3 text-sm outline-none focus:border-[#A87956]"
                >
                  <option value="">Choose a project</option>

                  {manageableProjects.map((project) => (
                    <option key={project._id} value={project._id}>
                      {project.name} ({project.userRole})
                    </option>
                  ))}
                </select>

                {manageableProjects.length === 0 && (
                  <p className="mt-2 text-xs text-red-600">
                    Only project owners and co-owners can create or edit tasks.
                  </p>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#49392F]">
                    Status
                  </label>

                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="w-full rounded-xl border border-[#E8DDD3] bg-white px-4 py-3 text-sm outline-none focus:border-[#A87956]"
                  >
                    <option value="Todo">Todo</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#49392F]">
                    Priority
                  </label>

                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                    className="w-full rounded-xl border border-[#E8DDD3] bg-white px-4 py-3 text-sm outline-none focus:border-[#A87956]"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#49392F]">
                  Due Date
                </label>

                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full rounded-xl border border-[#E8DDD3] px-4 py-3 text-sm outline-none focus:border-[#A87956]"
                />
              </div>

              {message && (
                <p className="rounded-lg bg-[#F8F1EB] p-3 text-sm text-[#72523D]">
                  {message}
                </p>
              )}

              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={resetForm}
                  className="rounded-xl border border-[#E8DDD3] px-5 py-3 text-sm font-semibold text-[#72523D] hover:bg-[#F8F1EB]"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving || manageableProjects.length === 0}
                  className="rounded-xl bg-[#8B5E3C] px-6 py-3 text-sm font-semibold text-white hover:bg-[#5C3B28] disabled:opacity-50"
                >
                  {saving
                    ? "Saving..."
                    : editingTask
                      ? "Update Task"
                      : "Create Task"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Task Details Modal */}
      {(detailsLoading || selectedTask) && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-[#30251D]/50 p-4 backdrop-blur-sm"
          onClick={() => setSelectedTask(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            {detailsLoading ? (
              <p className="py-10 text-center font-medium text-[#8B5E3C]">
                Loading task details...
              </p>
            ) : (
              <>
                <div className="mb-6 flex items-start justify-between gap-3">
                  <h2 className="text-xl font-bold text-[#392B23]">
                    Task Details
                  </h2>

                  <button
                    onClick={() => setSelectedTask(null)}
                    className="text-2xl text-[#998D83]"
                  >
                    ×
                  </button>
                </div>

                <h3 className="text-lg font-bold text-[#49392F]">
                  {selectedTask.title}
                </h3>

                <p className="mt-2 text-sm leading-6 text-[#8B8179]">
                  {selectedTask.description || "No description available."}
                </p>

                <div className="mt-6 space-y-4 rounded-xl bg-[#FAF9F6] p-5">
                  <div className="flex justify-between gap-3 text-sm">
                    <span className="text-[#998D83]">Project</span>

                    <span className="text-right font-semibold text-[#49392F]">
                      {selectedTask.project?.name || "Not available"}
                    </span>
                  </div>

                  <div className="flex justify-between gap-3 text-sm">
                    <span className="text-[#998D83]">Assigned To</span>

                    <span className="text-right font-semibold text-[#49392F]">
                      {selectedTask.assignedTo?.name || "Unassigned"}
                    </span>
                  </div>

                  <div className="flex justify-between gap-3 text-sm">
                    <span className="text-[#998D83]">Status</span>

                    <span className="font-semibold text-[#49392F]">
                      {selectedTask.status}
                    </span>
                  </div>

                  <div className="flex justify-between gap-3 text-sm">
                    <span className="text-[#998D83]">Priority</span>

                    <span className="font-semibold text-[#49392F]">
                      {selectedTask.priority}
                    </span>
                  </div>

                  <div className="flex justify-between gap-3 text-sm">
                    <span className="text-[#998D83]">Due Date</span>

                    <span className="font-semibold text-[#49392F]">
                      {formatDate(selectedTask.dueDate)}
                    </span>
                  </div>

                  <div className="flex justify-between gap-3 text-sm">
                    <span className="text-[#998D83]">Created By</span>

                    <span className="text-right font-semibold text-[#49392F]">
                      {selectedTask.createdBy?.name || "Not available"}
                    </span>
                  </div>

                  <div className="flex justify-between gap-3 text-sm">
                    <span className="text-[#998D83]">Created On</span>

                    <span className="font-semibold text-[#49392F]">
                      {formatDate(selectedTask.createdAt)}
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => setSelectedTask(null)}
                  className="mt-6 w-full rounded-xl bg-[#8B5E3C] px-5 py-3 text-sm font-semibold text-white hover:bg-[#5C3B28]"
                >
                  Close
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default Tasks;
