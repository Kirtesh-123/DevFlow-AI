import React from "react";
import { Route, Routes, Navigate } from "react-router-dom";

import HomePage from "./pages/HomePage";
import Signup from "./pages/Signup";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Projects from "./pages/Projects";
import ProjectDetails from "./pages/ProjectDetails";
import Tasks from "./pages/Tasks";
import Team from "./pages/Team";
import Calendar from "./pages/Calendar";
import Analytics from "./pages/Analytics";
import AIAssistant from "./pages/AIAssistant";

// Owner Pages
import OwnerLogin from "./pages/OwnerLogin";
import OwnerDashboard from "./pages/OwnerDashboard";
import OwnerUsers from "./pages/OwnerUsers";
import OwnerProjects from "./pages/OwnerProjects";
import OwnerTasks from "./pages/OwnerTasks";

// Protected Routes
import ProtectedRoute from "./components/ProtectedRoute";
import OwnerProtectedRoute from "./components/OwnerProtectedRoute";

import { useAuth } from "./context/AuthContext";

function App() {
  const { user, owner, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#faf9f6]">
        <p className="text-lg font-medium text-brand">Loading DevFlow AI...</p>
      </div>
    );
  }

  return (
    <Routes>
      {/* Public Pages */}
      <Route path="/" element={<HomePage />} />

      <Route
        path="/signup"
        element={user ? <Navigate to="/dashboard" replace /> : <Signup />}
      />

      <Route
        path="/login"
        element={user ? <Navigate to="/dashboard" replace /> : <Login />}
      />

      {/* Normal User Dashboard */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/projects"
        element={
          <ProtectedRoute>
            <Projects />
          </ProtectedRoute>
        }
      />

      <Route
        path="/projects/:id"
        element={
          <ProtectedRoute>
            <ProjectDetails />
          </ProtectedRoute>
        }
      />

      <Route
        path="/tasks"
        element={
          <ProtectedRoute>
            <Tasks />
          </ProtectedRoute>
        }
      />

      <Route
        path="/team"
        element={
          <ProtectedRoute>
            <Team />
          </ProtectedRoute>
        }
      />

      <Route
        path="/calendar"
        element={
          <ProtectedRoute>
            <Calendar />
          </ProtectedRoute>
        }
      />

      <Route
        path="/analytics"
        element={
          <ProtectedRoute>
            <Analytics />
          </ProtectedRoute>
        }
      />

      <Route
        path="/ai-projector"
        element={
          <ProtectedRoute>
            <AIAssistant />
          </ProtectedRoute>
        }
      />

      {/* Owner Login */}
      <Route
        path="/owner-login"
        element={
          owner ? <Navigate to="/owner-dashboard" replace /> : <OwnerLogin />
        }
      />

      {/* Owner Dashboard */}
      <Route
        path="/owner-dashboard"
        element={
          <OwnerProtectedRoute>
            <OwnerDashboard />
          </OwnerProtectedRoute>
        }
      />

      {/* Owner Users */}
      <Route
        path="/owner-users"
        element={
          <OwnerProtectedRoute>
            <OwnerUsers />
          </OwnerProtectedRoute>
        }
      />

      {/* Owner Projects */}
      <Route
        path="/owner-projects"
        element={
          <OwnerProtectedRoute>
            <OwnerProjects />
          </OwnerProtectedRoute>
        }
      />

      {/* Owner Tasks */}
      <Route
        path="/owner-tasks"
        element={
          <OwnerProtectedRoute>
            <OwnerTasks />
          </OwnerProtectedRoute>
        }
      />

      {/* Invalid Route */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
