
import React, { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import AdminSidebar from "../../components/admin/AdminSidebar";

import {
  fetchAdminIndexDocuments,
  fetchAdminIndexStatistics,
  buildAdminDocumentIndex,
  deleteAdminDocumentIndex
} from "../../services/adminApi";

import "./IndexManagement.css";

const IndexManagement = () => {
  const navigate = useNavigate();

  // Documents and loading states
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Search and filter
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  // Index statistics
  const [statistics, setStatistics] = useState({
    totalDocuments: 0,
    indexedDocuments: 0,
    pendingDocuments: 0,
    totalIndexedTerms: 0,
    totalPostings: 0
  });

  // Build / Rebuild states
  const [buildingId, setBuildingId] = useState(null);

  // Action messages
  const [actionMessage, setActionMessage] = useState("");
  const [actionError, setActionError] = useState("");

  // Delete states
  const [deleteModal, setDeleteModal] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [deleteError, setDeleteError] = useState("");

  const token = localStorage.getItem("adminToken");

  // Load documents and statistics
  const loadDocuments = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      if (!token) {
        navigate("/admin/login");
        return;
      }

      const [documentsData, statisticsData] = await Promise.all([
        fetchAdminIndexDocuments(token),
        fetchAdminIndexStatistics(token)
      ]);

      setDocuments(documentsData);
      setStatistics(statisticsData);

    } catch (err) {
      if ([401, 403].includes(err.response?.status)) {
        localStorage.removeItem("adminToken");
        localStorage.removeItem("adminData");
        navigate("/admin/login");
        return;
      }

      setError(
        err.response?.data?.message ||
        "Unable to load index management data."
      );

    } finally {
      setLoading(false);
    }
  }, [navigate, token]);

  // Build / Rebuild Index
  const handleBuildIndex = async (document) => {
    const action = document.isIndexed ? "rebuild" : "build";

    const confirmed = window.confirm(
      `Are you sure you want to ${action} the index for "${document.title}"?`
    );

    if (!confirmed) return;

    try {
      setBuildingId(document._id);
      setActionMessage("");
      setActionError("");

      const response = await buildAdminDocumentIndex(
        document._id,
        token
      );

      setActionMessage(
        response.message || "Document index built successfully."
      );

      await loadDocuments();

    } catch (err) {
      if ([401, 403].includes(err.response?.status)) {
        localStorage.removeItem("adminToken");
        localStorage.removeItem("adminData");
        navigate("/admin/login");
        return;
      }

      setActionError(
        err.response?.data?.message ||
        "Unable to build document index."
      );

    } finally {
      setBuildingId(null);
    }
  };

  // Open Delete Confirmation Modal
  const handleDeleteClick = (document) => {
    setSelectedDocument(document);
    setDeleteError("");
    setDeleteModal(true);
  };

  // Close Delete Modal
  const handleDeleteCancel = () => {
    if (deletingId !== null) return;

    setDeleteModal(false);
    setSelectedDocument(null);
    setDeleteError("");
  };

  // Delete Document Index
  const handleDeleteConfirm = async () => {
    if (!selectedDocument || !token) return;

    try {
      setDeletingId(selectedDocument._id);
      setDeleteError("");
      setActionMessage("");
      setActionError("");

      const response = await deleteAdminDocumentIndex(
        selectedDocument._id,
        token
      );

      setDeleteModal(false);
      setSelectedDocument(null);

      setActionMessage(
        response.message || "Document index deleted successfully."
      );

      await loadDocuments();

    } catch (err) {
      if ([401, 403].includes(err.response?.status)) {
        localStorage.removeItem("adminToken");
        localStorage.removeItem("adminData");
        navigate("/admin/login");
        return;
      }

      setDeleteError(
        err.response?.data?.message ||
        "Unable to delete document index. Please try again."
      );

    } finally {
      setDeletingId(null);
    }
  };

  // Initial loading
  useEffect(() => {
    loadDocuments();
  }, [loadDocuments]);

  // Search and status filtering
  const filteredDocuments = documents.filter((doc) => {
    const matchesSearch = doc.title
      ?.toLowerCase()
      .includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "indexed" && doc.isIndexed) ||
      (statusFilter === "pending" && !doc.isIndexed);

    return matchesSearch && matchesStatus;
  });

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
    <div className="index-management-page">
      <AdminSidebar />

      {/* Main Content */}
      <main className="index-main-content">

        {/* Header */}
        <header className="index-topbar">

          <div>
            <h1>Index Management</h1>
            <p>Manage and monitor your search engine indexes.</p>
          </div>

          <button
            className="index-refresh-btn"
            onClick={loadDocuments}
            disabled={loading || buildingId !== null || deletingId !== null}
          >
            <i className="fa-solid fa-rotate"></i>
            {loading ? "Loading..." : "Refresh"}
          </button>

        </header>

        {/* Statistics Cards */}
        <section className="index-summary">

          <div className="index-summary-card">
            <div className="index-summary-icon total">
              <i className="fa-solid fa-file-lines"></i>
            </div>
            <div>
              <p>Total Documents</p>
              <h2>{statistics.totalDocuments}</h2>
            </div>
          </div>

          <div className="index-summary-card">
            <div className="index-summary-icon indexed">
              <i className="fa-solid fa-circle-check"></i>
            </div>
            <div>
              <p>Indexed Documents</p>
              <h2>{statistics.indexedDocuments}</h2>
            </div>
          </div>

          <div className="index-summary-card">
            <div className="index-summary-icon pending">
              <i className="fa-solid fa-clock"></i>
            </div>
            <div>
              <p>Pending Documents</p>
              <h2>{statistics.pendingDocuments}</h2>
            </div>
          </div>

          <div className="index-summary-card">
            <div className="index-summary-icon terms">
              <i className="fa-solid fa-font"></i>
            </div>
            <div>
              <p>Total Indexed Terms</p>
              <h2>{statistics.totalIndexedTerms}</h2>
            </div>
          </div>

          <div className="index-summary-card">
            <div className="index-summary-icon postings">
              <i className="fa-solid fa-database"></i>
            </div>
            <div>
              <p>Total Postings</p>
              <h2>{statistics.totalPostings}</h2>
            </div>
          </div>

        </section>

        {/* Documents Table */}
        <section className="index-table-section">

          <div className="index-table-heading">
            <div>
              <h2>Document Indexes</h2>
              <p>View and manage the indexing status of all documents.</p>
            </div>
          </div>

          {/* Success Message */}
          {actionMessage && (
            <div className="index-action-success">
              <i className="fa-solid fa-circle-check"></i>
              <span>{actionMessage}</span>
              <button onClick={() => setActionMessage("")}>×</button>
            </div>
          )}

          {/* Action Error */}
          {actionError && (
            <div className="index-action-error">
              <i className="fa-solid fa-circle-exclamation"></i>
              <span>{actionError}</span>
              <button onClick={() => setActionError("")}>×</button>
            </div>
          )}

          {/* Search and Filter */}
          <div className="index-filters">

            <div className="index-search-box">
              <i className="fa-solid fa-magnifying-glass"></i>

              <input
                type="text"
                placeholder="Search documents..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">All Status</option>
              <option value="indexed">Indexed</option>
              <option value="pending">Pending</option>
            </select>

          </div>

          {/* Loading Error */}
          {error && (
            <div className="index-error">
              <i className="fa-solid fa-circle-exclamation"></i>
              <span>{error}</span>
              <button onClick={loadDocuments}>Retry</button>
            </div>
          )}

          {/* Loading */}
          {loading ? (

            <div className="index-loading">
              <i className="fa-solid fa-spinner fa-spin"></i>
              <p>Loading documents...</p>
            </div>

          ) : !error && filteredDocuments.length === 0 ? (

            <div className="index-empty">
              <i className="fa-solid fa-folder-open"></i>
              <h3>No documents found</h3>
              <p>Try changing your search or status filter.</p>
            </div>

          ) : !error ? (

            <div className="index-table-wrapper">

              <table className="index-documents-table">

                <thead>
                  <tr>
                    <th>DOCUMENT</th>
                    <th>CATEGORY</th>
                    <th>TOTAL WORDS</th>
                    <th>INDEXED WORDS</th>
                    <th>LAST UPDATED</th>
                    <th>STATUS</th>
                    <th>ACTIONS</th>
                  </tr>
                </thead>

                <tbody>

                  {filteredDocuments.map((doc) => (

                    <tr key={doc._id}>

                      <td>
                        <div className="index-document-name">
                          <div className="index-document-icon">
                            <i className="fa-solid fa-file-lines"></i>
                          </div>
                          <span>{doc.title}</span>
                        </div>
                      </td>

                      <td>{doc.category || "Uncategorized"}</td>

                      <td>{doc.totalWords ?? 0}</td>

                      <td>{doc.indexedWordCount ?? 0}</td>

                      <td>{formatDate(doc.updatedAt)}</td>

                      {/* Status */}
                      <td>
                        <span
                          className={`index-status ${
                            doc.isIndexed
                              ? "status-indexed"
                              : "status-pending"
                          }`}
                        >
                          <i className="fa-solid fa-circle"></i>
                          {doc.isIndexed ? "Indexed" : "Pending"}
                        </span>
                      </td>

                      {/* Actions */}
                      <td>
                        <div className="index-action-buttons">

                          <button
                            className={`index-build-btn ${
                              doc.isIndexed ? "rebuild-btn" : "build-btn"
                            }`}
                            onClick={() => handleBuildIndex(doc)}
                            disabled={
                              buildingId !== null || deletingId !== null
                            }
                          >
                            {buildingId === doc._id ? (
                              <>
                                <i className="fa-solid fa-spinner fa-spin"></i>
                                Processing...
                              </>
                            ) : doc.isIndexed ? (
                              <>
                                <i className="fa-solid fa-rotate"></i>
                                Rebuild
                              </>
                            ) : (
                              <>
                                <i className="fa-solid fa-hammer"></i>
                                Build
                              </>
                            )}
                          </button>

                          <button
                            className="index-delete-btn"
                            onClick={() => handleDeleteClick(doc)}
                            disabled={
                              !doc.isIndexed ||
                              buildingId !== null ||
                              deletingId !== null
                            }
                            title={
                              doc.isIndexed
                                ? "Delete document index"
                                : "Document is not indexed"
                            }
                          >
                            <i className="fa-solid fa-trash"></i>
                          </button>

                        </div>
                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

            </div>

          ) : null}

          {/* Table Footer */}
          {!loading && !error && (
            <div className="index-table-footer">
              Showing {filteredDocuments.length} of {documents.length} documents
            </div>
          )}

        </section>

        {/* Delete Index Confirmation Modal */}
        {deleteModal && selectedDocument && (

          <div className="index-modal-overlay">

            <div className="index-delete-modal">

              <div className="index-delete-modal-icon">
                <i className="fa-solid fa-trash"></i>
              </div>

              <h2>Delete Document Index?</h2>

              <p className="index-delete-description">
                Are you sure you want to delete the index for this document?
              </p>

              <div className="index-delete-document">
                <i className="fa-solid fa-file-lines"></i>

                <div>
                  <strong>{selectedDocument.title}</strong>
                  <span>
                    {selectedDocument.category || "Uncategorized"}
                  </span>
                </div>
              </div>

              <div className="index-delete-warning">
                <i className="fa-solid fa-circle-info"></i>

                <span>
                  This will remove the document's index entries.
                  The original document will not be deleted.
                </span>
              </div>

              {/* Delete Error */}
              {deleteError && (
                <div className="index-modal-error">
                  <i className="fa-solid fa-circle-exclamation"></i>
                  <span>{deleteError}</span>
                </div>
              )}

              {/* Modal Actions */}
              <div className="index-modal-actions">

                <button
                  className="index-cancel-btn"
                  onClick={handleDeleteCancel}
                  disabled={deletingId !== null}
                >
                  Cancel
                </button>

                <button
                  className="index-confirm-delete-btn"
                  onClick={handleDeleteConfirm}
                  disabled={deletingId !== null}
                >
                  {deletingId ? (
                    <>
                      <i className="fa-solid fa-spinner fa-spin"></i>
                      Deleting...
                    </>
                  ) : (
                    <>
                      <i className="fa-solid fa-trash"></i>
                      Delete Index
                    </>
                  )}
                </button>

              </div>

            </div>

          </div>

        )}

      </main>

    </div>
  );
};

export default IndexManagement;
