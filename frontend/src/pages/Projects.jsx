import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

import { useAuth } from "../context/AuthContext";
import Sidebar from "../components/dashboard/Sidebar";
import Header from "../components/dashboard/Header";

const API_URL = "https://devflow-ai-6oe8.onrender.com/api";

const initialFormData = {
  name: "",
  description: "",
  status: "Planning",
  priority: "Medium",
  deadline: "",
};

function Projects() {
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [formData, setFormData] = useState(initialFormData);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  // Logout
  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  // Check if login has expired
  const checkLogin = (error) => {
    if (error.response?.status === 401) {
      logout();
      navigate("/login");
      return true;
    }

    return false;
  };

  // Get all projects
  const fetchProjects = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(`${API_URL}/projects`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setProjects(response.data.projects);
    } catch (error) {
      const isUnauthorized = checkLogin(error);

      if (!isUnauthorized) {
        setError(error.response?.data?.message || "Failed to load projects.");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchProjects();
    }
  }, [token]);

  // Open create form
  const openCreateForm = () => {
    setEditingProject(null);
    setFormData(initialFormData);
    setFormError("");
    setIsFormOpen(true);
  };

  // Open edit form
  const openEditForm = (project) => {
    setEditingProject(project);

    setFormData({
      name: project.name || "",
      description: project.description || "",
      status: project.status || "Planning",
      priority: project.priority || "Medium",
      deadline: project.deadline ? project.deadline.slice(0, 10) : "",
    });

    setFormError("");
    setIsFormOpen(true);
  };

  // Close form
  const closeForm = () => {
    setIsFormOpen(false);
    setEditingProject(null);
    setFormData(initialFormData);
    setFormError("");
  };

  // Create or update project
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      setFormError("Project name is required.");
      return;
    }

    try {
      setSaving(true);
      setFormError("");

      const projectData = {
        name: formData.name,
        description: formData.description,
        status: formData.status,
        priority: formData.priority,
        deadline: formData.deadline || undefined,
      };

      if (editingProject) {
        // Update existing project
        await axios.put(
          `${API_URL}/projects/${editingProject._id}`,
          projectData,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        setSuccessMessage("Project updated successfully.");
      } else {
        // Create new project
        await axios.post(`${API_URL}/projects`, projectData, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setSuccessMessage("Project created successfully.");
      }

      closeForm();
      fetchProjects();
    } catch (error) {
      const isUnauthorized = checkLogin(error);

      if (!isUnauthorized) {
        setFormError(error.response?.data?.message || "Something went wrong.");
      }
    } finally {
      setSaving(false);
    }
  };

  // Delete project
  const handleDelete = async (project) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${project.name}"?`,
    );

    if (!confirmed) {
      return;
    }

    try {
      setError("");
      setSuccessMessage("");

      await axios.delete(`${API_URL}/projects/${project._id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setSuccessMessage("Project deleted successfully.");
      fetchProjects();
    } catch (error) {
      const isUnauthorized = checkLogin(error);

      if (!isUnauthorized) {
        setError(error.response?.data?.message || "Failed to delete project.");
      }
    }
  };

  // Format deadline
  const formatDate = (date) => {
    if (!date) {
      return "No deadline";
    }

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="flex min-h-screen bg-[#faf9f6]">
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onLogout={handleLogout}
      />

      <main className="min-w-0 flex-1">
        <Header
          title="Projects"
          userName={user?.name}
          onLogout={handleLogout}
          onMenuClick={() => setSidebarOpen(true)}
          guideKey="projects"
        />

        <div className="p-5 md:p-8">
          {/* Page Heading */}
          <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h1 className="text-2xl font-bold text-[#171717]">My Projects</h1>
              <p className="mt-1 text-sm text-gray-500">
                Create and manage all your projects in one place.
              </p>
            </div>

            <button
              onClick={openCreateForm}
              className="rounded-xl bg-[#8B5E3C] px-5 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-[#5C3B28]"
            >
              + Create Project
            </button>
          </div>

          {/* Success Message */}
          {successMessage && (
            <div className="mb-5 flex items-center justify-between rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
              <span>{successMessage}</span>
              <button onClick={() => setSuccessMessage("")}>✕</button>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="mb-5 flex items-center justify-between rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
              <span>{error}</span>
              <button onClick={() => setError("")}>✕</button>
            </div>
          )}

          {/* Loading */}
          {loading ? (
            <div className="rounded-2xl bg-white p-12 text-center shadow-sm">
              <p className="text-gray-500">Loading projects...</p>
            </div>
          ) : projects.length === 0 ? (
            /* Empty State */
            <div className="rounded-2xl border border-dashed border-[#d8c7b9] bg-white px-6 py-16 text-center shadow-sm">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#f3ebe5] text-3xl">
                ▣
              </div>

              <h2 className="text-xl font-bold text-[#171717]">
                No Projects Yet
              </h2>

              <p className="mx-auto mt-2 max-w-sm text-sm text-gray-500">
                Start by creating your first project. Your projects will appear
                here.
              </p>

              <button
                onClick={openCreateForm}
                className="mt-6 rounded-xl bg-[#8B5E3C] px-5 py-3 text-sm font-semibold text-white hover:bg-[#5C3B28]"
              >
                Create Your First Project
              </button>
            </div>
          ) : (
            /* Projects List */
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
              {projects.map((project) => (
                <div
                  key={project._id}
                  className="rounded-2xl border border-[#eee7e1] bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                >
                  <div className="mb-4 flex items-start justify-between gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#f3ebe5] text-xl text-[#8B5E3C]">
                      ▣
                    </div>

                    <span className="rounded-full bg-[#f3ebe5] px-3 py-1 text-xs font-semibold text-[#8B5E3C]">
                      {project.status}
                    </span>
                  </div>

                  <h2 className="break-words text-lg font-bold text-[#171717]">
                    {project.name}
                  </h2>

                  <p className="mt-2 min-h-10 text-sm leading-5 text-gray-500">
                    {project.description || "No description added."}
                  </p>

                  <div className="mt-5 space-y-3 border-t border-[#f0ebe6] pt-4">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">Priority</span>
                      <span className="font-semibold text-[#171717]">
                        {project.priority}
                      </span>
                    </div>

                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">Deadline</span>
                      <span className="font-semibold text-[#171717]">
                        {formatDate(project.deadline)}
                      </span>
                    </div>
                  </div>

                  <div className="mt-5 flex flex-wrap gap-2">
                    <button
                      onClick={() => navigate(`/projects/${project._id}`)}
                      className="flex-1 rounded-lg bg-[#8B5E3C] px-3 py-2 text-sm font-semibold text-white hover:bg-[#5C3B28]"
                    >
                      View Details
                    </button>

                    <button
                      onClick={() => openEditForm(project)}
                      className="rounded-lg border border-[#d8c7b9] px-3 py-2 text-sm font-semibold text-[#8B5E3C] hover:bg-[#f8f3ef]"
                    >
                      Edit
                    </button>

                    <button
                      onClick={() => handleDelete(project)}
                      className="rounded-lg border border-red-200 px-3 py-2 text-sm font-semibold text-red-600 hover:bg-red-50"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Create / Edit Project Modal */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/40 p-4">
          <div className="my-6 w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-[#171717]">
                  {editingProject ? "Edit Project" : "Create Project"}
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Enter your project information below.
                </p>
              </div>

              <button
                onClick={closeForm}
                className="text-xl text-gray-400 hover:text-gray-700"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Project Name *
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  placeholder="Enter project name"
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#8B5E3C]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Description
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  placeholder="Describe your project..."
                  rows="3"
                  className="w-full resize-none rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#8B5E3C]"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Status
                  </label>
                  <select
                    name="status"
                    value={formData.status}
                    onChange={(e) =>
                      setFormData({ ...formData, status: e.target.value })
                    }
                    className="w-full rounded-xl border border-gray-200 px-3 py-3 text-sm outline-none focus:border-[#8B5E3C]"
                  >
                    <option value="Planning">Planning</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                    <option value="On Hold">On Hold</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Priority
                  </label>
                  <select
                    name="priority"
                    value={formData.priority}
                    onChange={(e) =>
                      setFormData({ ...formData, priority: e.target.value })
                    }
                    className="w-full rounded-xl border border-gray-200 px-3 py-3 text-sm outline-none focus:border-[#8B5E3C]"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Deadline
                </label>
                <input
                  type="date"
                  name="deadline"
                  value={formData.deadline}
                  onChange={(e) =>
                    setFormData({ ...formData, deadline: e.target.value })
                  }
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#8B5E3C]"
                />
              </div>

              {formError && (
                <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
                  {formError}
                </p>
              )}

              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={closeForm}
                  className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-[#8B5E3C] px-5 py-3 text-sm font-semibold text-white hover:bg-[#5C3B28] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving
                    ? "Saving..."
                    : editingProject
                      ? "Update Project"
                      : "Create Project"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Projects;
