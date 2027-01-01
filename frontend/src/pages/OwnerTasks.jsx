import { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import OwnerSidebar from "../components/OwnerSidebar";

const API_URL = "https://devflow-ai-6oe8.onrender.com/api";

function OwnerTasks() {
  const { ownerToken, ownerLogout } = useAuth();

  const [tasks, setTasks] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    const fetchTasks = async () => {
      try {
        const res = await axios.get(`${API_URL}/owner/tasks`, {
          headers: {
            Authorization: `Bearer ${ownerToken}`,
          },
        });

        setTasks(res.data.tasks || []);
      } catch (error) {
        setError(error.response?.data?.message || "Unable to load tasks.");
      } finally {
        setLoading(false);
      }
    };

    fetchTasks();
  }, [ownerToken]);

  const filteredTasks = tasks.filter((task) => {
    return (
      task.title?.toLowerCase().includes(search.toLowerCase()) ||
      task.project?.name?.toLowerCase().includes(search.toLowerCase()) ||
      task.assignedTo?.name?.toLowerCase().includes(search.toLowerCase())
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
              <h1 className="text-2xl font-bold">All Tasks</h1>
            </div>
          </div>

          <div className="hidden rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-2 text-sm text-amber-400 sm:block">
            Total Tasks: {tasks.length}
          </div>
        </header>

        {/* Main */}
        <main className="p-5 md:p-8">
          <div className="mb-7">
            <h2 className="text-2xl font-bold">Task Management</h2>
            <p className="mt-2 text-sm text-gray-400">
              Monitor tasks and their progress across all projects.
            </p>
          </div>

          {/* Search */}
          <div className="mb-6 rounded-xl border border-[#493522] bg-[#211912] p-4">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by task, project or assigned user..."
              className="w-full rounded-lg border border-[#55412e] bg-[#17120f] px-4 py-3 text-white outline-none placeholder:text-gray-500 focus:border-amber-500"
            />
          </div>

          {/* Loading */}
          {loading && (
            <div className="rounded-xl border border-[#493522] bg-[#211912] p-10 text-center text-amber-400">
              Loading tasks...
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-5 text-red-400">
              {error}
            </div>
          )}

          {/* Tasks Table */}
          {!loading && !error && (
            <div className="overflow-hidden rounded-2xl border border-[#493522] bg-[#211912]">
              <div className="flex items-center justify-between border-b border-[#493522] p-5">
                <h3 className="font-bold">Platform Tasks</h3>

                <span className="text-sm text-amber-400">
                  {filteredTasks.length} Tasks
                </span>
              </div>

              {filteredTasks.length === 0 ? (
                <div className="p-12 text-center text-gray-400">
                  {search ? "No tasks match your search." : "No tasks found."}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead className="bg-[#17120f] text-xs uppercase tracking-wider text-amber-500">
                      <tr>
                        <th className="px-6 py-4">Task</th>
                        <th className="px-6 py-4">Project</th>
                        <th className="px-6 py-4">Assigned To</th>
                        <th className="px-6 py-4">Priority</th>
                        <th className="px-6 py-4">Status</th>
                      </tr>
                    </thead>

                    <tbody>
                      {filteredTasks.map((task) => (
                        <tr
                          key={task._id}
                          className="border-t border-[#493522] transition hover:bg-[#2a2017]"
                        >
                          <td className="max-w-xs px-6 py-5">
                            <p className="font-semibold">{task.title}</p>

                            <p className="mt-1 truncate text-xs text-gray-500">
                              {task.description || "No description"}
                            </p>
                          </td>

                          <td className="px-6 py-5 text-sm text-gray-300">
                            {task.project?.name || "Unknown"}
                          </td>

                          <td className="px-6 py-5 text-sm text-gray-300">
                            {task.assignedTo?.name || "Unassigned"}
                          </td>

                          <td className="px-6 py-5">
                            <span className="text-sm text-amber-400">
                              {task.priority || "Medium"}
                            </span>
                          </td>

                          <td className="px-6 py-5">
                            <span className="whitespace-nowrap rounded-full bg-amber-500/10 px-3 py-1 text-xs font-medium text-amber-400">
                              {task.status || "Todo"}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default OwnerTasks;
