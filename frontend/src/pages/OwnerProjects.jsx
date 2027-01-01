import { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import OwnerSidebar from "../components/OwnerSidebar";

const API_URL = "https://devflow-ai-6oe8.onrender.com/api";

function OwnerProjects() {
  const { ownerToken, ownerLogout } = useAuth();

  const [projects, setProjects] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const res = await axios.get(`${API_URL}/owner/projects`, {
          headers: {
            Authorization: `Bearer ${ownerToken}`,
          },
        });

        setProjects(res.data.projects || []);
      } catch (error) {
        setError(error.response?.data?.message || "Unable to load projects.");
      } finally {
        setLoading(false);
      }
    };

    fetchProjects();
  }, [ownerToken]);

  const filteredProjects = projects.filter((project) => {
    return (
      project.name?.toLowerCase().includes(search.toLowerCase()) ||
      project.description?.toLowerCase().includes(search.toLowerCase()) ||
      project.owner?.name?.toLowerCase().includes(search.toLowerCase())
    );
  });

  return (
    <div className="min-h-screen bg-[#17120f] text-white lg:flex">
      <OwnerSidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onLogout={ownerLogout}
      />

      <div className="min-w-0 flex-1">
        {/* Header */}
        <header className="flex items-center justify-between border-b border-[#493522] bg-[#211912] px-5 py-5 md:px-8">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg border border-[#493522] px-3 py-2 text-amber-400 lg:hidden"
            >
              ☰
            </button>

            <div>
              <p className="text-xs font-semibold tracking-widest text-amber-500">
                OWNER MANAGEMENT
              </p>
              <h1 className="text-2xl font-bold">All Projects</h1>
            </div>
          </div>

          <div className="hidden rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-2 text-sm text-amber-400 sm:block">
            Total Projects: {projects.length}
          </div>
        </header>

        {/* Main */}
        <main className="p-5 md:p-8">
          <div className="mb-7">
            <h2 className="text-2xl font-bold">Project Management</h2>
            <p className="mt-2 text-sm text-gray-400">
              Monitor projects created across the DevFlow AI platform.
            </p>
          </div>

          {/* Search */}
          <div className="mb-6 rounded-xl border border-[#493522] bg-[#211912] p-4">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by project name or owner..."
              className="w-full rounded-lg border border-[#55412e] bg-[#17120f] px-4 py-3 text-white outline-none placeholder:text-gray-500 focus:border-amber-500"
            />
          </div>

          {/* Loading */}
          {loading && (
            <div className="rounded-xl border border-[#493522] bg-[#211912] p-10 text-center text-amber-400">
              Loading projects...
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-5 text-red-400">
              {error}
            </div>
          )}

          {/* Project List */}
          {!loading && !error && (
            <>
              {filteredProjects.length === 0 ? (
                <div className="rounded-2xl border border-[#493522] bg-[#211912] p-12 text-center">
                  <p className="text-gray-400">
                    {search
                      ? "No projects match your search."
                      : "No projects found."}
                  </p>
                </div>
              ) : (
                <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                  {filteredProjects.map((project) => (
                    <div
                      key={project._id}
                      className="rounded-2xl border border-[#493522] bg-[#211912] p-6 transition hover:-translate-y-1 hover:border-amber-500/50"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-amber-500/30 bg-amber-500/10 text-xl text-amber-400">
                          📁
                        </div>

                        <span className="rounded-full bg-amber-500/10 px-3 py-1 text-xs font-medium text-amber-400">
                          {project.status || "Planning"}
                        </span>
                      </div>

                      <h3 className="mt-5 text-lg font-bold">{project.name}</h3>

                      <p className="mt-2 min-h-12 text-sm leading-6 text-gray-400">
                        {project.description || "No description available."}
                      </p>

                      <div className="mt-5 border-t border-[#493522] pt-4">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs text-gray-500">
                            Project Owner
                          </span>

                          <span className="text-sm font-medium text-gray-300">
                            {project.owner?.name || "Unknown"}
                          </span>
                        </div>

                        <div className="mt-3 flex items-center justify-between">
                          <span className="text-xs text-gray-500">
                            Priority
                          </span>

                          <span className="text-sm font-medium text-amber-400">
                            {project.priority || "Medium"}
                          </span>
                        </div>

                        <div className="mt-3 flex items-center justify-between">
                          <span className="text-xs text-gray-500">
                            Deadline
                          </span>

                          <span className="text-sm text-gray-300">
                            {project.deadline
                              ? new Date(project.deadline).toLocaleDateString()
                              : "Not set"}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}

export default OwnerProjects;
