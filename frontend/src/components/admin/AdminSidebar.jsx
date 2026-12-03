import { NavLink, useNavigate } from "react-router-dom";

const AdminSidebar = () => {
  const navigate = useNavigate();
  const admin = JSON.parse(localStorage.getItem("adminData") || "{}");

  const handleLogout = () => {
    localStorage.removeItem("adminToken");
    localStorage.removeItem("adminData");
    navigate("/admin/login");
  };

  const navigationItems = [
    { to: "/admin/dashboard", icon: "fa-chart-pie", label: "Dashboard" },
    { to: "/admin/documents", icon: "fa-file-lines", label: "Documents" },
    { to: "/admin/index-management", icon: "fa-database", label: "Index Management" },
    { to: "/admin/categories", icon: "fa-folder", label: "Categories" },
    { to: "/admin/analytics", icon: "fa-chart-line", label: "Analytics" }
  ];

  return (
    <aside className="admin-sidebar">
      <div className="admin-sidebar-brand">
        <div className="admin-sidebar-brand-icon">
          <i className="fa-solid fa-magnifying-glass"></i>
        </div>
        <span>SearchEngine</span>
      </div>

      <nav className="admin-sidebar-nav" aria-label="Admin navigation">
        <p className="admin-sidebar-label">MAIN MENU</p>
        {navigationItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `admin-sidebar-link${isActive ? " active" : ""}`
            }
          >
            <i className={`fa-solid ${item.icon}`}></i>
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="admin-sidebar-bottom">
        <div className="admin-sidebar-profile">
          <div className="admin-sidebar-avatar">
            {(admin.name || "A").charAt(0).toUpperCase()}
          </div>
          <div className="admin-sidebar-profile-info">
            <strong>{admin.name || "Administrator"}</strong>
            <span>Super Admin</span>
          </div>
        </div>

        <button
          type="button"
          className="admin-sidebar-logout"
          onClick={handleLogout}
        >
          <i className="fa-solid fa-right-from-bracket"></i>
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
};

export default AdminSidebar;