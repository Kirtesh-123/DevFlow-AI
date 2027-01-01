import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function OwnerLogin() {
  const navigate = useNavigate();
  const { ownerLogin } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setMessage("");

    try {
      await ownerLogin(email, password);

      navigate("/owner-dashboard");
    } catch (error) {
      const errorMessage =
        error.response?.data?.message ||
        "Owner login failed. Please try again.";

      setMessage(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#17120f] px-4 py-10">
      <div className="w-full max-w-md rounded-2xl border border-[#493522] bg-[#211912] p-8 shadow-2xl">
        {/* Owner Branding */}
        <div className="mb-8 text-center">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-amber-500/30 bg-amber-500/10">
            <span className="text-3xl text-amber-400">◆</span>
          </div>

          <p className="text-xs font-bold tracking-[0.3em] text-amber-500">
            DEVFLOW AI
          </p>

          <h1 className="mt-3 text-3xl font-bold text-white">Owner Portal</h1>

          <p className="mt-2 text-sm text-gray-400">Welcome Back, Owner</p>
        </div>

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-300">
              Owner Email
            </label>

            <input
              type="email"
              name="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter owner email"
              required
              className="w-full rounded-lg border border-[#55412e] bg-[#17120f] px-4 py-3 text-white outline-none transition focus:border-amber-500"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-300">
              Owner Password
            </label>

            <input
              type="password"
              name="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter owner password"
              required
              className="w-full rounded-lg border border-[#55412e] bg-[#17120f] px-4 py-3 text-white outline-none transition focus:border-amber-500"
            />
          </div>

          {message && (
            <p className="rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-amber-500 py-3 font-bold text-[#17120f] transition hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Verifying Access..." : "Access Owner Dashboard"}
          </button>
        </form>

        <div className="mt-7 border-t border-[#493522] pt-5 text-center">
          <p className="text-sm text-gray-400">
            Not an Owner?{" "}
            <Link
              to="/login"
              className="font-semibold text-amber-400 hover:text-amber-300"
            >
              User Login
            </Link>
          </p>
        </div>

        <p className="mt-5 text-center text-xs text-gray-600">
          Restricted Access · Authorized Owner Only
        </p>
      </div>
    </div>
  );
}

export default OwnerLogin;
