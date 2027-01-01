import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Legend,
  BarChart,
  Bar,
} from "recharts";

import { useAuth } from "../context/AuthContext";
import Sidebar from "../components/dashboard/Sidebar";
import Header from "../components/dashboard/Header";

const API_URL = "https://devflow-ai-6oe8.onrender.com/api";

const COLORS = {
  green: "#16834A",
  greenLight: "#EAF7EF",
  red: "#C43D36",
  redLight: "#FFF0EE",
  amber: "#C18422",
  amberLight: "#FFF7E8",
  brown: "#8B5E3C",
  brownDark: "#39291F",
  brownLight: "#F5EDE5",
  text: "#392B23",
  muted: "#96877B",
  border: "#EEE5DC",
  background: "#FAF8F5",
};

const STATUS_COLORS = {
  Todo: COLORS.amber,
  "In Progress": COLORS.brown,
  Completed: COLORS.green,
};

// Number ko Indian format mein convert karta hai
const formatNumber = (value) => {
  return Number(value || 0).toLocaleString("en-IN");
};

// Date ko readable format mein convert karta hai
const formatDate = (date) => {
  if (!date) {
    return "Not set";
  }

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Not set";
  }

  return parsedDate.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

// Project health ke according colors return karta hai
const getProjectHealthColor = (health) => {
  if (health === "At Risk") {
    return {
      text: "text-[#C43D36]",
      bg: "bg-[#FFF0EE]",
      border: "border-[#F5D0CC]",
      bar: "bg-[#C43D36]",
    };
  }

  if (health === "Needs Attention") {
    return {
      text: "text-[#B7791F]",
      bg: "bg-[#FFF7E8]",
      border: "border-[#F1DFC0]",
      bar: "bg-[#C18422]",
    };
  }

  if (health === "On Track") {
    return {
      text: "text-[#16834A]",
      bg: "bg-[#EAF7EF]",
      border: "border-[#CDEBD8]",
      bar: "bg-[#16834A]",
    };
  }

  return {
    text: "text-[#82766C]",
    bg: "bg-[#F3F0ED]",
    border: "border-[#E8E0D9]",
    bar: "bg-[#A69A90]",
  };
};

// ======================================
// REUSABLE COMPONENTS
// ======================================

function ProgressRing({ value = 0, size = 112 }) {
  const percentage = Math.min(100, Math.max(0, Number(value) || 0));
  const radius = 43;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percentage / 100) * circumference;

  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
        <circle
          cx="50"
          cy="50"
          r={radius}
          fill="none"
          stroke="#FFFFFF"
          strokeOpacity="0.13"
          strokeWidth="9"
        />

        <circle
          cx="50"
          cy="50"
          r={radius}
          fill="none"
          stroke="#70D69A"
          strokeWidth="9"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-all duration-1000"
        />
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-2xl font-extrabold text-white">
          {percentage}%
        </span>

        <span className="mt-0.5 text-[9px] font-bold uppercase tracking-widest text-white/60">
          Complete
        </span>
      </div>
    </div>
  );
}

function MetricCard({ title, value, subtitle, icon, tone = "brown" }) {
  const tones = {
    green: {
      iconBg: "bg-[#EAF7EF]",
      iconText: "text-[#16834A]",
      line: "bg-[#16834A]",
      glow: "group-hover:shadow-[0_14px_35px_rgba(22,131,74,0.10)]",
    },
    red: {
      iconBg: "bg-[#FFF0EE]",
      iconText: "text-[#C43D36]",
      line: "bg-[#C43D36]",
      glow: "group-hover:shadow-[0_14px_35px_rgba(196,61,54,0.10)]",
    },
    amber: {
      iconBg: "bg-[#FFF7E8]",
      iconText: "text-[#B7791F]",
      line: "bg-[#C18422]",
      glow: "group-hover:shadow-[0_14px_35px_rgba(193,132,34,0.10)]",
    },
    brown: {
      iconBg: "bg-[#F5EDE5]",
      iconText: "text-[#8B5E3C]",
      line: "bg-[#8B5E3C]",
      glow: "group-hover:shadow-[0_14px_35px_rgba(139,94,60,0.10)]",
    },
  };

  const style = tones[tone] || tones.brown;

  return (
    <div
      className={`group relative overflow-hidden rounded-[1.5rem] border border-[#EEE5DC] bg-white p-5 shadow-[0_4px_18px_rgba(60,42,28,0.035)] transition-all duration-300 hover:-translate-y-1 ${style.glow}`}
    >
      <div className={`absolute left-0 top-0 h-full w-[3px] ${style.line}`} />

      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#A0958B]">
            {title}
          </p>

          <p className="mt-3 text-3xl font-extrabold tracking-tight text-[#392B23]">
            {value}
          </p>

          <p className="mt-2 text-xs leading-5 text-[#A0958B]">{subtitle}</p>
        </div>

        <div
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-xl transition-transform duration-300 group-hover:scale-110 ${style.iconBg} ${style.iconText}`}
        >
          {icon}
        </div>
      </div>
    </div>
  );
}

function Section({ title, description, children, action, icon }) {
  return (
    <section className="min-w-0 rounded-[1.6rem] border border-[#EEE5DC] bg-white p-5 shadow-[0_4px_20px_rgba(60,42,28,0.035)] sm:p-6">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          {icon && (
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F5EDE5] text-lg text-[#8B5E3C]">
              {icon}
            </div>
          )}

          <div>
            <h2 className="text-base font-extrabold tracking-tight text-[#392B23] sm:text-lg">
              {title}
            </h2>

            {description && (
              <p className="mt-1 text-xs leading-5 text-[#A0958B] sm:text-sm">
                {description}
              </p>
            )}
          </div>
        </div>

        {action}
      </div>

      {children}
    </section>
  );
}

function EmptyState({ title, description }) {
  return (
    <div className="flex min-h-48 flex-col items-center justify-center rounded-2xl border border-dashed border-[#E9DED3] bg-[#FCFAF7] px-5 py-8 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F3E9DF] text-2xl text-[#8B5E3C]">
        ◈
      </div>

      <h3 className="mt-4 font-bold text-[#59483C]">{title}</h3>

      <p className="mt-2 max-w-sm text-sm leading-6 text-[#A0958B]">
        {description}
      </p>
    </div>
  );
}

function StatusBadge({ value }) {
  const styles = {
    "On Track": "bg-[#EAF7EF] text-[#16834A]",
    "Needs Attention": "bg-[#FFF7E8] text-[#B7791F]",
    "At Risk": "bg-[#FFF0EE] text-[#C43D36]",
    "Insufficient Data": "bg-[#F3F0ED] text-[#82766C]",
    Planning: "bg-[#F5EDE5] text-[#8B5E3C]",
    "In Progress": "bg-[#F5EDE5] text-[#8B5E3C]",
    Completed: "bg-[#EAF7EF] text-[#16834A]",
    "On Hold": "bg-[#F3F0ED] text-[#82766C]",
    Todo: "bg-[#FFF7E8] text-[#B7791F]",
  };

  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-3 py-1.5 text-[11px] font-bold ${styles[value] || "bg-[#F5EDE5] text-[#8B5E3C]"}`}
    >
      {value || "Unknown"}
    </span>
  );
}

function InsightCard({ insight, index }) {
  const styles = {
    danger: {
      border: "border-[#F3D0CC]",
      background: "bg-[#FFF7F6]",
      iconBackground: "bg-[#FFE5E1]",
      iconColor: "text-[#C43D36]",
      icon: "!",
      label: "HIGH PRIORITY",
      labelColor: "text-[#C43D36]",
    },
    warning: {
      border: "border-[#F0DFC0]",
      background: "bg-[#FFFCF5]",
      iconBackground: "bg-[#FFF0D4]",
      iconColor: "text-[#B7791F]",
      icon: "⚑",
      label: "ATTENTION",
      labelColor: "text-[#B7791F]",
    },
    info: {
      border: "border-[#E8DDD2]",
      background: "bg-[#FCFAF7]",
      iconBackground: "bg-[#F1E8DF]",
      iconColor: "text-[#8B5E3C]",
      icon: "i",
      label: "INSIGHT",
      labelColor: "text-[#8B5E3C]",
    },
    success: {
      border: "border-[#CDEBD8]",
      background: "bg-[#F4FBF6]",
      iconBackground: "bg-[#DDF5E5]",
      iconColor: "text-[#16834A]",
      icon: "✓",
      label: "POSITIVE",
      labelColor: "text-[#16834A]",
    },
  };

  const style = styles[insight.type] || styles.info;

  return (
    <article
      className={`rounded-[1.4rem] border p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_12px_25px_rgba(60,42,28,0.06)] ${style.border} ${style.background}`}
    >
      <div className="flex items-start gap-3">
        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-lg font-extrabold ${style.iconBackground} ${style.iconColor}`}
        >
          {style.icon}
        </div>

        <div className="min-w-0 flex-1">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <span
              className={`text-[9px] font-extrabold tracking-[0.13em] ${style.labelColor}`}
            >
              {style.label}
            </span>

            <span className="text-[10px] font-medium text-[#B2A69C]">
              #{String(index + 1).padStart(2, "0")}
            </span>
          </div>

          <h3 className="font-extrabold text-[#49392F]">{insight.title}</h3>

          {insight.projectName && (
            <p className="mt-1 text-xs font-semibold text-[#9A7658]">
              {insight.projectName}
            </p>
          )}

          <p className="mt-2 text-sm leading-6 text-[#81746A]">
            {insight.description}
          </p>
        </div>
      </div>

      {insight.metric && (
        <div className="mt-4 inline-flex items-center gap-2 rounded-lg border border-white bg-white/80 px-3 py-2">
          <span className="text-xs text-[#928479]">{insight.metric.label}</span>

          <span className="text-sm font-extrabold text-[#49392F]">
            {insight.metric.value}
          </span>
        </div>
      )}

      <div className="mt-4 rounded-xl border border-white/80 bg-white/80 p-3">
        <p className="text-[9px] font-extrabold uppercase tracking-[0.13em] text-[#9A7658]">
          Recommended Action
        </p>

        <p className="mt-1 text-sm leading-6 text-[#59483C]">
          {insight.recommendation}
        </p>
      </div>
    </article>
  );
}

// ======================================
// MAIN ANALYTICS PAGE
// ======================================

export default function Analytics() {
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();

  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [projects, setProjects] = useState([]);
  const [projectId, setProjectId] = useState("");
  const [memberId, setMemberId] = useState("");
  const [range, setRange] = useState("30d");

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  const headers = {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };

  // Logout
  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  // ==================================
  // LOAD ACCESSIBLE PROJECTS
  // ==================================

  useEffect(() => {
    let isMounted = true;

    const loadProjects = async () => {
      try {
        const response = await axios.get(`${API_URL}/projects`, {
          headers,
        });

        let projectList = [];

        if (Array.isArray(response.data)) {
          projectList = response.data;
        } else {
          projectList = response.data.projects || [];
        }

        if (isMounted) {
          setProjects(projectList);
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err.response?.data?.message || "Projects load nahi ho sake.",
          );
        }
      }
    };

    if (token) {
      loadProjects();
    }

    return () => {
      isMounted = false;
    };
  }, [token]);

  // ==================================
  // LOAD ANALYTICS DATA
  // ==================================

  useEffect(() => {
    let isMounted = true;

    const loadAnalytics = async () => {
      if (!token) {
        return;
      }

      setLoading(true);
      setError("");

      try {
        const params = new URLSearchParams();

        params.append("range", range);

        if (projectId) {
          params.append("projectId", projectId);
        }

        if (memberId) {
          params.append("memberId", memberId);
        }

        const response = await axios.get(
          `${API_URL}/analytics/overview?${params.toString()}`,
          { headers },
        );

        if (isMounted) {
          setData(response.data);
        }
      } catch (err) {
        if (isMounted) {
          setData(null);

          const message =
            err.response?.data?.message || "Analytics data load nahi ho saka.";

          setError(message);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadAnalytics();

    return () => {
      isMounted = false;
    };
  }, [token, range, projectId, memberId, refreshKey]);

  // ==================================
  // CSV EXPORT
  // ==================================

  const exportCSV = () => {
    if (!data) {
      return;
    }

    const rows = [
      ["DEVFLOW AI - ANALYTICS REPORT"],
      ["Generated At", new Date().toLocaleString("en-IN")],
      ["Selected Range", range],
      [],
      ["OVERVIEW"],
      ["Metric", "Value"],
      ["Total Projects", data.overview?.totalProjects || 0],
      ["Total Tasks", data.overview?.totalTasks || 0],
      ["Completed Tasks", data.overview?.completedTasks || 0],
      ["Pending Tasks", data.overview?.pendingTasks || 0],
      ["In Progress Tasks", data.overview?.inProgressTasks || 0],
      ["Overdue Tasks", data.overview?.overdueTasks || 0],
      ["Completion Rate", `${data.overview?.completionRate || 0}%`],
      [],
      ["TEAM WORKLOAD"],
      [
        "Member",
        "Role",
        "Assigned",
        "Completed",
        "In Progress",
        "Todo",
        "Overdue",
      ],
      ...(data.teamWorkload?.members || []).map((member) => [
        member.name,
        member.role,
        member.totalAssigned,
        member.completed,
        member.inProgress,
        member.todo,
        member.overdue,
      ]),
      [],
      ["PROJECT HEALTH"],
      [
        "Project",
        "Status",
        "Total Tasks",
        "Completed",
        "Pending",
        "Overdue",
        "Completion %",
        "Health",
      ],
      ...(data.projectHealth || []).map((project) => [
        project.name,
        project.status,
        project.totalTasks,
        project.completed,
        project.pending,
        project.overdue,
        `${project.completionRate}%`,
        project.health,
      ]),
    ];

    const csvContent = rows
      .map((row) => {
        return row
          .map((value) => {
            const safeValue = String(value ?? "").replace(/"/g, '""');

            return `"${safeValue}"`;
          })
          .join(",");
      })
      .join("\n");

    const blob = new Blob(["\uFEFF" + csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `devflow-analytics-${range}.csv`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  };

  // ==================================
  // REFRESH
  // ==================================

  const refreshAnalytics = () => {
    setRefreshKey(refreshKey + 1);
  };

  // ==================================
  // DERIVED DATA
  // ==================================

  const statusData = data?.taskStatus || [];

  const productivityData = (data?.productivity?.data || []).map((item) => {
    const date = new Date(`${item.date}T00:00:00`);

    return {
      ...item,
      label: date.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
      }),
    };
  });

  const teamData = data?.teamWorkload?.members || [];
  const projectData = data?.projectHealth || [];
  const overview = data?.overview || {};

  const hasTasks = (overview.totalTasks || 0) > 0;

  const totalAssigned = teamData.reduce((total, member) => {
    return total + (member.totalAssigned || 0);
  }, 0);

  const completionRate = Number(overview.completionRate || 0);

  // ==================================
  // PAGE UI
  // ==================================

  return (
    <div className="flex min-h-screen bg-[#FAF8F5] text-[#30251E]">
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onLogout={handleLogout}
      />

      <main className="min-w-0 flex-1 px-3 py-4 sm:px-5 md:px-8">
        <Header
          title="Advanced Analytics"
          userName={user?.name}
          onLogout={handleLogout}
          onMenuClick={() => setSidebarOpen(true)}
          guideKey="analytics"
        />

        <div className="mx-auto mt-7 max-w-[1500px] space-y-6">
          {/* PREMIUM HERO */}

          <section className="relative overflow-hidden rounded-[2rem] bg-[#39291F] p-6 shadow-[0_15px_45px_rgba(57,41,31,0.15)] sm:p-9">
            <div className="pointer-events-none absolute -right-20 -top-28 h-80 w-80 rounded-full border-[45px] border-white/[0.035]" />

            <div className="pointer-events-none absolute -bottom-32 right-48 h-72 w-72 rounded-full bg-[#B58A68]/20 blur-[90px]" />

            <div className="pointer-events-none absolute right-0 top-0 h-full w-1/2 bg-gradient-to-l from-[#8B5E3C]/10 to-transparent" />

            <div className="relative z-10 flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
              <div className="max-w-2xl">
                <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.07] px-3 py-1.5 text-[10px] font-bold tracking-[0.16em] text-[#E4C4A7]">
                  <span className="h-2 w-2 rounded-full bg-[#70D69A] shadow-[0_0_10px_rgba(112,214,154,0.8)]" />
                  DEVFLOW INTELLIGENCE CENTER
                </div>

                <h1 className="mt-5 text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl lg:text-[2.8rem]">
                  Your workspace.
                  <span className="block text-[#D6AE8D]">
                    Measured intelligently.
                  </span>
                </h1>

                <p className="mt-4 max-w-xl text-sm leading-7 text-white/60 sm:text-base">
                  Get a clear picture of project performance, team productivity
                  and potential risks — powered by your actual workspace data.
                </p>

                <div className="mt-6 flex flex-wrap gap-3">
                  <div className="rounded-xl border border-white/10 bg-white/[0.07] px-4 py-3">
                    <p className="text-[9px] font-bold uppercase tracking-widest text-white/45">
                      Projects
                    </p>
                    <p className="mt-1 text-xl font-extrabold text-white">
                      {formatNumber(overview.totalProjects)}
                    </p>
                  </div>

                  <div className="rounded-xl border border-white/10 bg-white/[0.07] px-4 py-3">
                    <p className="text-[9px] font-bold uppercase tracking-widest text-white/45">
                      Tasks
                    </p>
                    <p className="mt-1 text-xl font-extrabold text-white">
                      {formatNumber(overview.totalTasks)}
                    </p>
                  </div>

                  <div className="rounded-xl border border-white/10 bg-white/[0.07] px-4 py-3">
                    <p className="text-[9px] font-bold uppercase tracking-widest text-white/45">
                      Team Members
                    </p>
                    <p className="mt-1 text-xl font-extrabold text-white">
                      {formatNumber(teamData.length)}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-5 rounded-[1.6rem] border border-white/10 bg-white/[0.07] p-5 backdrop-blur-sm sm:p-6 lg:min-w-[300px]">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-white/50">
                    Workspace Completion
                  </p>

                  <p className="mt-3 text-2xl font-extrabold text-white">
                    {completionRate}%
                  </p>

                  <p className="mt-1 text-xs text-white/50">
                    Overall task completion
                  </p>

                  <div className="mt-4 flex items-center gap-2 text-xs font-semibold text-[#80DDA4]">
                    <span className="h-2 w-2 rounded-full bg-[#70D69A]" />
                    Live database metrics
                  </div>
                </div>

                <ProgressRing value={completionRate} size={116} />
              </div>
            </div>

            <div className="relative z-10 mt-7 flex flex-wrap gap-3 border-t border-white/10 pt-5">
              <button
                onClick={refreshAnalytics}
                disabled={loading}
                className="cursor-pointer rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-sm font-bold text-white transition hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-50"
              >
                ↻ {loading ? "Refreshing..." : "Refresh Data"}
              </button>

              <button
                onClick={exportCSV}
                disabled={!data || loading}
                className="cursor-pointer rounded-xl bg-[#D6AE8D] px-5 py-3 text-sm font-extrabold text-[#39291F] shadow-lg transition hover:bg-[#E5C3A6] disabled:cursor-not-allowed disabled:opacity-50"
              >
                ↓ Export Analytics Report
              </button>
            </div>
          </section>

          {/* FILTERS */}

          <section className="rounded-[1.5rem] border border-[#EEE5DC] bg-white p-5 shadow-[0_4px_18px_rgba(60,42,28,0.025)] sm:p-6">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F5EDE5] text-lg text-[#8B5E3C]">
                  ⚙
                </div>

                <div>
                  <h2 className="font-extrabold text-[#49392F]">
                    Analytics Controls
                  </h2>

                  <p className="mt-1 text-xs text-[#A0958B]">
                    Refine the data displayed across your dashboard.
                  </p>
                </div>
              </div>

              <button
                onClick={() => {
                  setRange("30d");
                  setProjectId("");
                  setMemberId("");
                }}
                className="cursor-pointer rounded-lg px-3 py-2 text-xs font-bold text-[#8B5E3C] transition hover:bg-[#F5EDE5]"
              >
                ↺ Reset Filters
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              <div>
                <label className="mb-2 block text-[10px] font-extrabold tracking-[0.12em] text-[#928479]">
                  DATE RANGE
                </label>

                <select
                  value={range}
                  onChange={(e) => setRange(e.target.value)}
                  className="w-full cursor-pointer rounded-xl border border-[#E9DED3] bg-[#FCFAF7] px-4 py-3.5 text-sm font-semibold text-[#59483C] outline-none transition focus:border-[#8B5E3C] focus:ring-2 focus:ring-[#8B5E3C]/10"
                >
                  <option value="7d">Last 7 Days</option>
                  <option value="30d">Last 30 Days</option>
                  <option value="90d">Last 90 Days</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-[10px] font-extrabold tracking-[0.12em] text-[#928479]">
                  PROJECT
                </label>

                <select
                  value={projectId}
                  onChange={(e) => {
                    setProjectId(e.target.value);
                    setMemberId("");
                  }}
                  className="w-full cursor-pointer rounded-xl border border-[#E9DED3] bg-[#FCFAF7] px-4 py-3.5 text-sm font-semibold text-[#59483C] outline-none transition focus:border-[#8B5E3C] focus:ring-2 focus:ring-[#8B5E3C]/10"
                >
                  <option value="">All Accessible Projects</option>

                  {projects.map((project) => (
                    <option
                      key={project._id || project.id}
                      value={project._id || project.id}
                    >
                      {project.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-[10px] font-extrabold tracking-[0.12em] text-[#928479]">
                  TEAM MEMBER
                </label>

                <select
                  value={memberId}
                  onChange={(e) => setMemberId(e.target.value)}
                  className="w-full cursor-pointer rounded-xl border border-[#E9DED3] bg-[#FCFAF7] px-4 py-3.5 text-sm font-semibold text-[#59483C] outline-none transition focus:border-[#8B5E3C] focus:ring-2 focus:ring-[#8B5E3C]/10"
                >
                  <option value="">All Team Members</option>

                  {teamData.map((member) => (
                    <option key={member.id} value={member.id}>
                      {member.name} ({member.role})
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </section>

          {/* ERROR STATE */}

          {error && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#F3D0CC] bg-[#FFF7F6] p-4">
              <div>
                <p className="font-bold text-[#C43D36]">
                  Analytics could not be loaded
                </p>

                <p className="mt-1 text-sm text-[#A66B62]">{error}</p>
              </div>

              <button
                onClick={refreshAnalytics}
                className="cursor-pointer rounded-xl bg-[#C43D36] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#A92F29]"
              >
                Try Again
              </button>
            </div>
          )}

          {/* LOADING STATE */}

          {loading ? (
            <div className="rounded-[1.7rem] border border-[#EEE5DC] bg-white px-5 py-20 text-center shadow-sm">
              <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-[#EDE1D5] border-t-[#8B5E3C]" />

              <h3 className="mt-5 text-lg font-extrabold text-[#49392F]">
                Analyzing Your Workspace
              </h3>

              <p className="mt-2 text-sm text-[#A0958B]">
                Processing your live project and team data...
              </p>
            </div>
          ) : data ? (
            <>
              {/* KPI CARDS */}

              <section>
                <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
                  <div>
                    <p className="text-[10px] font-extrabold uppercase tracking-[0.15em] text-[#A58B75]">
                      PERFORMANCE OVERVIEW
                    </p>

                    <h2 className="mt-1 text-xl font-extrabold tracking-tight text-[#392B23]">
                      Workspace at a glance
                    </h2>

                    <p className="mt-1 text-xs text-[#A0958B]">
                      Task creation and completion metrics for {range}.
                    </p>
                  </div>

                  <span className="inline-flex items-center gap-2 rounded-full border border-[#D8EBDD] bg-[#F0FAF3] px-3 py-2 text-[10px] font-bold text-[#16834A]">
                    <span className="h-2 w-2 rounded-full bg-[#16834A]" />
                    LIVE METRICS
                  </span>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  <MetricCard
                    title="Total Projects"
                    value={formatNumber(overview.totalProjects)}
                    subtitle="Accessible workspace projects"
                    icon="▣"
                    tone="brown"
                  />

                  <MetricCard
                    title="Total Tasks"
                    value={formatNumber(overview.totalTasks)}
                    subtitle={`Created in ${range}`}
                    icon="☷"
                    tone="brown"
                  />

                  <MetricCard
                    title="Completed Tasks"
                    value={formatNumber(overview.completedTasks)}
                    subtitle="Successfully completed"
                    icon="✓"
                    tone="green"
                  />

                  <MetricCard
                    title="Pending Tasks"
                    value={formatNumber(overview.pendingTasks)}
                    subtitle="Waiting to get started"
                    icon="◷"
                    tone="amber"
                  />

                  <MetricCard
                    title="In Progress"
                    value={formatNumber(overview.inProgressTasks)}
                    subtitle="Currently being worked on"
                    icon="↗"
                    tone="brown"
                  />

                  <MetricCard
                    title="Overdue Tasks"
                    value={formatNumber(overview.overdueTasks)}
                    subtitle="Open tasks past their due date"
                    icon="!"
                    tone="red"
                  />

                  <MetricCard
                    title="Completion Rate"
                    value={`${completionRate}%`}
                    subtitle="Completed out of total tasks"
                    icon="◉"
                    tone="green"
                  />

                  <MetricCard
                    title="Unassigned Tasks"
                    value={formatNumber(data.teamWorkload?.unassignedCount)}
                    subtitle="Open tasks without an assignee"
                    icon="♧"
                    tone="amber"
                  />
                </div>
              </section>

              {/* STATUS + PRODUCTIVITY */}

              <section className="grid min-w-0 gap-5 xl:grid-cols-2">
                <Section
                  title="Task Status Distribution"
                  description="A visual breakdown of your current task statuses."
                  icon="◉"
                  action={
                    <span className="rounded-full bg-[#F5EDE5] px-3 py-1.5 text-[10px] font-bold text-[#8B5E3C]">
                      {formatNumber(overview.totalTasks)} TASKS
                    </span>
                  }
                >
                  {hasTasks ? (
                    <>
                      <div className="relative h-64 min-w-0">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={statusData}
                              dataKey="count"
                              nameKey="status"
                              cx="50%"
                              cy="50%"
                              innerRadius={68}
                              outerRadius={100}
                              paddingAngle={4}
                              stroke="none"
                            >
                              {statusData.map((item) => (
                                <Cell
                                  key={item.status}
                                  fill={
                                    STATUS_COLORS[item.status] || COLORS.brown
                                  }
                                />
                              ))}
                            </Pie>

                            <Tooltip
                              formatter={(value, name) => [value, name]}
                              contentStyle={{
                                borderRadius: "14px",
                                border: "1px solid #EEE5DC",
                                boxShadow: "0 8px 25px rgba(60,42,28,0.08)",
                                fontSize: "12px",
                              }}
                            />
                          </PieChart>
                        </ResponsiveContainer>

                        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                          <span className="text-3xl font-extrabold text-[#392B23]">
                            {formatNumber(overview.totalTasks)}
                          </span>

                          <span className="mt-1 text-[9px] font-bold uppercase tracking-widest text-[#A0958B]">
                            Total Tasks
                          </span>
                        </div>
                      </div>

                      <div className="mt-3 grid grid-cols-3 gap-2">
                        {statusData.map((item) => (
                          <div
                            key={item.status}
                            className="rounded-xl border border-[#F0EAE4] bg-[#FCFAF7] p-3 text-center transition hover:bg-white"
                          >
                            <div className="mb-2 flex items-center justify-center gap-1.5">
                              <span
                                className="h-2.5 w-2.5 rounded-full"
                                style={{
                                  backgroundColor:
                                    STATUS_COLORS[item.status] || COLORS.brown,
                                }}
                              />

                              <span className="text-[10px] font-semibold text-[#81746A]">
                                {item.status}
                              </span>
                            </div>

                            <p className="text-xl font-extrabold text-[#49392F]">
                              {formatNumber(item.count)}
                            </p>

                            <p className="mt-1 text-[10px] font-bold text-[#A0958B]">
                              {item.percentage}%
                            </p>
                          </div>
                        ))}
                      </div>
                    </>
                  ) : (
                    <EmptyState
                      title="No task data available"
                      description="Create tasks in your projects to see their status distribution."
                    />
                  )}
                </Section>

                <Section
                  title="Productivity Trend"
                  description="Task completions using their actual recorded completion dates."
                  icon="↗"
                  action={
                    <span className="rounded-full bg-[#EAF7EF] px-3 py-1.5 text-[10px] font-bold text-[#16834A]">
                      LAST {range.toUpperCase()}
                    </span>
                  }
                >
                  {data.productivity?.historicalDataAvailable ? (
                    <>
                      <div className="mb-4 flex items-center justify-between rounded-xl border border-[#DCEFE2] bg-[#F3FAF5] p-4">
                        <div>
                          <p className="text-[10px] font-bold uppercase tracking-wider text-[#6D9A7C]">
                            Recorded Completions
                          </p>

                          <p className="mt-1 text-2xl font-extrabold text-[#16834A]">
                            {formatNumber(data.productivity.totalCompleted)}
                          </p>
                        </div>

                        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#DDF3E5] text-xl text-[#16834A]">
                          ✓
                        </div>
                      </div>

                      <div className="h-64 min-w-0">
                        <ResponsiveContainer width="100%" height="100%">
                          <LineChart
                            data={productivityData}
                            margin={{
                              top: 8,
                              right: 8,
                              left: -18,
                              bottom: 5,
                            }}
                          >
                            <CartesianGrid
                              stroke="#F0E9E2"
                              strokeDasharray="4 4"
                              vertical={false}
                            />

                            <XAxis
                              dataKey="label"
                              tick={{
                                fill: "#A0958B",
                                fontSize: 10,
                              }}
                              axisLine={false}
                              tickLine={false}
                              minTickGap={12}
                            />

                            <YAxis
                              allowDecimals={false}
                              tick={{
                                fill: "#A0958B",
                                fontSize: 10,
                              }}
                              axisLine={false}
                              tickLine={false}
                            />

                            <Tooltip
                              contentStyle={{
                                borderRadius: "14px",
                                border: "1px solid #DCEFE2",
                                boxShadow: "0 8px 25px rgba(60,42,28,0.08)",
                                fontSize: "12px",
                              }}
                            />

                            <Line
                              type="monotone"
                              dataKey="completed"
                              name="Completed Tasks"
                              stroke={COLORS.green}
                              strokeWidth={3}
                              dot={{
                                r: 3,
                                fill: COLORS.green,
                                strokeWidth: 0,
                              }}
                              activeDot={{
                                r: 7,
                                fill: COLORS.green,
                                stroke: "#FFFFFF",
                                strokeWidth: 3,
                              }}
                            />
                          </LineChart>
                        </ResponsiveContainer>
                      </div>
                    </>
                  ) : (
                    <EmptyState
                      title="Completion history is not available yet"
                      description="New task completions will appear here when their actual completion dates are recorded. Older tasks without completion dates are not given fabricated history."
                    />
                  )}
                </Section>
              </section>

              {/* TEAM WORKLOAD */}

              <Section
                title="Team Workload Intelligence"
                description="Understand task distribution, contribution and workload across your project team."
                icon="♧"
                action={
                  <span className="rounded-full bg-[#F5EDE5] px-3 py-1.5 text-[10px] font-bold text-[#8B5E3C]">
                    {teamData.length} MEMBERS
                  </span>
                }
              >
                {teamData.length > 0 ? (
                  <>
                    <div className="mb-6 grid gap-3 sm:grid-cols-3">
                      <div className="rounded-2xl border border-[#E9DED3] bg-[#FCFAF7] p-4">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-[#A0958B]">
                          Team Members
                        </p>

                        <p className="mt-2 text-2xl font-extrabold text-[#392B23]">
                          {teamData.length}
                        </p>

                        <p className="mt-1 text-[10px] text-[#A0958B]">
                          Accessible project members
                        </p>
                      </div>

                      <div className="rounded-2xl border border-[#F0DFC0] bg-[#FFFCF5] p-4">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-[#B7791F]">
                          Unassigned Open Tasks
                        </p>

                        <p className="mt-2 text-2xl font-extrabold text-[#B7791F]">
                          {formatNumber(data.teamWorkload?.unassignedCount)}
                        </p>

                        <p className="mt-1 text-[10px] text-[#A0958B]">
                          Need an owner
                        </p>
                      </div>

                      <div className="rounded-2xl border border-[#DCEFE2] bg-[#F3FAF5] p-4">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-[#16834A]">
                          Assigned Tasks
                        </p>

                        <p className="mt-2 text-2xl font-extrabold text-[#16834A]">
                          {formatNumber(totalAssigned)}
                        </p>

                        <p className="mt-1 text-[10px] text-[#A0958B]">
                          Across team members
                        </p>
                      </div>
                    </div>

                    <div className="mb-6 rounded-2xl border border-[#F0EAE4] bg-[#FCFAF7] p-4">
                      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <h3 className="text-sm font-extrabold text-[#49392F]">
                            Workload Comparison
                          </h3>

                          <p className="mt-1 text-xs text-[#A0958B]">
                            Task status distribution by team member.
                          </p>
                        </div>

                        <span className="text-[10px] font-semibold text-[#A0958B]">
                          LIVE TEAM DATA
                        </span>
                      </div>

                      <div className="h-72 min-w-0">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart
                            data={teamData}
                            margin={{
                              top: 5,
                              right: 10,
                              left: -15,
                              bottom: 5,
                            }}
                          >
                            <CartesianGrid
                              stroke="#F0E9E2"
                              strokeDasharray="4 4"
                              vertical={false}
                            />

                            <XAxis
                              dataKey="name"
                              tick={{
                                fill: "#8A7C70",
                                fontSize: 10,
                              }}
                              axisLine={false}
                              tickLine={false}
                            />

                            <YAxis
                              allowDecimals={false}
                              tick={{
                                fill: "#A0958B",
                                fontSize: 10,
                              }}
                              axisLine={false}
                              tickLine={false}
                            />

                            <Tooltip
                              contentStyle={{
                                borderRadius: "14px",
                                border: "1px solid #EEE5DC",
                                boxShadow: "0 8px 25px rgba(60,42,28,0.08)",
                                fontSize: "12px",
                              }}
                            />

                            <Legend
                              wrapperStyle={{
                                fontSize: "11px",
                                paddingTop: "12px",
                              }}
                            />

                            <Bar
                              dataKey="completed"
                              name="Completed"
                              stackId="tasks"
                              fill={COLORS.green}
                            />

                            <Bar
                              dataKey="inProgress"
                              name="In Progress"
                              stackId="tasks"
                              fill={COLORS.brown}
                            />

                            <Bar
                              dataKey="todo"
                              name="Todo"
                              stackId="tasks"
                              fill={COLORS.amber}
                              radius={[5, 5, 0, 0]}
                            />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    <div className="mb-3 flex items-center justify-between gap-2">
                      <h3 className="text-sm font-extrabold text-[#49392F]">
                        Individual Performance
                      </h3>

                      <span className="text-[10px] text-[#A0958B]">
                        {teamData.length} team records
                      </span>
                    </div>

                    <div className="overflow-x-auto rounded-xl border border-[#EEE5DC]">
                      <table className="w-full min-w-[760px] text-left">
                        <thead className="bg-[#FCFAF7]">
                          <tr className="border-b border-[#EEE5DC] text-[10px] font-bold uppercase tracking-wider text-[#A0958B]">
                            <th className="px-4 py-4">Team Member</th>
                            <th className="px-3 py-4">Role</th>
                            <th className="px-3 py-4">Assigned</th>
                            <th className="px-3 py-4">Completed</th>
                            <th className="px-3 py-4">In Progress</th>
                            <th className="px-3 py-4">Todo</th>
                            <th className="px-3 py-4">Overdue</th>
                            <th className="px-3 py-4">Workload</th>
                          </tr>
                        </thead>

                        <tbody>
                          {teamData.map((member) => {
                            let memberCompletion = 0;

                            if (member.totalAssigned) {
                              memberCompletion = Math.round(
                                (member.completed / member.totalAssigned) * 100,
                              );
                            }

                            return (
                              <tr
                                key={member.id}
                                className="border-b border-[#F3EEE9] text-sm transition hover:bg-[#FCFAF7]"
                              >
                                <td className="px-4 py-4">
                                  <div className="flex items-center gap-3">
                                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F5EDE5] text-xs font-extrabold text-[#8B5E3C]">
                                      {(member.name || "U")
                                        .charAt(0)
                                        .toUpperCase()}
                                    </div>

                                    <div>
                                      <p className="font-bold text-[#49392F]">
                                        {member.name}
                                      </p>

                                      <p className="mt-1 text-[10px] text-[#A0958B]">
                                        {member.email}
                                      </p>
                                    </div>
                                  </div>
                                </td>

                                <td className="px-3 py-4 text-xs font-semibold text-[#81746A]">
                                  {member.role}
                                </td>

                                <td className="px-3 py-4 font-bold text-[#49392F]">
                                  {member.totalAssigned}
                                </td>

                                <td className="px-3 py-4 font-bold text-[#16834A]">
                                  {member.completed}
                                </td>

                                <td className="px-3 py-4 font-bold text-[#8B5E3C]">
                                  {member.inProgress}
                                </td>

                                <td className="px-3 py-4 font-bold text-[#B7791F]">
                                  {member.todo}
                                </td>

                                <td className="px-3 py-4 font-bold text-[#C43D36]">
                                  {member.overdue}
                                </td>

                                <td className="px-3 py-4">
                                  <div className="min-w-[95px]">
                                    <div className="mb-1.5 flex justify-between text-[10px]">
                                      <span className="font-bold text-[#81746A]">
                                        {memberCompletion}%
                                      </span>
                                    </div>

                                    <div className="h-1.5 overflow-hidden rounded-full bg-[#EEE8E1]">
                                      <div
                                        className="h-full rounded-full bg-[#16834A] transition-all duration-500"
                                        style={{
                                          width: `${memberCompletion}%`,
                                        }}
                                      />
                                    </div>

                                    <div className="mt-2">
                                      <StatusBadge value={member.workload} />
                                    </div>
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </>
                ) : (
                  <EmptyState
                    title="No team workload data"
                    description="Team workload will appear when accessible projects have team members."
                  />
                )}
              </Section>

              {/* UNASSIGNED TASKS */}

              {!memberId && (
                <Section
                  title="Unassigned Work"
                  description="Open tasks that currently need a team member."
                  icon="◷"
                  action={
                    <span className="rounded-full bg-[#FFF7E8] px-3 py-1.5 text-[10px] font-bold text-[#B7791F]">
                      {data.teamWorkload?.unassignedTasks?.length || 0} TASKS
                    </span>
                  }
                >
                  {data.teamWorkload?.unassignedTasks?.length > 0 ? (
                    <div className="grid gap-3 md:grid-cols-2">
                      {data.teamWorkload.unassignedTasks.map((task) => (
                        <div
                          key={task.id}
                          className="group flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#F0DFC0] bg-[#FFFCF7] p-4 transition hover:-translate-y-0.5 hover:shadow-md"
                        >
                          <div className="min-w-0">
                            <p className="break-words text-sm font-extrabold text-[#49392F]">
                              {task.title}
                            </p>

                            <p className="mt-1 text-xs text-[#A0958B]">
                              Due: {formatDate(task.dueDate)}
                            </p>
                          </div>

                          <div className="flex flex-wrap gap-2">
                            <StatusBadge value={task.status} />

                            <span className="rounded-full bg-[#F5EDE5] px-3 py-1.5 text-[10px] font-bold text-[#8B5E3C]">
                              {task.priority}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <EmptyState
                      title="No unassigned open tasks"
                      description="All open tasks currently have an assigned team member."
                    />
                  )}
                </Section>
              )}

              {/* PROJECT PERFORMANCE */}

              <Section
                title="Project Performance & Health"
                description="Monitor project completion, deadlines and potential risks."
                icon="▣"
                action={
                  <span className="rounded-full bg-[#F5EDE5] px-3 py-1.5 text-[10px] font-bold text-[#8B5E3C]">
                    {projectData.length} PROJECTS
                  </span>
                }
              >
                {projectData.length > 0 ? (
                  <>
                    <div className="mb-6 rounded-2xl border border-[#F0EAE4] bg-[#FCFAF7] p-4">
                      <div className="mb-4">
                        <h3 className="text-sm font-extrabold text-[#49392F]">
                          Completion Comparison
                        </h3>

                        <p className="mt-1 text-xs text-[#A0958B]">
                          Task-based completion percentage per project.
                        </p>
                      </div>

                      <div className="h-72 min-w-0">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart
                            data={projectData}
                            margin={{
                              top: 5,
                              right: 10,
                              left: -15,
                              bottom: 5,
                            }}
                          >
                            <CartesianGrid
                              stroke="#F0E9E2"
                              strokeDasharray="4 4"
                              vertical={false}
                            />

                            <XAxis
                              dataKey="name"
                              tick={{
                                fill: "#8A7C70",
                                fontSize: 10,
                              }}
                              axisLine={false}
                              tickLine={false}
                            />

                            <YAxis
                              domain={[0, 100]}
                              tickFormatter={(value) => `${value}%`}
                              tick={{
                                fill: "#A0958B",
                                fontSize: 10,
                              }}
                              axisLine={false}
                              tickLine={false}
                            />

                            <Tooltip
                              formatter={(value) => [`${value}%`, "Completion"]}
                              contentStyle={{
                                borderRadius: "14px",
                                border: "1px solid #EEE5DC",
                                boxShadow: "0 8px 25px rgba(60,42,28,0.08)",
                                fontSize: "12px",
                              }}
                            />

                            <Bar
                              dataKey="completionRate"
                              name="Completion Rate"
                              fill={COLORS.green}
                              radius={[7, 7, 0, 0]}
                              maxBarSize={65}
                            />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-sm font-extrabold text-[#49392F]">
                        Project Health Monitor
                      </h3>

                      <div className="flex flex-wrap gap-2">
                        <span className="inline-flex items-center gap-1.5 text-[9px] font-bold text-[#16834A]">
                          <span className="h-2 w-2 rounded-full bg-[#16834A]" />
                          ON TRACK
                        </span>

                        <span className="inline-flex items-center gap-1.5 text-[9px] font-bold text-[#B7791F]">
                          <span className="h-2 w-2 rounded-full bg-[#C18422]" />
                          ATTENTION
                        </span>

                        <span className="inline-flex items-center gap-1.5 text-[9px] font-bold text-[#C43D36]">
                          <span className="h-2 w-2 rounded-full bg-[#C43D36]" />
                          AT RISK
                        </span>
                      </div>
                    </div>

                    <div className="grid gap-4 lg:grid-cols-2">
                      {projectData.map((project) => {
                        const healthStyle = getProjectHealthColor(
                          project.health,
                        );

                        return (
                          <div
                            key={project.id}
                            className="group rounded-[1.4rem] border border-[#EEE5DC] bg-white p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_12px_28px_rgba(60,42,28,0.07)]"
                          >
                            <div className="flex flex-wrap items-start justify-between gap-3">
                              <div className="min-w-0">
                                <h3 className="break-words font-extrabold text-[#392B23]">
                                  {project.name}
                                </h3>

                                <p className="mt-1 text-[11px] text-[#A0958B]">
                                  Deadline: {formatDate(project.deadline)}
                                  {project.daysRemaining !== null &&
                                    ` · ${
                                      project.daysRemaining < 0
                                        ? `${Math.abs(project.daysRemaining)} days overdue`
                                        : `${project.daysRemaining} days remaining`
                                    }`}
                                </p>
                              </div>

                              <StatusBadge value={project.health} />
                            </div>

                            <div className="mt-5">
                              <div className="mb-2 flex items-end justify-between">
                                <div>
                                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#A0958B]">
                                    Task Completion
                                  </p>

                                  <p
                                    className={`mt-1 text-2xl font-extrabold ${healthStyle.text}`}
                                  >
                                    {project.completionRate}%
                                  </p>
                                </div>

                                <StatusBadge value={project.status} />
                              </div>

                              <div className="h-2.5 overflow-hidden rounded-full bg-[#F0E9E2]">
                                <div
                                  className={`h-full rounded-full transition-all duration-700 ${healthStyle.bar}`}
                                  style={{
                                    width: `${Math.min(
                                      100,
                                      Math.max(
                                        0,
                                        Number(project.completionRate) || 0,
                                      ),
                                    )}%`,
                                  }}
                                />
                              </div>
                            </div>

                            <div className="mt-5 grid grid-cols-4 gap-2">
                              {[
                                {
                                  label: "Total",
                                  value: project.totalTasks,
                                  color: "text-[#49392F]",
                                  bg: "bg-[#F8F5F1]",
                                },
                                {
                                  label: "Done",
                                  value: project.completed,
                                  color: "text-[#16834A]",
                                  bg: "bg-[#F0FAF3]",
                                },
                                {
                                  label: "Pending",
                                  value: project.pending,
                                  color: "text-[#B7791F]",
                                  bg: "bg-[#FFFAEF]",
                                },
                                {
                                  label: "Overdue",
                                  value: project.overdue,
                                  color: "text-[#C43D36]",
                                  bg: "bg-[#FFF4F2]",
                                },
                              ].map((item) => (
                                <div
                                  key={item.label}
                                  className={`rounded-xl p-2.5 text-center ${item.bg}`}
                                >
                                  <p className="text-[9px] font-bold text-[#A0958B] sm:text-[10px]">
                                    {item.label}
                                  </p>

                                  <p
                                    className={`mt-1 text-lg font-extrabold ${item.color}`}
                                  >
                                    {formatNumber(item.value)}
                                  </p>
                                </div>
                              ))}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </>
                ) : (
                  <EmptyState
                    title="No accessible projects"
                    description="Create or join a project to see project performance."
                  />
                )}
              </Section>

              {/* SMART INSIGHTS */}

              <Section
                title="Smart Project Insights"
                description="Actionable observations generated from your current project data."
                icon="✦"
                action={
                  <span className="rounded-full bg-[#F5EDE5] px-3 py-1.5 text-[10px] font-bold text-[#8B5E3C]">
                    {data.insights?.length || 0} INSIGHTS
                  </span>
                }
              >
                {data.insights?.length > 0 ? (
                  <div className="grid gap-4 lg:grid-cols-2">
                    {data.insights.map((insight, index) => (
                      <InsightCard
                        key={`${insight.title}-${index}`}
                        insight={insight}
                        index={index}
                      />
                    ))}
                  </div>
                ) : (
                  <EmptyState
                    title="No major issues detected"
                    description="There are no current insights for the selected data. Continue tracking your project activity."
                  />
                )}
              </Section>

              {/* DATA TRANSPARENCY */}

              <section className="overflow-hidden rounded-[1.5rem] border border-[#E9DED3] bg-[#F5EDE5]">
                <div className="flex items-start gap-4 p-5 sm:p-6">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white text-xl text-[#8B5E3C] shadow-sm">
                    ◈
                  </div>

                  <div>
                    <p className="text-[10px] font-extrabold uppercase tracking-[0.15em] text-[#9A7658]">
                      TRANSPARENCY & ACCURACY
                    </p>

                    <h3 className="mt-1 font-extrabold text-[#49392F]">
                      Analytics Methodology
                    </h3>

                    <p className="mt-2 text-xs leading-6 text-[#8A796B]">
                      KPI cards and task status distribution use tasks created
                      within the selected date range. Productivity uses actual
                      recorded completion dates. Team workload and project
                      health represent the current task snapshot. Historical
                      completion dates that were not recorded are not estimated
                      or fabricated.
                    </p>
                  </div>
                </div>
              </section>
            </>
          ) : !error ? (
            <EmptyState
              title="No analytics data available"
              description="Create a project and add tasks to start building your workspace analytics."
            />
          ) : null}

          {/* FOOTER */}

          <footer className="border-t border-[#EAE1D8] py-6 text-center">
            <p className="text-xs font-bold tracking-wide text-[#A0958B]">
              DEVFLOW AI
            </p>

            <p className="mt-1 text-[10px] text-[#B2A69C]">
              Advanced Analytics · Project Intelligence · Team Performance
            </p>
          </footer>
        </div>
      </main>
    </div>
  );
}
