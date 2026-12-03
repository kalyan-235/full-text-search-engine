
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip
} from "recharts";

import AdminSidebar from "../../components/admin/AdminSidebar";
import { fetchDashboardStats } from "../../services/adminApi";
import "./AdminDashboard.css";

const AdminDashboard = () => {
  const navigate = useNavigate();
  const admin = JSON.parse(localStorage.getItem("adminData") || "{}");

  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  // Fetch dashboard statistics
  const loadDashboard = useCallback(async () => {
    const token = localStorage.getItem("adminToken");

    if (!token) {
      navigate("/admin/login");
      return;
    }

    try {
      setRefreshing(true);
      setError("");

      const data = await fetchDashboardStats(token);

      setStats(data);

    } catch (err) {
      if (
        err.response?.status === 401 ||
        err.response?.status === 403
      ) {
        localStorage.removeItem("adminToken");
        localStorage.removeItem("adminData");

        navigate("/admin/login");
        return;
      }

      setError(
        err.response?.data?.message ||
        "Unable to load dashboard statistics."
      );

    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [navigate]);

  // Initial dashboard loading
  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  // Initial loading screen
  if (loading) {
    return (
      <div className="admin-dashboard">
        <AdminSidebar />
        <main className="dashboard-main">
          <div className="dashboard-loading">
            <div className="dashboard-spinner"></div>
            <p>Loading dashboard...</p>
          </div>
        </main>
      </div>
    );
  }

  // Error screen
  if (error) {
    return (
      <div className="admin-dashboard">
        <AdminSidebar />
        <main className="dashboard-main">
          <div className="dashboard-error">
            <p>{error}</p>

            <button onClick={loadDashboard} disabled={refreshing}>
              {refreshing ? "Retrying..." : "Retry"}
            </button>
          </div>
        </main>
      </div>
    );
  }

  const overview = stats?.overview || {};

  // Dashboard statistic cards
  const cards = [
    {
      title: "Total Documents",
      value: overview.totalDocuments ?? 0,
      icon: "fa-file-alt",
      color: "blue"
    },
    {
      title: "Indexed Documents",
      value: overview.indexedDocuments ?? 0,
      icon: "fa-check-circle",
      color: "green"
    },
    {
      title: "Pending Documents",
      value: overview.pendingDocuments ?? 0,
      icon: "fa-clock",
      color: "orange"
    },
    {
      title: "Indexed Terms",
      value: overview.totalIndexedTerms ?? 0,
      icon: "fa-tags",
      color: "purple"
    },
    {
      title: "Total Postings",
      value: overview.totalPostings ?? 0,
      icon: "fa-database",
      color: "cyan"
    },
    {
      title: "Categories",
      value: overview.totalCategories ?? 0,
      icon: "fa-layer-group",
      color: "pink"
    }
  ];

  // Indexing chart data
  const chartData = [
    {
      name: "Indexed",
      value: overview.indexedDocuments ?? 0
    },
    {
      name: "Pending",
      value: overview.pendingDocuments ?? 0
    }
  ];

  const chartColors = ["#16a34a", "#f59e0b"];

  return (
    <div className="admin-dashboard">
      <AdminSidebar />

      {/* Main Content */}
      <main className="dashboard-main">

        {/* Header */}
        <header className="dashboard-header">

          <div>
            <h1>Dashboard Overview</h1>
            <p>Monitor and manage your search engine.</p>
          </div>

          <div className="dashboard-header-actions">

            {/* Refresh Button */}
            <button
              className="dashboard-refresh-button"
              onClick={loadDashboard}
              disabled={refreshing}
            >
              <i
                className={`fas fa-sync-alt ${
                  refreshing ? "refresh-spin" : ""
                }`}
              ></i>

              {refreshing ? "Refreshing..." : "Refresh"}
            </button>

            {/* Admin Profile */}
            <div className="dashboard-header-admin">
              <div className="header-avatar">
                {(admin.name || "A").charAt(0).toUpperCase()}
              </div>

              <span>{admin.name || "Admin"}</span>
            </div>

          </div>

        </header>

        {/* Welcome Section */}
        <section className="dashboard-welcome">

          <div>
            <span>ADMIN CONTROL PANEL</span>

            <h2>
              Welcome back, {admin.name || "Admin"}!
            </h2>

            <p>
              Here's what's happening with your search engine today.
            </p>
          </div>

          <div className="welcome-icon">
            <i className="fas fa-chart-line"></i>
          </div>

        </section>

        {/* Statistics Cards */}
        <section className="dashboard-stats-grid">

          {cards.map((card) => (
            <div
              className="dashboard-stat-card"
              key={card.title}
            >

              <div className={`stat-icon ${card.color}`}>
                <i className={`fas ${card.icon}`}></i>
              </div>

              <div>
                <p>{card.title}</p>
                <h3>{card.value.toLocaleString()}</h3>
              </div>

            </div>
          ))}

        </section>

        {/* Analytics */}
        <section className="dashboard-content-grid">

          {/* Indexing Overview */}
          <div className="dashboard-panel indexing-panel">

            <div className="panel-heading">
              <div>
                <h3>Indexing Overview</h3>
                <p>Indexed and pending documents</p>
              </div>

              <i className="fas fa-chart-pie"></i>
            </div>

            <div className="indexing-chart">

              <ResponsiveContainer width="100%" height={250}>
                <PieChart>

                  <Pie
                    data={chartData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={65}
                    outerRadius={95}
                    paddingAngle={4}
                  >

                    {chartData.map((entry, index) => (
                      <Cell
                        key={entry.name}
                        fill={chartColors[index]}
                      />
                    ))}

                  </Pie>

                  <Tooltip />

                </PieChart>
              </ResponsiveContainer>

            </div>

            <div className="chart-legend">

              <span>
                <i className="legend-dot indexed-dot"></i>
                Indexed: {overview.indexedDocuments ?? 0}
              </span>

              <span>
                <i className="legend-dot pending-dot"></i>
                Pending: {overview.pendingDocuments ?? 0}
              </span>

            </div>

          </div>

          {/* Recent Documents */}
          <div className="dashboard-panel recent-documents-panel">

            <div className="panel-heading">
              <div>
                <h3>Recent Documents</h3>
                <p>Latest documents added to the system</p>
              </div>

              <i className="fas fa-file-alt"></i>
            </div>

            <div className="recent-documents-list">

              {stats?.recentDocuments?.length > 0 ? (

                stats.recentDocuments.map((doc) => (
                  <div
                    className="recent-document-item"
                    key={doc._id}
                  >

                    <div className="document-icon">
                      <i className="fas fa-file-lines"></i>
                    </div>

                    <div className="document-details">
                      <strong>{doc.title}</strong>

                      <span>
                        {doc.category || "Uncategorized"}
                      </span>
                    </div>

                    <span
                      className={`document-status ${
                        doc.isIndexed
                          ? "status-indexed"
                          : "status-pending"
                      }`}
                    >
                      {doc.isIndexed ? "Indexed" : "Pending"}
                    </span>

                  </div>
                ))

              ) : (

                <div className="empty-documents">
                  <i className="fas fa-folder-open"></i>
                  <p>No documents available.</p>
                </div>

              )}

            </div>

          </div>

        </section>

        {/* Footer */}
        <footer className="dashboard-footer">
          SearchEngine Admin Panel © 2026
        </footer>

      </main>

    </div>
  );
};

export default AdminDashboard;
