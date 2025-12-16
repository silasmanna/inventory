import React from "react";
import { useNavigate, useLocation } from "react-router-dom";

const Header = ({ darkMode, toggleDarkMode, user, handleLogout }) => {
  const navigate = useNavigate();
  const location = useLocation();

  // Helper function to check if user has Inventory Management rights
  const canManageInventory =
    user && (user.role === "admin" || user.role === "manager");

  const handleActivityClick = () => {
    if (location.pathname === "/activity-log") {
      navigate("/");
    } else {
      navigate("/activity-log");
    }
  };

  const handleEmployeeClick = () => {
    if (location.pathname === "/sales") {
      navigate("/");
    } else {
      navigate("/sales");
    }
  };

  // Navigation handler for the Add Product page
  const handleAddProductClick = () => {
    navigate("/add-product");
  };

  // Navigation handler for the Products List page
  const handleProductsListClick = () => {
    navigate("/");
  };

  // ✨ NEW: Navigation handler for the Reports Dashboard
  const handleReportsClick = () => {
    if (location.pathname === "/reports") {
      navigate("/");
    } else {
      navigate("/reports");
    }
  };

  const isAdmin = user?.role === "admin";

  return (
    <header className="app-header">
      <h1>Inventory Management</h1>

      <div className="header-right">
        {/* --- NEW: PRODUCTS LIST BUTTON (Show only on /add-product) --- */}
        {canManageInventory && location.pathname === "/add-product" && (
          <button
            className="btn-products-list"
            onClick={handleProductsListClick}
          >
            📦 Products List
          </button>
        )}

        {/* --- 1. SALES/PRODUCTS TOGGLE (Employee View) --- */}
        {user?.role === "employee" && (
          <button className="btn-sales" onClick={handleEmployeeClick}>
            {location.pathname === "/sales" ? "Products List" : "Sales"}
          </button>
        )}

        {/* --- 2. ADD PRODUCT BUTTON (Show only when NOT on /add-product) --- */}
        {canManageInventory && location.pathname !== "/add-product" && (
          <button className="activityLog-btn" onClick={handleAddProductClick}>
            ➕ Add Product
          </button>
        )}

        {/* --- 3. REPORTS DASHBOARD BUTTON (ADMIN ONLY) --- */}
        {isAdmin && (
          <button className="activityLog-btn" onClick={handleReportsClick}>
            {location.pathname === "/reports"
              ? "Products Page"
              : "📈 View Reports"}
          </button>
        )}

        {/* --- 4. ACTIVITY LOG BUTTON (Admin View) --- */}
        {isAdmin && (
          <button className="activityLog-btn" onClick={handleActivityClick}>
            {location.pathname === "/activity-log"
              ? "Products Page"
              : "View Activity Log"}
          </button>
        )}

        {/* --- 5. USER INFO --- */}
        {user && (
          <div className="user-info">
            <span className="user-name">
              {user?.username || user?.name || "User"}
            </span>
            <span className="user-role">({user?.role || "Role"})</span>
          </div>
        )}

        {/* --- 6. THEME TOGGLE --- */}
        <button onClick={toggleDarkMode} className="btn-toggle-dark">
          {darkMode ? "🌞 Light" : "🌙 Dark"}
        </button>

        {/* --- 7. LOGOUT --- */}
        {user && (
          <button onClick={handleLogout} className="btn-logout">
            Logout
          </button>
        )}
      </div>
    </header>
  );
};

export default Header;
