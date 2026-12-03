
import React, { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import AdminSidebar from "../../components/admin/AdminSidebar";
import { fetchAdminCategoryDocuments } from "../../services/adminApi";

import "./CategoryDetails.css";

const CategoryDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [category, setCategory] = useState(null);
  const [statistics, setStatistics] = useState({
    totalDocuments: 0,
    indexedDocuments: 0,
    pendingDocuments: 0
  });

  const [documents, setDocuments] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const token = localStorage.getItem("adminToken");

  const loadCategoryDocuments = useCallback(async () => {
    if (!token) {
      navigate("/admin/login");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const data = await fetchAdminCategoryDocuments(id, token);

      setCategory(data.category);
      setStatistics(data.statistics);
      setDocuments(
        Array.isArray(data.documents) ? data.documents : []
      );
    } catch (err) {
      console.error("Category details error:", err);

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
        "Failed to load category details."
      );
    } finally {
      setLoading(false);
    }
  }, [id, token, navigate]);

  useEffect(() => {
    loadCategoryDocuments();
  }, [loadCategoryDocuments]);

  const filteredDocuments = documents.filter((document) => {
    const matchesSearch =
      document.title?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "indexed" && document.isIndexed) ||
      (statusFilter === "pending" && !document.isIndexed);

    return matchesSearch && matchesStatus;
  });

  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  };

  return (
    <div className="category-details-layout">
      <AdminSidebar />

      {/* Main Content */}
      <main className="category-details-main">

        {/* Header */}
        <header className="category-details-header">

          <div>
            <button
              className="category-details-back"
              onClick={() => navigate("/admin/categories")}
            >
              <i className="fa-solid fa-arrow-left"></i>
              Back to Categories
            </button>

            <h1>
              {loading ? "Loading Category..." : category?.name || "Category Details"}
            </h1>

            <p>
              View and manage documents assigned to this category
            </p>
          </div>

          <button
            className="category-details-refresh"
            onClick={loadCategoryDocuments}
            disabled={loading}
          >
            <i className={`fa-solid fa-rotate ${loading ? "fa-spin" : ""}`}></i>
            Refresh
          </button>

        </header>

        {/* Error */}
        {error && (
          <div className="category-details-error">
            <i className="fa-solid fa-circle-exclamation"></i>
            <span>{error}</span>

            <button onClick={loadCategoryDocuments}>
              Retry
            </button>
          </div>
        )}

        {!error && (
          <>
            {/* Category Information */}
            <section className="category-details-info">

              <div className="category-details-info-icon">
                <i className="fa-solid fa-folder-open"></i>
              </div>

              <div className="category-details-info-content">
                <div className="category-details-info-heading">
                  <h2>{category?.name || "Category"}</h2>

                  {category && (
                    <span className={category.isActive ? "active" : "inactive"}>
                      <span></span>
                      {category.isActive ? "Active" : "Inactive"}
                    </span>
                  )}
                </div>

                <p>
                  {category?.description || "No description available for this category."}
                </p>

                <small>
                  Created: {formatDate(category?.createdAt)}
                </small>
              </div>

              {category && (
                <button
                  className="category-details-edit"
                  onClick={() => navigate("/admin/categories")}
                >
                  <i className="fa-solid fa-pen"></i>
                  Manage Category
                </button>
              )}

            </section>

            {/* Statistics */}
            <section className="category-details-stats">

              <div className="category-details-stat-card">
                <div>
                  <span>Total Documents</span>
                  <h3>{statistics.totalDocuments}</h3>
                  <p>Assigned to this category</p>
                </div>
                <div className="category-details-stat-icon purple">
                  <i className="fa-solid fa-file-lines"></i>
                </div>
              </div>

              <div className="category-details-stat-card">
                <div>
                  <span>Indexed Documents</span>
                  <h3>{statistics.indexedDocuments}</h3>
                  <p>Available in search index</p>
                </div>
                <div className="category-details-stat-icon green">
                  <i className="fa-solid fa-circle-check"></i>
                </div>
              </div>

              <div className="category-details-stat-card">
                <div>
                  <span>Pending Documents</span>
                  <h3>{statistics.pendingDocuments}</h3>
                  <p>Waiting for indexing</p>
                </div>
                <div className="category-details-stat-icon orange">
                  <i className="fa-solid fa-clock"></i>
                </div>
              </div>

            </section>

            {/* Documents Table */}
            <section className="category-details-table-section">

              <div className="category-details-table-heading">
                <div>
                  <h2>Category Documents</h2>
                  <p>All documents belonging to {category?.name}</p>
                </div>

                <span>{filteredDocuments.length} Documents</span>
              </div>

              {/* Search and Filter */}
              <div className="category-details-toolbar">

                <div className="category-details-search">
                  <i className="fa-solid fa-magnifying-glass"></i>

                  <input
                    type="text"
                    placeholder="Search documents by title..."
                    value={searchTerm}
                    onChange={(event) => setSearchTerm(event.target.value)}
                  />
                </div>

                <select
                  value={statusFilter}
                  onChange={(event) => setStatusFilter(event.target.value)}
                >
                  <option value="all">All Documents</option>
                  <option value="indexed">Indexed</option>
                  <option value="pending">Pending</option>
                </select>

              </div>

              {/* Table */}
              <div className="category-details-table-wrapper">

                <table className="category-details-table">

                  <thead>
                    <tr>
                      <th>DOCUMENT TITLE</th>
                      <th>TOTAL WORDS</th>
                      <th>INDEXED WORDS</th>
                      <th>INDEX STATUS</th>
                      <th>CREATED DATE</th>
                      <th>ACTION</th>
                    </tr>
                  </thead>

                  <tbody>

                    {loading ? (
                      <tr>
                        <td colSpan="6" className="category-details-empty">
                          <i className="fa-solid fa-spinner fa-spin"></i>
                          Loading documents...
                        </td>
                      </tr>
                    ) : filteredDocuments.length === 0 ? (
                      <tr>
                        <td colSpan="6" className="category-details-empty">
                          <i className="fa-solid fa-folder-open"></i>
                          <strong>No documents found</strong>
                          <span>
                            {searchTerm || statusFilter !== "all"
                              ? "Try changing your search or filter."
                              : "No documents have been assigned to this category yet."}
                          </span>
                        </td>
                      </tr>
                    ) : (
                      filteredDocuments.map((document) => (
                        <tr key={document._id}>

                          <td>
                            <div className="category-details-document-title">
                              <i className="fa-solid fa-file-lines"></i>
                              <strong>{document.title}</strong>
                            </div>
                          </td>

                          <td>{document.totalWords ?? 0}</td>

                          <td>{document.indexedWordCount ?? 0}</td>

                          <td>
                            <span className={`category-details-index-status ${document.isIndexed ? "indexed" : "pending"}`}>
                              <span></span>
                              {document.isIndexed ? "Indexed" : "Pending"}
                            </span>
                          </td>

                          <td>{formatDate(document.createdAt)}</td>

                          <td>
                            <button
                              className="category-details-view-btn"
                              title="Edit Document"
                              onClick={() =>
                                navigate(`/admin/documents/edit/${document._id}`)
                              }
                            >
                              <i className="fa-solid fa-pen"></i>
                              Edit
                            </button>
                          </td>

                        </tr>
                      ))
                    )}

                  </tbody>

                </table>

              </div>

              <div className="category-details-table-footer">
                Showing {filteredDocuments.length} of {documents.length} documents
              </div>

            </section>
          </>
        )}

      </main>
    </div>
  );
};

export default CategoryDetails;
