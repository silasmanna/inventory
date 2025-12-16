import React, { useState, useEffect } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  useLocation,
  useNavigate,
} from "react-router-dom";
import "./App.css";
import Login from "./Components/Login";
import Signup from "./Components/Signup";
import ActivityLog from "./Components/ActivityLog/ActivityLogContainer";
import Header from "./Components/Header";
import SalesPage from "./Components/SalesPage/SalesPageContainer";
import ReportDashboard from "./Components/ReportDashboard/ReportDashboard";
import ProductList from "./Components/Products/ProductList";
import AddProduct from "./Components/Products/AddProduct";

function AppWrapper() {
  return (
    <Router>
      <App />
    </Router>
  );
}

function App() {
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem("darkMode");
    return saved ? JSON.parse(saved) : false;
  });

  const [user, setUser] = useState(() =>
    JSON.parse(localStorage.getItem("user"))
  );

  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    localStorage.setItem("darkMode", JSON.stringify(darkMode));
  }, [darkMode]);

  const toggleDarkMode = () => setDarkMode((prev) => !prev);

  const handleLogout = () => {
    localStorage.removeItem("user");
    setUser(null);
    navigate("/login"); // Force redirect to login
  };

  const handleActivityToggle = () => {
    if (location.pathname === "/activity-log") {
      navigate("/");
    } else {
      navigate("/activity-log");
    }
  };

  // Custom Protected Route Component for Inventory Management roles
  const ProtectedRoute = ({ children, allowedRoles }) => {
    // 1. Check if user is logged in
    if (!user) {
      return <Navigate to="/login" replace />;
    }

    // 2. Check if user role is authorized
    if (!allowedRoles.includes(user.role)) {
      // Fallback or unauthorized message (redirect to home or display access denied)
      return <Navigate to="/" replace />;
    }

    // 3. Render the component
    return children;
  };

  return (
    <div className={darkMode ? "app dark-mode" : "app"}>
      <Header
        darkMode={darkMode}
        toggleDarkMode={toggleDarkMode}
        user={user}
        handleLogout={handleLogout}
        activityPath={location.pathname}
        handleActivityToggle={handleActivityToggle}
      />

      <Routes>
        <Route
          path="/"
          element={
            user ? (
              <div>
                <ProductList darkMode={darkMode} user={user} />
              </div>
            ) : (
              <Navigate to="/login" />
            )
          }
        />

        {/* ADD PRODUCT ROUTE - PROTECTED */}
        <Route
          path="/add-product"
          element={
            <ProtectedRoute allowedRoles={["admin", "manager"]}>
              <AddProduct darkMode={darkMode} user={user} />
            </ProtectedRoute>
          }
        />

        {/* SALES ROUTE */}
        <Route
          path="/sales"
          element={
            user ? (
              <SalesPage user={user} darkMode={darkMode} />
            ) : (
              <Navigate to="/login" />
            )
          }
        />

        {/* ACTIVITY LOG ROUTE - PROTECTED */}
        <Route
          path="/activity-log"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <ActivityLog darkMode={darkMode} user={user} />
            </ProtectedRoute>
          }
        />

        {/* 2. REPORTS DASHBOARD ROUTE - ADMIN ONLY */}
        <Route
          path="/reports"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <ReportDashboard darkMode={darkMode} />
            </ProtectedRoute>
          }
        />

        <Route path="/login" element={<Login setUser={setUser} />} />
        <Route path="/signup" element={<Signup />} />
      </Routes>
    </div>
  );
}

export default AppWrapper;
