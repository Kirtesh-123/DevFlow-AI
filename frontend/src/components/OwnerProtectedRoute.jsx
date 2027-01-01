import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function OwnerProtectedRoute({ children }) {
  const { owner, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#17120f]">
        <p className="text-lg font-medium text-amber-400">
          Verifying Owner Access...
        </p>
      </div>
    );
  }

  if (!owner || owner.role !== "owner") {
    return <Navigate to="/owner-login" replace />;
  }

  return children;
}

export default OwnerProtectedRoute;
