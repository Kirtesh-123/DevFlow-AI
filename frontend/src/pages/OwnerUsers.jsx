import { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import OwnerSidebar from "../components/OwnerSidebar";

const API_URL = "https://devflow-ai-6oe8.onrender.com/api";

function OwnerUsers() {
  const { ownerToken, ownerLogout } = useAuth();

  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await axios.get(`${API_URL}/owner/users`, {
          headers: {
            Authorization: `Bearer ${ownerToken}`,
          },
        });

        setUsers(res.data.users || []);
      } catch (error) {
        setError(error.response?.data?.message || "Unable to load users.");
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, [ownerToken]);

  const filteredUsers = users.filter((user) => {
    return (
      user.name?.toLowerCase().includes(search.toLowerCase()) ||
      user.email?.toLowerCase().includes(search.toLowerCase())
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
              <h1 className="text-2xl font-bold">All Users</h1>
            </div>
          </div>

          <div className="hidden rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-2 text-sm text-amber-400 sm:block">
            Total Users: {users.length}
          </div>
        </header>

        {/* Main */}
        <main className="p-5 md:p-8">
          <div className="mb-7">
            <h2 className="text-2xl font-bold">User Management</h2>
            <p className="mt-2 text-sm text-gray-400">
              View all registered users on the DevFlow AI platform.
            </p>
          </div>

          {/* Search */}
          <div className="mb-6 rounded-xl border border-[#493522] bg-[#211912] p-4">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search users by name or email..."
              className="w-full rounded-lg border border-[#55412e] bg-[#17120f] px-4 py-3 text-white outline-none placeholder:text-gray-500 focus:border-amber-500"
            />
          </div>

          {/* Loading */}
          {loading && (
            <div className="rounded-xl border border-[#493522] bg-[#211912] p-10 text-center text-amber-400">
              Loading users...
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-5 text-red-400">
              {error}
            </div>
          )}

          {/* Users Table */}
          {!loading && !error && (
            <div className="overflow-hidden rounded-2xl border border-[#493522] bg-[#211912]">
              <div className="flex items-center justify-between border-b border-[#493522] p-5">
                <h3 className="font-bold">Registered Users</h3>

                <span className="text-sm text-amber-400">
                  {filteredUsers.length} Users
                </span>
              </div>

              {filteredUsers.length === 0 ? (
                <div className="p-12 text-center">
                  <p className="text-gray-400">
                    {search ? "No users match your search." : "No users found."}
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead className="bg-[#17120f] text-xs uppercase tracking-wider text-amber-500">
                      <tr>
                        <th className="px-6 py-4">User</th>
                        <th className="px-6 py-4">Email</th>
                        <th className="px-6 py-4">Joined</th>
                        <th className="px-6 py-4">Account</th>
                      </tr>
                    </thead>

                    <tbody>
                      {filteredUsers.map((user) => (
                        <tr
                          key={user._id}
                          className="border-t border-[#493522] transition hover:bg-[#2a2017]"
                        >
                          <td className="px-6 py-5">
                            <div className="flex items-center gap-3">
                              <div className="flex h-10 w-10 items-center justify-center rounded-full border border-amber-500/30 bg-amber-500/10 font-bold text-amber-400">
                                {user.name?.charAt(0)?.toUpperCase() || "U"}
                              </div>

                              <span className="font-semibold">
                                {user.name || "Unknown"}
                              </span>
                            </div>
                          </td>

                          <td className="px-6 py-5 text-sm text-gray-400">
                            {user.email}
                          </td>

                          <td className="px-6 py-5 text-sm text-gray-400">
                            {user.createdAt
                              ? new Date(user.createdAt).toLocaleDateString()
                              : "N/A"}
                          </td>

                          <td className="px-6 py-5">
                            <span className="rounded-full bg-green-500/10 px-3 py-1 text-xs font-medium text-green-400">
                              Registered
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

export default OwnerUsers;
