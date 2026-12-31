import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";

import { useAuth } from "../context/AuthContext";
import Sidebar from "../components/dashboard/Sidebar";
import Header from "../components/dashboard/Header";

const API_URL = "http://localhost:3000/api";

function ProjectDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const { user, token, logout } = useAuth();

  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Logout
  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  // Fetch project details
  const fetchProject = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await axios.get(`${API_URL}/projects/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setProject(response.data.project);
    } catch (error) {
      if (error.response?.status === 401) {
        logout();
        navigate("/login");
      } else {
        const errorMessage =
          error.response?.data?.message || "Unable to load project details.";

        setError(errorMessage);
      }
    } finally {
      setLoading(false);
    }
  };

  // Load project when ID or token changes
  useEffect(() => {
    if (token) {
      fetchProject();
    }
  }, [id, token]);

  // Format date
  const formatDate = (date) => {
    if (!date) {
      return "Not set";
    }

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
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

      <div className="min-w-0 flex-1">
        <Header
          userName={user?.name}
          onLogout={handleLogout}
          onMenuClick={() => setSidebarOpen(true)}
          title="Project Details"
          guideKey="projectDetails"
        />

        <main className="p-4 sm:p-6 lg:p-8">
          <button
            onClick={() => navigate("/projects")}
            className="mb-6 rounded-lg border border-[#e5ddd5] bg-white px-4 py-2 text-sm font-medium text-[#5C3B28] transition hover:bg-[#f5eee8]"
          >
            ← Back to Projects
          </button>

          {/* Loading */}
          {loading && (
            <div className="rounded-2xl bg-white p-8 text-center shadow-sm">
              <p className="text-[#8B5E3C]">Loading project details...</p>
            </div>
          )}

          {/* Error */}
          {!loading && error && (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
              <p className="text-red-700">{error}</p>

              <button
                onClick={fetchProject}
                className="mt-4 rounded-lg bg-[#8B5E3C] px-4 py-2 text-white"
              >
                Try Again
              </button>
            </div>
          )}

          {/* Project Details */}
          {!loading && !error && project && (
            <div className="rounded-2xl border border-[#eee6df] bg-white p-6 shadow-sm sm:p-8">
              <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                <div>
                  <p className="mb-2 text-sm font-medium text-[#8B5E3C]">
                    PROJECT DETAILS
                  </p>

                  <h1 className="text-2xl font-bold text-[#171717] sm:text-3xl">
                    {project.name}
                  </h1>

                  <p className="mt-3 max-w-2xl text-sm leading-6 text-gray-600">
                    {project.description || "No description available."}
                  </p>
                </div>

                <span className="w-fit rounded-full bg-[#f5eee8] px-4 py-2 text-sm font-medium text-[#8B5E3C]">
                  {project.status}
                </span>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div className="rounded-xl bg-[#faf9f6] p-5">
                  <p className="text-sm text-gray-500">Priority</p>

                  <p className="mt-2 font-semibold text-[#171717]">
                    {project.priority}
                  </p>
                </div>

                <div className="rounded-xl bg-[#faf9f6] p-5">
                  <p className="text-sm text-gray-500">Deadline</p>

                  <p className="mt-2 font-semibold text-[#171717]">
                    {formatDate(project.deadline)}
                  </p>
                </div>

                <div className="rounded-xl bg-[#faf9f6] p-5">
                  <p className="text-sm text-gray-500">Created On</p>

                  <p className="mt-2 font-semibold text-[#171717]">
                    {formatDate(project.createdAt)}
                  </p>
                </div>

                <div className="rounded-xl bg-[#faf9f6] p-5">
                  <p className="text-sm text-gray-500">Last Updated</p>

                  <p className="mt-2 font-semibold text-[#171717]">
                    {formatDate(project.updatedAt)}
                  </p>
                </div>
              </div>

              <div className="mt-8 flex flex-wrap gap-3">
                <button
                  onClick={() => navigate("/projects")}
                  className="rounded-lg bg-[#8B5E3C] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#5C3B28]"
                >
                  Back to Projects
                </button>
              </div>
            </div>
          )}

          {/* Project Not Found */}
          {!loading && !error && !project && (
            <div className="rounded-2xl border border-[#eee6df] bg-white p-8 text-center shadow-sm">
              <h2 className="text-xl font-semibold text-[#171717]">
                Project Not Found
              </h2>

              <p className="mt-2 text-sm text-gray-500">
                This project may have been deleted or is unavailable.
              </p>

              <button
                onClick={() => navigate("/projects")}
                className="mt-5 rounded-lg bg-[#8B5E3C] px-5 py-3 text-sm font-medium text-white hover:bg-[#5C3B28]"
              >
                Back to Projects
              </button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default ProjectDetails;
