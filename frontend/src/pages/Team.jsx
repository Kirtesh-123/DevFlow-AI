import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

import { useAuth } from "../context/AuthContext";
import Sidebar from "../components/dashboard/Sidebar";
import Header from "../components/dashboard/Header";

const API_URL = "https://devflow-ai-6oe8.onrender.com/api";

function Team() {
  const navigate = useNavigate();
  const { user, token, logout } = useAuth();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [projects, setProjects] = useState([]);
  const [teamMembers, setTeamMembers] = useState([]);

  const [selectedProjectId, setSelectedProjectId] = useState("");
  const [email, setEmail] = useState("");
  const [selectedRole, setSelectedRole] = useState("Member");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [removingId, setRemovingId] = useState("");

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const authHeaders = {
    Authorization: `Bearer ${token}`,
  };

  // Only owners and co-owners can manage projects
  const manageableProjects = projects.filter((project) => {
    if (project.userRole === "Primary Owner") return true;
    if (project.userRole === "Co-Owner") return true;

    return false;
  });

  // Get member ID
  const getUserId = (member) => {
    if (!member) return "";

    if (member._id) {
      return member._id.toString();
    }

    return member.toString();
  };

  // Logout user
  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  // Handle unauthorized API requests
  const handleUnauthorized = (error) => {
    if (error.response?.status === 401) {
      logout();
      navigate("/login");
      return true;
    }

    return false;
  };

  // Fetch projects and their team members
  const fetchTeam = async () => {
    try {
      setLoading(true);
      setError("");

      const projectResponse = await axios.get(`${API_URL}/projects`, {
        headers: authHeaders,
      });

      const projectList = projectResponse.data.projects || [];

      setProjects(projectList);

      if (projectList.length === 0) {
        setTeamMembers([]);
        setSelectedProjectId("");
        return;
      }

      const availableProjects = projectList.filter((project) => {
        if (project.userRole === "Primary Owner") return true;
        if (project.userRole === "Co-Owner") return true;

        return false;
      });

      let projectForSelection = projectList;

      if (availableProjects.length > 0) {
        projectForSelection = availableProjects;
      }

      const selectedProjectExists = projectForSelection.some(
        (project) => project._id === selectedProjectId,
      );

      if (!selectedProjectId || !selectedProjectExists) {
        setSelectedProjectId(projectForSelection[0]._id);
      }

      const memberResults = await Promise.allSettled(
        projectList.map((project) =>
          axios.get(`${API_URL}/projects/${project._id}/members`, {
            headers: authHeaders,
          }),
        ),
      );

      const allMembers = [];
      let failedRequests = 0;

      memberResults.forEach((result, index) => {
        if (result.status === "rejected") {
          failedRequests++;
          return;
        }

        const projectData = result.value.data;
        const project = projectList[index];

        const commonData = {
          projectId: project._id,
          projectName: project.name,
          projectRole: project.userRole,
        };

        // Add Primary Owner
        if (projectData.owner) {
          allMembers.push({
            ...projectData.owner,
            role: "Primary Owner",
            ...commonData,
          });
        }

        // Add Co-Owners
        const coOwners = projectData.coOwners || [];

        coOwners.forEach((member) => {
          allMembers.push({
            ...member,
            role: "Co-Owner",
            ...commonData,
          });
        });

        // Add normal Members
        const members = projectData.members || [];

        members.forEach((member) => {
          allMembers.push({
            ...member,
            role: "Member",
            ...commonData,
          });
        });
      });

      setTeamMembers(allMembers);

      if (failedRequests > 0 && allMembers.length === 0) {
        setError("Unable to load team members. Please refresh the page.");
      } else if (failedRequests > 0) {
        setError("Some project team details could not be loaded.");
      }
    } catch (error) {
      if (!handleUnauthorized(error)) {
        const errorMessage =
          error.response?.data?.message || "Unable to load team members.";

        setError(errorMessage);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchTeam();
    }
  }, [token]);

  // Add a new team member
  const handleAddMember = async (e) => {
    e.preventDefault();

    const selectedProject = projects.find(
      (project) => project._id === selectedProjectId,
    );

    if (!selectedProjectId || !email.trim()) {
      setError("Please select a project and enter an email.");
      return;
    }

    if (
      selectedProject?.userRole !== "Primary Owner" &&
      selectedProject?.userRole !== "Co-Owner"
    ) {
      setError("You are not authorized to manage this project.");
      return;
    }

    if (
      selectedRole === "Co-Owner" &&
      selectedProject.userRole !== "Primary Owner"
    ) {
      setError("Only the Primary Owner can appoint a Co-Owner.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setMessage("");

      let endpoint = `${API_URL}/projects/${selectedProjectId}/members`;

      if (selectedRole === "Co-Owner") {
        endpoint = `${API_URL}/projects/${selectedProjectId}/co-owners`;
      }

      const response = await axios.post(
        endpoint,
        { email: email.trim() },
        { headers: authHeaders },
      );

      setMessage(
        response.data.message || `${selectedRole} added successfully.`,
      );

      setEmail("");
      setSelectedRole("Member");

      await fetchTeam();
    } catch (error) {
      if (!handleUnauthorized(error)) {
        const errorMessage =
          error.response?.data?.message || "Unable to add team member.";

        setError(errorMessage);
      }
    } finally {
      setSaving(false);
    }
  };

  // Remove a team member
  const handleRemoveMember = async (member) => {
    if (
      member.projectRole !== "Primary Owner" &&
      member.projectRole !== "Co-Owner"
    ) {
      setError("You are not authorized to remove this member.");
      return;
    }

    if (member.role === "Primary Owner") {
      setError("Primary Owner cannot be removed.");
      return;
    }

    const confirmed = window.confirm(
      `Remove ${member.name} from ${member.projectName}?`,
    );

    if (!confirmed) return;

    try {
      const memberId = getUserId(member);

      setRemovingId(memberId);
      setError("");
      setMessage("");

      const response = await axios.delete(
        `${API_URL}/projects/${member.projectId}/members/${memberId}`,
        { headers: authHeaders },
      );

      setMessage(response.data.message || "Member removed successfully.");

      await fetchTeam();
    } catch (error) {
      if (!handleUnauthorized(error)) {
        const errorMessage =
          error.response?.data?.message || "Unable to remove member.";

        setError(errorMessage);
      }
    } finally {
      setRemovingId("");
    }
  };

  // Change Co-Owner into normal Member
  const handleDemoteCoOwner = async (member) => {
    if (member.projectRole !== "Primary Owner") {
      setError("Only the Primary Owner can change Co-Owner roles.");
      return;
    }

    if (member.role !== "Co-Owner") return;

    const confirmed = window.confirm(
      `Change ${member.name} from Co-Owner to Member?`,
    );

    if (!confirmed) return;

    try {
      const memberId = getUserId(member);

      setRemovingId(memberId);
      setError("");
      setMessage("");

      const response = await axios.delete(
        `${API_URL}/projects/${member.projectId}/co-owners/${memberId}`,
        { headers: authHeaders },
      );

      setMessage(
        response.data.message || "Co-Owner changed to Member successfully.",
      );

      await fetchTeam();
    } catch (error) {
      if (!handleUnauthorized(error)) {
        const errorMessage =
          error.response?.data?.message || "Unable to change Co-Owner role.";

        setError(errorMessage);
      }
    } finally {
      setRemovingId("");
    }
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
          title="Team Management"
          userName={user?.name}
          onLogout={handleLogout}
          onMenuClick={() => setSidebarOpen(true)}
          guideKey="team"
        />

        <main className="p-4 sm:p-6 lg:p-8">
          <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h1 className="text-2xl font-bold text-[#392B23]">Your Team</h1>
              <p className="mt-2 text-sm text-[#998D83]">
                Manage project members and team permissions.
              </p>
            </div>

            <button
              onClick={fetchTeam}
              disabled={loading}
              className="cursor-pointer rounded-xl border border-[#E8DDD3] bg-white px-4 py-3 text-sm font-semibold text-[#72523D] hover:bg-[#F5EEE8] disabled:opacity-50"
            >
              ↻ Refresh
            </button>
          </div>

          {message && (
            <div className="mb-5 flex items-center justify-between rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
              <span>{message}</span>
              <button className="cursor-pointer" onClick={() => setMessage("")}>
                ×
              </button>
            </div>
          )}

          {error && (
            <div className="mb-5 flex items-center justify-between rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              <span>{error}</span>
              <button className="cursor-pointer" onClick={() => setError("")}>
                ×
              </button>
            </div>
          )}

          {!loading && manageableProjects.length > 0 && (
            <div className="mb-7 rounded-2xl border border-[#EEE7E0] bg-white p-5 shadow-sm sm:p-6">
              <div className="mb-5">
                <h2 className="text-lg font-bold text-[#392B23]">
                  Add Team Member
                </h2>
                <p className="mt-1 text-sm text-[#998D83]">
                  Add an existing registered user as a Member or Co-Owner.
                </p>
              </div>

              <form
                onSubmit={handleAddMember}
                className="grid gap-4 md:grid-cols-2 xl:grid-cols-4"
              >
                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#49392F]">
                    Select Project
                  </label>

                  <select
                    value={selectedProjectId}
                    onChange={(e) => setSelectedProjectId(e.target.value)}
                    required
                    className="w-full rounded-xl border border-[#E8DDD3] bg-white px-4 py-3 text-sm outline-none focus:border-[#A87956]"
                  >
                    {manageableProjects.map((project) => (
                      <option key={project._id} value={project._id}>
                        {project.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#49392F]">
                    User Email
                  </label>

                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter registered user email"
                    required
                    className="w-full rounded-xl border border-[#E8DDD3] px-4 py-3 text-sm outline-none focus:border-[#A87956]"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-[#49392F]">
                    Assign Role
                  </label>

                  <select
                    value={selectedRole}
                    onChange={(e) => setSelectedRole(e.target.value)}
                    className="w-full rounded-xl border border-[#E8DDD3] bg-white px-4 py-3 text-sm outline-none focus:border-[#A87956]"
                  >
                    <option value="Member">Member</option>

                    {projects.find(
                      (project) => project._id === selectedProjectId,
                    )?.userRole === "Primary Owner" && (
                      <option value="Co-Owner">Co-Owner</option>
                    )}
                  </select>
                </div>

                <div className="flex items-end">
                  <button
                    type="submit"
                    disabled={saving}
                    className="cursor-pointer w-full rounded-xl bg-[#8B5E3C] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#5C3B28] disabled:opacity-50"
                  >
                    {saving ? "Adding..." : "+ Add User"}
                  </button>
                </div>
              </form>

              <p className="mt-4 text-xs text-[#998D83]">
                Only the Primary Owner can appoint or downgrade Co-Owners.
              </p>
            </div>
          )}

          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-[#392B23]">Team Members</h2>
              <p className="mt-1 text-sm text-[#998D83]">
                People listed separately for each project.
              </p>
            </div>

            <span className="rounded-full bg-[#F3EBE5] px-3 py-1 text-sm font-semibold text-[#8B5E3C]">
              {teamMembers.length} entries
            </span>
          </div>

          {loading ? (
            <div className="rounded-2xl border border-[#EEE7E0] bg-white p-12 text-center">
              <p className="font-medium text-[#8B5E3C]">
                Loading team members...
              </p>
            </div>
          ) : projects.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#D8C7B9] bg-white px-6 py-16 text-center">
              <div className="mb-4 text-4xl">♧</div>

              <h2 className="text-xl font-bold text-[#392B23]">
                No Projects Yet
              </h2>

              <p className="mt-2 text-sm text-[#998D83]">
                Join a project first to view its team.
              </p>

              <button
                onClick={() => navigate("/projects")}
                className="cursor-pointer mt-5 rounded-xl bg-[#8B5E3C] px-5 py-3 text-sm font-semibold text-white hover:bg-[#5C3B28]"
              >
                Go to Projects
              </button>
            </div>
          ) : teamMembers.length === 0 ? (
            <div className="rounded-2xl border border-[#EEE7E0] bg-white p-12 text-center">
              <h2 className="text-lg font-bold text-[#392B23]">
                No Team Members
              </h2>
              <p className="mt-2 text-sm text-[#998D83]">
                No team information is available yet.
              </p>
            </div>
          ) : (
            <div className="overflow-hidden rounded-2xl border border-[#EEE7E0] bg-white shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[750px] text-left">
                  <thead className="bg-[#FAF7F4]">
                    <tr className="text-xs uppercase tracking-wide text-[#998D83]">
                      <th className="px-5 py-4 font-semibold">User</th>
                      <th className="px-5 py-4 font-semibold">Email</th>
                      <th className="px-5 py-4 font-semibold">Project</th>
                      <th className="px-5 py-4 font-semibold">Role</th>
                      <th className="px-5 py-4 text-right font-semibold">
                        Actions
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {teamMembers.map((member, index) => (
                      <tr
                        key={`${member.projectId}-${getUserId(member)}-${index}`}
                        className="border-t border-[#F1EAE3]"
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F3E9DF] font-bold text-[#8B5E3C]">
                              {(member.name || "U").charAt(0).toUpperCase()}
                            </div>

                            <span className="font-semibold text-[#49392F]">
                              {member.name}
                            </span>
                          </div>
                        </td>

                        <td className="px-5 py-4 text-sm text-[#81746A]">
                          {member.email}
                        </td>

                        <td className="px-5 py-4 text-sm font-medium text-[#49392F]">
                          {member.projectName}
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${
                              member.role === "Primary Owner"
                                ? "bg-[#EDE1D5] text-[#654027]"
                                : member.role === "Co-Owner"
                                  ? "bg-[#F3E6C9] text-[#85601C]"
                                  : "bg-[#F3EBE5] text-[#8B5E3C]"
                            }`}
                          >
                            {member.role}
                          </span>
                        </td>

                        <td className="px-5 py-4 text-right">
                          {member.role === "Primary Owner" ? (
                            <span className="text-xs font-semibold text-[#8B5E3C]">
                              Protected
                            </span>
                          ) : member.role === "Co-Owner" &&
                            member.projectRole === "Primary Owner" ? (
                            <div className="flex justify-end gap-2">
                              <button
                                onClick={() => handleDemoteCoOwner(member)}
                                disabled={removingId === getUserId(member)}
                                className="cursor-pointer rounded-lg border border-[#E8DDD3] px-3 py-2 text-xs font-semibold text-[#72523D] hover:bg-[#F5EEE8] disabled:opacity-50"
                              >
                                {removingId === getUserId(member)
                                  ? "Updating..."
                                  : "Make Member"}
                              </button>

                              <button
                                onClick={() => handleRemoveMember(member)}
                                disabled={removingId === getUserId(member)}
                                className="cursor-pointer rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                              >
                                Remove
                              </button>
                            </div>
                          ) : member.role === "Member" &&
                            (member.projectRole === "Primary Owner" ||
                              member.projectRole === "Co-Owner") ? (
                            <button
                              onClick={() => handleRemoveMember(member)}
                              disabled={removingId === getUserId(member)}
                              className="cursor-pointer rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                            >
                              {removingId === getUserId(member)
                                ? "Removing..."
                                : "Remove"}
                            </button>
                          ) : (
                            <span className="text-xs text-[#A3978D]">
                              View Only
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default Team;
