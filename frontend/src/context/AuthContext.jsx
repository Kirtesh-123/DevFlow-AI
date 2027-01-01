import React, { createContext, useContext, useEffect, useState } from "react";
import axios from "axios";

const AuthContext = createContext();

const API_URL = "https://devflow-ai-6oe8.onrender.com/api";

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [owner, setOwner] = useState(null);

  const [token, setToken] = useState(localStorage.getItem("token"));
  const [ownerToken, setOwnerToken] = useState(
    localStorage.getItem("ownerToken"),
  );

  const [loading, setLoading] = useState(true);

  // Verify saved User and Owner sessions
  useEffect(() => {
    const verifySessions = async () => {
      try {
        if (token) {
          const res = await axios.get(`${API_URL}/auth/me`, {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          });

          setUser(res.data.user);
        }

        if (ownerToken) {
          const res = await axios.get(`${API_URL}/auth/me`, {
            headers: {
              Authorization: `Bearer ${ownerToken}`,
            },
          });

          if (res.data.user.role === "owner") {
            setOwner(res.data.user);
          } else {
            localStorage.removeItem("ownerToken");
            setOwnerToken(null);
          }
        }
      } catch (error) {
        if (token) {
          localStorage.removeItem("token");
          setToken(null);
          setUser(null);
        }

        if (ownerToken) {
          localStorage.removeItem("ownerToken");
          setOwnerToken(null);
          setOwner(null);
        }
      } finally {
        setLoading(false);
      }
    };

    verifySessions();
  }, []);

  // Normal User Login
  const login = async (email, password) => {
    const res = await axios.post(`${API_URL}/auth/login`, {
      email,
      password,
    });

    const receivedToken = res.data.token;

    localStorage.setItem("token", receivedToken);
    setToken(receivedToken);
    setUser(res.data.user);

    return res.data;
  };

  // Owner Login
  const ownerLogin = async (email, password) => {
    const res = await axios.post(`${API_URL}/auth/owner-login`, {
      email,
      password,
    });

    const receivedToken = res.data.token;

    localStorage.setItem("ownerToken", receivedToken);
    setOwnerToken(receivedToken);
    setOwner(res.data.user);

    return res.data;
  };

  // Signup
  const signup = async (name, email, password) => {
    const res = await axios.post(`${API_URL}/auth/signup`, {
      name,
      email,
      password,
    });

    return res.data;
  };

  // Normal User Logout
  const logout = () => {
    localStorage.removeItem("token");
    setToken(null);
    setUser(null);
  };

  // Owner Logout
  const ownerLogout = () => {
    localStorage.removeItem("ownerToken");
    setOwnerToken(null);
    setOwner(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        owner,
        ownerToken,
        loading,
        login,
        ownerLogin,
        signup,
        logout,
        ownerLogout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
