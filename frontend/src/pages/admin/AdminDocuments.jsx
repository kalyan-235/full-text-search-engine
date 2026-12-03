
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import AdminSidebar from "../../components/admin/AdminSidebar";

import {
  fetchAdminDocuments,
  deleteAdminDocument
} from "../../services/adminApi";

import "./AdminDocuments.css";

const AdminDocuments = () => {
  const navigate = useNavigate();

  const [documents, setDocuments] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");

  const [deleteModal, setDeleteModal] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  // Load all documents
  const loadDocuments = useCallback(async () => {
    const token = localStorage.getItem("adminToken");

    if (!token) {
      navigate("/admin/login");
      return;
    }

    try {
      setError("");
      setRefreshing(true);

      const response = await fetchAdminDocuments(token);
      setDocuments(response.data || []);
    } catch (err) {
      console.error("Documents fetch error:", err);

      if ([401, 403].includes(err.response?.status)) {
        localStorage.removeItem("adminToken");
        localStorage.removeItem("adminData");
        navigate("/admin/login");
        return;
      }

      setError(
        err.response?.data?.message || "Unable to load documents"
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [navigate]);

  useEffect(() => {
    loadDocuments();
  }, [loadDocuments]);

  // Get unique categories
  const categories = useMemo(() => {
    return [
      ...new Set(
        documents
          .map((doc) => doc.category)
          .filter(Boolean)
      )
    ].sort();
  }, [documents]);

  // Open delete modal
  const handleDeleteClick = (doc) => {
    setSelectedDocument(doc);
    setDeleteError("");
    setDeleteModal(true);
  };

  // Confirm delete
  const handleDeleteConfirm = async () => {
    if (!selectedDocument) return;

    const token = localStorage.getItem("adminToken");

    if (!token) {
      navigate("/admin/login");
      return;
    }

    try {
      setDeleting(true);
      setDeleteError("");

      await deleteAdminDocument(selectedDocument._id, token);

      setDocuments((prevDocuments) =>
        prevDocuments.filter(
          (doc) => doc._id !== selectedDocument._id
        )
      );

      setDeleteModal(false);
      setSelectedDocument(null);
    } catch (err) {
      console.error("Delete document error:", err);

      if ([401, 403].includes(err.response?.status)) {
        localStorage.removeItem("adminToken");
        localStorage.removeItem("adminData");
        navigate("/admin/login");
        return;
      }

      setDeleteError(
        err.response?.data?.message || "Unable to delete document"
      );
    } finally {
      setDeleting(false);
    }
  };

  // Search and category filtering
  const filteredDocuments = useMemo(() => {
    return documents.filter((doc) => {
      const matchesSearch = doc.title
        ?.toLowerCase()
        .includes(search.toLowerCase());

      const matchesCategory =
        selectedCategory === "all" ||
        doc.category === selectedCategory;

      return matchesSearch && matchesCategory;
    });
  }, [documents, search, selectedCategory]);

  // Format date
  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  };

  return (
    <div className="admin-documents-layout">

      <AdminSidebar />

      {/* MAIN CONTENT */}
      <main className="admin-documents-main">

        {loading ? (
          <div className="documents-loading">
            <div className="documents-spinner"></div>
            <p>Loading documents...</p>
          </div>
        ) : (
          <div className="admin-documents-page">

            {/* Header */}
            <header className="documents-header">
              <div>
                <button
                  className="documents-back-button"
                  onClick={() => navigate("/admin/dashboard")}
                >
                  <i className="fa-solid fa-arrow-left"></i>
                  Dashboard
                </button>

                <h1>Document Management</h1>
                <p>View and manage all search engine documents.</p>
              </div>

              <button
                className="documents-refresh-button"
                onClick={loadDocuments}
                disabled={refreshing}
              >
                <i
                  className={`fa-solid fa-rotate ${
                    refreshing ? "documents-spin" : ""
                  }`}
                ></i>

                {refreshing ? "Refreshing..." : "Refresh"}
              </button>
            </header>

            {/* Summary Cards */}
            <section className="documents-summary">

              <div className="documents-summary-card">
                <span>Total Documents</span>
                <h2>{documents.length}</h2>
              </div>

              <div className="documents-summary-card">
                <span>Indexed Documents</span>
                <h2>
                  {documents.filter((doc) => doc.isIndexed).length}
                </h2>
              </div>

              <div className="documents-summary-card">
                <span>Pending Documents</span>
                <h2>
                  {documents.filter((doc) => !doc.isIndexed).length}
                </h2>
              </div>

            </section>

            {/* Error Message */}
            {error && (
              <div className="documents-error">
                <i className="fa-solid fa-circle-exclamation"></i>
                {error}
                <button onClick={loadDocuments}>Retry</button>
              </div>
            )}

            {/* Documents Table */}
            <section className="documents-table-section">

              <div className="documents-table-heading">
                <div>
                  <h2>All Documents</h2>
                  <p>
                    Showing {filteredDocuments.length} of{" "}
                    {documents.length} documents
                  </p>
                </div>

                <button
                  className="add-document-nav-button"
                  onClick={() => navigate("/admin/documents/add")}
                >
                  <i className="fa-solid fa-plus"></i>
                  Add Document
                </button>
              </div>

              {/* Search and Category Filters */}
              <div className="documents-filters">

                <div className="documents-search">
                  <i className="fa-solid fa-magnifying-glass"></i>

                  <input
                    type="text"
                    placeholder="Search documents by title..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>

                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                >
                  <option value="all">All Categories</option>

                  {categories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>

              </div>

              {/* Table */}
              <div className="documents-table-wrapper">
                <table className="documents-table">

                  <thead>
                    <tr>
                      <th>Document</th>
                      <th>Category</th>
                      <th>Total Words</th>
                      <th>Index Status</th>
                      <th>Created Date</th>
                      <th>Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredDocuments.length > 0 ? (
                      filteredDocuments.map((doc) => (
                        <tr key={doc._id}>

                          <td>
                            <div className="document-title-cell">
                              <div className="document-file-icon">
                                <i className="fa-regular fa-file-lines"></i>
                              </div>

                              <div>
                                <strong>{doc.title}</strong>
                                <small>ID: {doc._id}</small>
                              </div>
                            </div>
                          </td>

                          <td>
                            <span className="document-category">
                              {doc.category || "Uncategorized"}
                            </span>
                          </td>

                          <td>{doc.totalWords ?? 0}</td>

                          <td>
                            <span
                              className={`document-status ${
                                doc.isIndexed ? "indexed" : "pending"
                              }`}
                            >
                              <span></span>
                              {doc.isIndexed ? "Indexed" : "Pending"}
                            </span>
                          </td>

                          <td>{formatDate(doc.createdAt)}</td>

                          <td>
                            <div className="document-actions">

                              <button
                                type="button"
                                className="document-edit-button"
                                onClick={() =>
                                  navigate(
                                    `/admin/documents/edit/${doc._id}`
                                  )
                                }
                                title="Edit Document"
                              >
                                <i className="fa-solid fa-pen-to-square"></i>
                                Edit
                              </button>

                              <button
                                type="button"
                                className="document-delete-button"
                                onClick={() => handleDeleteClick(doc)}
                                title="Delete Document"
                              >
                                <i className="fa-solid fa-trash"></i>
                                Delete
                              </button>

                            </div>
                          </td>

                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="6" className="documents-empty">
                          <i className="fa-regular fa-folder-open"></i>
                          <strong>No documents found</strong>
                          <span>
                            Try changing your search or category filter.
                          </span>
                        </td>
                      </tr>
                    )}
                  </tbody>

                </table>
              </div>

            </section>

            {/* Delete Confirmation Modal */}
            {deleteModal && selectedDocument && (
              <div className="delete-modal-overlay">
                <div className="delete-modal">

                  <div className="delete-modal-icon">
                    <i className="fa-solid fa-trash"></i>
                  </div>

                  <h2>Delete Document?</h2>

                  <p>
                    Are you sure you want to delete
                    <strong> "{selectedDocument.title}" </strong>?
                    This action cannot be undone.
                  </p>

                  {deleteError && (
                    <div className="delete-modal-error">
                      {deleteError}
                    </div>
                  )}

                  <div className="delete-modal-actions">

                    <button
                      type="button"
                      className="delete-cancel-button"
                      onClick={() => {
                        if (!deleting) {
                          setDeleteModal(false);
                          setSelectedDocument(null);
                          setDeleteError("");
                        }
                      }}
                      disabled={deleting}
                    >
                      Cancel
                    </button>

                    <button
                      type="button"
                      className="delete-confirm-button"
                      onClick={handleDeleteConfirm}
                      disabled={deleting}
                    >
                      {deleting ? (
                        <>
                          <i className="fa-solid fa-spinner fa-spin"></i>
                          Deleting...
                        </>
                      ) : (
                        <>
                          <i className="fa-solid fa-trash"></i>
                          Delete
                        </>
                      )}
                    </button>

                  </div>
                </div>
              </div>
            )}

          </div>
        )}

      </main>
    </div>
  );
};

export default AdminDocuments;
