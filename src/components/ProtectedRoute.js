// src/components/ProtectedRoute.jsx
import React, { useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router-dom";

const ProtectedRoute = ({ allowedRoles }) => {
  const [isReady, setIsReady] = useState(false);
  const [user, setUser] = useState(null);
  const token = localStorage.getItem("token");

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser);
        setUser(parsedUser);
      } catch (e) {
        console.error("Failed to parse user from localStorage", e);
        localStorage.removeItem("user");
      }
    }
    setIsReady(true);
  }, []);

  if (!isReady) {
    return <div className="text-center mt-5">Checking authentication...</div>;
  }

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && user?.role) {
    const userRole = user.role.toLowerCase();
    const allowed = allowedRoles.map((r) => r.toLowerCase());
    if (!allowed.includes(userRole)) {
      return <Navigate to="/unauthorized" replace />;
    }
  } else if (allowedRoles) {
    // Role required but missing
    return <Navigate to="/unauthorized" replace />;
  }

  return <Outlet />; // render nested routes
};

export default ProtectedRoute;
