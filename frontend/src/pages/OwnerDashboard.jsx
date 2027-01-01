import { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import OwnerSidebar from "../components/OwnerSidebar";

const API_URL = "https://devflow-ai-6oe8.onrender.com/api";

function OwnerDashboard() {
  const { ownerToken, ownerLogout } = useAuth();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await axios.get(`${API_URL}/owner/dashboard`, {
          headers: {
            Authorization: `Bearer ${ownerToken}`,
          },
        });

        setDashboardData(res.data);
      } catch (error) {
        setError(
          error.response?.data?.message || "Unable to load Owner Dashboard.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, [ownerToken]);

  const overview = dashboardData?.overview;

  const stats = [
    {
      title: "Total Users",
      value: overview?.totalUsers ?? 0,
      icon: "👥",
    },
    {
      title: "Total Projects",
      value: overview?.totalProjects ?? 0,
      icon: "📁",
    },
    {
      title: "Total Tasks",
      value: overview?.totalTasks ?? 0,
      icon: "📋",
    },
    {
      title: "Completed Tasks",
      value: overview?.completedTasks ?? 0,
      icon: "✓",
    },
  ];

  return (
    <div className="min-h-screen bg-[#17120f] text-white">
      <OwnerSidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onLogout={ownerLogout}
      />

      <div className="lg:pl-72">
        {/* Header */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-[#493522] bg-[#211912]/95 px-5 py-4 backdrop-blur md:px-8">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg border border-[#493522] px-3 py-2 text-amber-400 lg:hidden"
            >
              ☰
            </button>

            <div>
              <p className="text-xs font-semibold tracking-widest text-amber-500">
                DEVFLOW AI
              </p>
              <h1 className="text-xl font-bold md:text-2xl">Owner Dashboard</h1>
            </div>
          </div>

          <div className="hidden items-center gap-3 sm:flex">
            <div className="text-right">
              <p className="text-sm font-semibold text-white">
                {dashboardData?.owner?.name || "Owner"}
              </p>
              <p className="text-xs text-amber-500">System Owner</p>
            </div>

            <div className="flex h-10 w-10 items-center justify-center rounded-full border border-amber-500/40 bg-amber-500/10 font-bold text-amber-400">
              O
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="p-5 md:p-8">
          <div className="mb-8">
            <p className="text-sm font-semibold tracking-widest text-amber-500">
              SYSTEM OVERVIEW
            </p>

            <h2 className="mt-2 text-2xl font-bold md:text-3xl">
              Welcome to Owner Portal
            </h2>

            <p className="mt-2 text-sm text-gray-400">
              Monitor users, projects and platform activity from one place.
            </p>
          </div>

          {loading && (
            <div className="rounded-xl border border-[#493522] bg-[#211912] p-10 text-center">
              <p className="text-amber-400">Loading Owner Dashboard...</p>
            </div>
          )}

          {error && (
            <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-5 text-red-400">
              {error}
            </div>
          )}

          {!loading && !error && (
            <>
              {/* Statistics */}
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
                {stats.map((stat) => (
                  <div
                    key={stat.title}
                    className="rounded-2xl border border-[#493522] bg-[#211912] p-6 shadow-lg transition hover:-translate-y-1 hover:border-amber-500/50"
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-sm text-gray-400">{stat.title}</p>

                      <span className="text-2xl text-amber-400">
                        {stat.icon}
                      </span>
                    </div>

                    <h3 className="mt-5 text-3xl font-bold text-white">
                      {stat.value}
                    </h3>

                    <p className="mt-2 text-xs text-amber-500">
                      Platform Statistics
                    </p>
                  </div>
                ))}
              </div>

              {/* Task Overview */}
              <div className="mt-8 rounded-2xl border border-[#493522] bg-[#211912] p-6">
                <h3 className="text-lg font-bold">Task Overview</h3>

                <div className="mt-5 grid gap-4 sm:grid-cols-3">
                  <div className="rounded-xl bg-[#17120f] p-5">
                    <p className="text-sm text-gray-400">Pending Tasks</p>
                    <p className="mt-3 text-2xl font-bold text-amber-400">
                      {overview?.pendingTasks ?? 0}
                    </p>
                  </div>

                  <div className="rounded-xl bg-[#17120f] p-5">
                    <p className="text-sm text-gray-400">In Progress Tasks</p>
                    <p className="mt-3 text-2xl font-bold text-orange-400">
                      {overview?.inProgressTasks ?? 0}
                    </p>
                  </div>

                  <div className="rounded-xl bg-[#17120f] p-5">
                    <p className="text-sm text-gray-400">Completed Tasks</p>
                    <p className="mt-3 text-2xl font-bold text-green-400">
                      {overview?.completedTasks ?? 0}
                    </p>
                  </div>
                </div>
              </div>

              {/* Recent Activity */}
              <div className="mt-8 grid gap-6 xl:grid-cols-2">
                {/* Recent Users */}
                <div className="rounded-2xl border border-[#493522] bg-[#211912] p-6">
                  <h3 className="text-lg font-bold">Recent Users</h3>

                  <div className="mt-5 space-y-4">
                    {dashboardData?.recentUsers?.length > 0 ? (
                      dashboardData.recentUsers.map((user) => (
                        <div
                          key={user._id}
                          className="flex items-center justify-between gap-3 border-b border-[#493522] pb-4 last:border-0"
                        >
                          <div>
                            <p className="font-semibold">{user.name}</p>
                            <p className="mt-1 text-xs text-gray-400">
                              {user.email}
                            </p>
                          </div>

                          <span className="rounded-full bg-amber-500/10 px-3 py-1 text-xs text-amber-400">
                            User
                          </span>
                        </div>
                      ))
                    ) : (
                      <p className="py-6 text-center text-sm text-gray-500">
                        No recent users available.
                      </p>
                    )}
                  </div>
                </div>

                {/* Recent Projects */}
                <div className="rounded-2xl border border-[#493522] bg-[#211912] p-6">
                  <h3 className="text-lg font-bold">Recent Projects</h3>

                  <div className="mt-5 space-y-4">
                    {dashboardData?.recentProjects?.length > 0 ? (
                      dashboardData.recentProjects.map((project) => (
                        <div
                          key={project._id}
                          className="border-b border-[#493522] pb-4 last:border-0"
                        >
                          <p className="font-semibold">{project.name}</p>

                          <div className="mt-2 flex items-center justify-between gap-2">
                            <span className="text-xs text-gray-400">
                              {project.owner?.name || "Unknown Owner"}
                            </span>

                            <span className="rounded-full bg-amber-500/10 px-3 py-1 text-xs text-amber-400">
                              {project.status || "Planning"}
                            </span>
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="py-6 text-center text-sm text-gray-500">
                        No recent projects available.
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
}

export default OwnerDashboard;
