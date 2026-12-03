
import React, { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AdminSidebar from "../../components/admin/AdminSidebar";
import { fetchAdminAnalytics } from "../../services/adminApi";
import "./Analytics.css";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
  BarChart,
  Bar
} from "recharts";
const Analytics = () => {
  const navigate = useNavigate();

  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadAnalytics = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("adminToken");

      if (!token) {
        navigate("/admin/login");
        return;
      }

      const data = await fetchAdminAnalytics(token);
      setAnalytics(data);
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
        "Failed to load analytics data."
      );
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  const overview = analytics?.overview || {};

  const statCards = [
    {
      title: "Total Documents",
      value: overview.totalDocuments ?? 0,
      icon: "fa-file-lines",
      color: "blue"
    },
    {
      title: "Indexed Documents",
      value: overview.indexedDocuments ?? 0,
      icon: "fa-circle-check",
      color: "green"
    },
    {
      title: "Pending Documents",
      value: overview.pendingDocuments ?? 0,
      icon: "fa-clock",
      color: "orange"
    },
    {
      title: "Total Categories",
      value: overview.totalCategories ?? 0,
      icon: "fa-folder",
      color: "purple"
    },
    {
      title: "Active Categories",
      value: overview.activeCategories ?? 0,
      icon: "fa-layer-group",
      color: "teal"
    },
    {
      title: "Indexed Terms",
      value: overview.totalIndexedTerms ?? 0,
      icon: "fa-tags",
      color: "pink"
    },
    {
      title: "Total Postings",
      value: overview.totalPostings ?? 0,
      icon: "fa-list",
      color: "indigo"
    },
    {
      title: "Inactive Categories",
      value: overview.inactiveCategories ?? 0,
      icon: "fa-folder-closed",
      color: "red"
    }
  ];

  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  };

  if (loading && !analytics) {
    return (
      <div className="analytics-layout">
        <AdminSidebar />
        <main className="analytics-main">
          <div className="analytics-loading">
            <div className="analytics-spinner"></div>
            <p>Loading analytics dashboard...</p>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="analytics-layout">

      <AdminSidebar />

      {/* Main Content */}
      <main className="analytics-main">

        <header className="analytics-header">
          <div>
            <h1>Analytics Overview</h1>
            <p>Monitor your search engine performance and data insights.</p>
          </div>

          <button
            className="analytics-refresh-btn"
            onClick={loadAnalytics}
            disabled={loading}
          >
            <i className={`fa-solid fa-rotate ${loading ? "fa-spin" : ""}`}></i>
            {loading ? "Refreshing..." : "Refresh"}
          </button>
        </header>

        {error && (
          <div className="analytics-error">
            <i className="fa-solid fa-circle-exclamation"></i>
            <span>{error}</span>
            <button onClick={loadAnalytics}>Try Again</button>
          </div>
        )}

        {analytics && (
          <>
            {/* Statistics */}
            <section className="analytics-stats-grid">
              {statCards.map((card) => (
                <div className="analytics-stat-card" key={card.title}>
                  <div className={`analytics-stat-icon ${card.color}`}>
                    <i className={`fa-solid ${card.icon}`}></i>
                  </div>

                  <div className="analytics-stat-info">
                    <p>{card.title}</p>
                    <h2>{Number(card.value).toLocaleString("en-IN")}</h2>
                  </div>
                </div>
              ))}
            </section>

            {/* Chart Sections */}
            <section className="analytics-charts-grid">

              <div className="analytics-panel">
                <div className="analytics-panel-header">
                  <div>
                    <h3>Monthly Document Growth</h3>
                    <div className="analytics-chart-container">
                    <ResponsiveContainer width="100%" height={280}>
                        <LineChart data={analytics.monthlyGrowth || []}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="month" />
                        <YAxis allowDecimals={false} />
                        <Tooltip />
                        <Line
                            type="monotone"
                            dataKey="documents"
                            name="Documents"
                            stroke="#3563e9"
                            strokeWidth={3}
                            dot={{ r: 5 }}
                            activeDot={{ r: 7 }}
                        />
                        </LineChart>
                    </ResponsiveContainer>
                    </div>
                    <p>Documents added during the last 6 months</p>
                  </div>
                  <i className="fa-solid fa-chart-area"></i>
                </div>
              </div>

              <div className="analytics-panel">
                <div className="analytics-panel-header">
                  <div>
                    <h3>Index Status</h3>
                    <div className="analytics-chart-container">
                    <ResponsiveContainer width="100%" height={280}>
                        <PieChart>
                        <Pie
                            data={analytics.indexStatus || []}
                            dataKey="count"
                            nameKey="status"
                            cx="50%"
                            cy="50%"
                            outerRadius={90}
                            label
                        >
                            {(analytics.indexStatus || []).map((entry, index) => (
                            <Cell
                                key={entry.status}
                                fill={index === 0 ? "#16a36a" : "#f0a23b"}
                            />
                            ))}
                        </Pie>

                        <Tooltip />
                        <Legend />
                        </PieChart>
                    </ResponsiveContainer>
                    </div>
                    <p>Indexed and pending documents</p>
                  </div>
                  <i className="fa-solid fa-chart-pie"></i>
                </div>
              </div>

              <div className="analytics-panel analytics-category-panel">
                <div className="analytics-panel-header">
                  <div>
                    <h3>Category Distribution</h3>
                    <div className="analytics-chart-container">
                    <ResponsiveContainer width="100%" height={320}>
                        <BarChart
                        data={analytics.categoryDistribution || []}
                        margin={{ top: 10, right: 20, left: 0, bottom: 10 }}
                        >
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="category" />
                        <YAxis allowDecimals={false} />
                        <Tooltip />
                        <Bar
                            dataKey="documents"
                            name="Documents"
                            fill="#7256d8"
                            radius={[6, 6, 0, 0]}
                        />
                        </BarChart>
                    </ResponsiveContainer>
                    </div>
                    <p>Documents grouped by category</p>
                  </div>
                  <i className="fa-solid fa-chart-column"></i>
                </div>
              </div>

            </section>

            {/* Recent Documents */}
            <section className="analytics-panel analytics-recent-panel">
              <div className="analytics-panel-header">
                <div>
                  <h3>Recent Documents</h3>
                  <p>Latest documents added to the search engine</p>
                </div>

                <Link to="/admin/documents">
                  View All <i className="fa-solid fa-arrow-right"></i>
                </Link>
              </div>

              <div className="analytics-table-wrapper">
                <table className="analytics-table">
                  <thead>
                    <tr>
                      <th>Document Title</th>
                      <th>Category</th>
                      <th>Total Words</th>
                      <th>Status</th>
                      <th>Created Date</th>
                    </tr>
                  </thead>

                  <tbody>
                    {analytics.recentDocuments?.length > 0 ? (
                      analytics.recentDocuments.map((doc) => (
                        <tr key={doc._id}>
                          <td className="analytics-document-title">
                            {doc.title}
                          </td>
                          <td>{doc.category || "Uncategorized"}</td>
                          <td>{doc.totalWords ?? 0}</td>
                          <td>
                            <span
                              className={
                                doc.isIndexed
                                  ? "analytics-status indexed"
                                  : "analytics-status pending"
                              }
                            >
                              {doc.isIndexed ? "Indexed" : "Pending"}
                            </span>
                          </td>
                          <td>{formatDate(doc.createdAt)}</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="5" className="analytics-empty">
                          No recent documents found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
};

export default Analytics;
