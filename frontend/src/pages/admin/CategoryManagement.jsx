
import React, { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import AdminSidebar from "../../components/admin/AdminSidebar";

import {
  fetchAdminCategories,
  fetchAdminCategoryStatistics,
  createAdminCategory,
  updateAdminCategory,
  deleteAdminCategory
} from "../../services/adminApi";

import "./CategoryManagement.css";

const CategoryManagement = () => {
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);

  const [statistics, setStatistics] = useState({
    totalCategories: 0,
    activeCategories: 0,
    inactiveCategories: 0,
    totalDocuments: 0,
    usedCategories: 0,
    emptyCategories: 0
  });

  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState("");
  const [actionMessage, setActionMessage] = useState("");
  const [actionError, setActionError] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [showModal, setShowModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);

  const [categoryName, setCategoryName] = useState("");
  const [description, setDescription] = useState("");
  const [isActive, setIsActive] = useState(true);

  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const [deleteModal, setDeleteModal] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const token = localStorage.getItem("adminToken");

  // Load categories and statistics
  const loadCategories = useCallback(async () => {
    if (!token) {
      navigate("/admin/login");
      return;
    }

    try {
      setLoading(true);
      setPageError("");

      const [categoriesData, statisticsData] = await Promise.all([
        fetchAdminCategories(token),
        fetchAdminCategoryStatistics(token)
      ]);

      setCategories(
        Array.isArray(categoriesData) ? categoriesData : []
      );

      setStatistics({
        totalCategories: statisticsData.totalCategories || 0,
        activeCategories: statisticsData.activeCategories || 0,
        inactiveCategories: statisticsData.inactiveCategories || 0,
        totalDocuments: statisticsData.totalDocuments || 0,
        usedCategories: statisticsData.usedCategories || 0,
        emptyCategories: statisticsData.emptyCategories || 0
      });
    } catch (error) {
      console.error("Category loading error:", error);

      if (
        error.response?.status === 401 ||
        error.response?.status === 403
      ) {
        localStorage.removeItem("adminToken");
        localStorage.removeItem("adminData");
        navigate("/admin/login");
        return;
      }

      setPageError(
        error.response?.data?.message ||
        "Failed to load categories. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, [token, navigate]);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  // Open Add Category modal
  const handleAddCategory = () => {
    setEditingCategory(null);
    setCategoryName("");
    setDescription("");
    setIsActive(true);
    setFormError("");
    setActionMessage("");
    setActionError("");
    setShowModal(true);
  };

  // Open Edit Category modal
  const handleEditCategory = (category) => {
    setEditingCategory(category);
    setCategoryName(category.name || "");
    setDescription(category.description || "");
    setIsActive(category.isActive);
    setFormError("");
    setActionMessage("");
    setActionError("");
    setShowModal(true);
  };

  // Close Add/Edit modal
  const handleCloseModal = () => {
    if (saving) return;

    setShowModal(false);
    setEditingCategory(null);
    setFormError("");
  };

  // Save category
  const handleSubmitCategory = async (event) => {
    event.preventDefault();

    const trimmedName = categoryName.trim();
    const trimmedDescription = description.trim();

    if (!trimmedName) {
      setFormError("Category name is required.");
      return;
    }

    if (trimmedName.length < 2) {
      setFormError("Category name must contain at least 2 characters.");
      return;
    }

    const categoryData = {
      name: trimmedName,
      description: trimmedDescription,
      isActive
    };

    try {
      setSaving(true);
      setFormError("");
      setActionMessage("");
      setActionError("");

      if (editingCategory) {
        await updateAdminCategory(
          editingCategory._id,
          categoryData,
          token
        );

        setActionMessage("Category updated successfully.");
      } else {
        await createAdminCategory(categoryData, token);

        setActionMessage("Category created successfully.");
      }

      setShowModal(false);
      setEditingCategory(null);

      await loadCategories();
    } catch (error) {
      console.error("Category save error:", error);

      setFormError(
        error.response?.data?.message ||
        "Failed to save category. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  // Open Delete Confirmation modal
  const handleDeleteClick = (category) => {
    setSelectedCategory(category);
    setDeleteError("");
    setActionMessage("");
    setActionError("");
    setDeleteModal(true);
  };

  // Close Delete Confirmation modal
  const handleCancelDelete = () => {
    if (deleting) return;

    setDeleteModal(false);
    setSelectedCategory(null);
    setDeleteError("");
  };

  // Delete category
  const handleConfirmDelete = async () => {
    if (!selectedCategory || !token) return;

    try {
      setDeleting(true);
      setDeleteError("");

      await deleteAdminCategory(selectedCategory._id, token);

      setDeleteModal(false);
      setSelectedCategory(null);

      setActionMessage("Category deleted successfully.");

      await loadCategories();
    } catch (error) {
      console.error("Category delete error:", error);

      setDeleteError(
        error.response?.data?.message ||
        "Failed to delete category. Please try again."
      );
    } finally {
      setDeleting(false);
    }
  };

  // Search and filter categories
  const filteredCategories = categories.filter((category) => {
    const matchesSearch =
      category.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      category.description?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "active" && category.isActive) ||
      (statusFilter === "inactive" && !category.isActive);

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
    <div className="category-admin-layout">
      <AdminSidebar />

      {/* Main Content */}
      <main className="category-main-content">

        {/* Top Header */}
        <header className="category-topbar">
          <div>
            <h2>Category Management</h2>
            <p>Manage and organize your document categories</p>
          </div>

          <div className="category-topbar-actions">
            <button
              className="category-refresh-btn"
              onClick={() => loadCategories()}
              disabled={loading}
            >
              <i className={`fa-solid fa-rotate ${loading ? "fa-spin" : ""}`}></i>
              Refresh
            </button>

            <button
              className="category-add-btn"
              onClick={handleAddCategory}
            >
              <i className="fa-solid fa-plus"></i>
              Add Category
            </button>
          </div>
        </header>

        {/* Messages */}
        {actionMessage && (
          <div className="category-alert category-alert-success">
            <i className="fa-solid fa-circle-check"></i>
            {actionMessage}

            <button onClick={() => setActionMessage("")}>
              <i className="fa-solid fa-xmark"></i>
            </button>
          </div>
        )}

        {actionError && (
          <div className="category-alert category-alert-error">
            <i className="fa-solid fa-circle-exclamation"></i>
            {actionError}
          </div>
        )}

        {pageError && (
          <div className="category-page-error">
            <i className="fa-solid fa-triangle-exclamation"></i>
            <p>{pageError}</p>

            <button onClick={loadCategories}>
              Try Again
            </button>
          </div>
        )}

        {/* Statistics */}
        <section className="category-statistics-grid">

          <div className="category-stat-card">
            <div className="category-stat-info">
              <span>Total Categories</span>
              <h3>{statistics.totalCategories}</h3>
              <p>All categories</p>
            </div>

            <div className="category-stat-icon purple">
              <i className="fa-solid fa-folder"></i>
            </div>
          </div>

          <div className="category-stat-card">
            <div className="category-stat-info">
              <span>Active Categories</span>
              <h3>{statistics.activeCategories}</h3>
              <p>Currently active</p>
            </div>

            <div className="category-stat-icon green">
              <i className="fa-solid fa-circle-check"></i>
            </div>
          </div>

          <div className="category-stat-card">
            <div className="category-stat-info">
              <span>Inactive Categories</span>
              <h3>{statistics.inactiveCategories}</h3>
              <p>Currently inactive</p>
            </div>

            <div className="category-stat-icon orange">
              <i className="fa-solid fa-folder-closed"></i>
            </div>
          </div>

          <div className="category-stat-card">
            <div className="category-stat-info">
              <span>Total Documents</span>
              <h3>{statistics.totalDocuments}</h3>
              <p>Across all categories</p>
            </div>

            <div className="category-stat-icon blue">
              <i className="fa-solid fa-file-lines"></i>
            </div>
          </div>

          <div className="category-stat-card">
            <div className="category-stat-info">
              <span>Used Categories</span>
              <h3>{statistics.usedCategories}</h3>
              <p>With documents</p>
            </div>

            <div className="category-stat-icon teal">
              <i className="fa-solid fa-folder-open"></i>
            </div>
          </div>

          <div className="category-stat-card">
            <div className="category-stat-info">
              <span>Empty Categories</span>
              <h3>{statistics.emptyCategories}</h3>
              <p>Without documents</p>
            </div>

            <div className="category-stat-icon red">
              <i className="fa-solid fa-folder-minus"></i>
            </div>
          </div>

        </section>

        {/* Category Table Section */}
        <section className="category-table-section">

          <div className="category-table-heading">
            <div>
              <h3>All Categories</h3>
              <p>View and manage your document categories</p>
            </div>

            <span className="category-total-badge">
              {filteredCategories.length} Categories
            </span>
          </div>

          {/* Search and Filter */}
          <div className="category-toolbar">

            <div className="category-search-box">
              <i className="fa-solid fa-magnifying-glass"></i>

              <input
                type="text"
                placeholder="Search categories..."
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
              />
            </div>

            <div className="category-filter-box">
              <i className="fa-solid fa-filter"></i>

              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
              >
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>

          </div>

          {/* Table */}
          <div className="category-table-wrapper">

            <table className="category-table">

              <thead>
                <tr>
                  <th>CATEGORY</th>
                  <th>DESCRIPTION</th>
                  <th>DOCUMENTS</th>
                  <th>STATUS</th>
                  <th>CREATED DATE</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>

              <tbody>

                {loading ? (
                  <tr>
                    <td colSpan="6" className="category-table-message">
                      <i className="fa-solid fa-spinner fa-spin"></i>
                      Loading categories...
                    </td>
                  </tr>
                ) : filteredCategories.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="category-table-message">
                      <i className="fa-solid fa-folder-open"></i>
                      <strong>No categories found</strong>
                      <span>
                        {searchTerm || statusFilter !== "all"
                          ? "Try changing your search or filter."
                          : "Create your first category to get started."}
                      </span>
                    </td>
                  </tr>
                ) : (
                  filteredCategories.map((category) => (
                    <tr key={category._id}>

                      <td>
                        <div className="category-name-cell">
                          <div className="category-row-icon">
                            <i className="fa-solid fa-folder"></i>
                          </div>

                          <button
                            className="category-details-open-link"
                            onClick={() =>
                                navigate(`/admin/categories/${category._id}`)
                            }
                            title={`View ${category.name} documents`}
                            >
                            {category.name}
                            <i className="fa-solid fa-arrow-up-right-from-square"></i>
                           </button>
                        </div>
                      </td>

                      <td>
                        <span
                          className="category-description-cell"
                          title={category.description || ""}
                        >
                          {category.description || "No description"}
                        </span>
                      </td>

                      <td>
                        <span className="category-document-count">
                          <i className="fa-solid fa-file-lines"></i>
                          {category.documentCount || 0}
                        </span>
                      </td>

                      <td>
                        <span
                          className={`category-status ${
                            category.isActive ? "active" : "inactive"
                          }`}
                        >
                          <span></span>
                          {category.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>

                      <td>
                        <span className="category-date">
                          {formatDate(category.createdAt)}
                        </span>
                      </td>

                      <td>
                        <div className="category-action-buttons">

                          <button
                            className="category-edit-btn"
                            title="Edit Category"
                            onClick={() => handleEditCategory(category)}
                          >
                            <i className="fa-solid fa-pen"></i>
                          </button>

                          <button
                            className="category-delete-btn"
                            title="Delete Category"
                            onClick={() => handleDeleteClick(category)}
                          >
                            <i className="fa-solid fa-trash"></i>
                          </button>

                        </div>
                      </td>

                    </tr>
                  ))
                )}

              </tbody>

            </table>

          </div>

          <div className="category-table-footer">
            Showing {filteredCategories.length} of {categories.length} categories
          </div>

        </section>

      </main>

      {/* Add / Edit Category Modal */}
      {showModal && (
        <div
          className="category-modal-overlay"
          onClick={handleCloseModal}
        >
          <div
            className="category-form-modal"
            onClick={(event) => event.stopPropagation()}
          >

            <div className="category-modal-header">
              <div>
                <h3>
                  {editingCategory ? "Edit Category" : "Add New Category"}
                </h3>

                <p>
                  {editingCategory
                    ? "Update category information"
                    : "Create a new document category"}
                </p>
              </div>

              <button
                className="category-modal-close"
                onClick={handleCloseModal}
                disabled={saving}
              >
                <i className="fa-solid fa-xmark"></i>
              </button>
            </div>

            <form onSubmit={handleSubmitCategory}>

              <div className="category-form-group">
                <label>
                  Category Name <span>*</span>
                </label>

                <input
                  type="text"
                  placeholder="Enter category name"
                  value={categoryName}
                  onChange={(event) => setCategoryName(event.target.value)}
                  maxLength={60}
                  autoFocus
                />

                <small>Example: Programming, Database, Artificial Intelligence</small>
              </div>

              <div className="category-form-group">
                <label>Description</label>

                <textarea
                  placeholder="Enter a short category description..."
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  rows={4}
                  maxLength={250}
                />

                <small>{description.length}/250 characters</small>
              </div>

              <div className="category-status-form-group">
                <div>
                  <label>Category Status</label>
                  <p>Enable or disable this category</p>
                </div>

                <label className="category-toggle">
                  <input
                    type="checkbox"
                    checked={isActive}
                    onChange={(event) => setIsActive(event.target.checked)}
                  />

                  <span className="category-toggle-slider"></span>
                </label>
              </div>

              {!isActive && (
                <p className="category-inactive-note">
                  <i className="fa-solid fa-circle-info"></i>
                  Inactive categories should not be assigned to new documents.
                </p>
              )}

              {formError && (
                <div className="category-form-error">
                  <i className="fa-solid fa-circle-exclamation"></i>
                  {formError}
                </div>
              )}

              <div className="category-modal-actions">
                <button
                  type="button"
                  className="category-cancel-btn"
                  onClick={handleCloseModal}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="category-save-btn"
                  disabled={saving}
                >
                  {saving ? (
                    <>
                      <i className="fa-solid fa-spinner fa-spin"></i>
                      Saving...
                    </>
                  ) : (
                    <>
                      <i className="fa-solid fa-check"></i>
                      {editingCategory ? "Update Category" : "Save Category"}
                    </>
                  )}
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteModal && selectedCategory && (
        <div className="category-modal-overlay">
          <div className="category-delete-modal">

            <div className="category-delete-icon">
              <i className="fa-solid fa-trash"></i>
            </div>

            <h3>Delete Category?</h3>

            <p>
              Are you sure you want to delete this category?
            </p>

            <div className="category-delete-details">
              <strong>{selectedCategory.name}</strong>

              <span>
                {selectedCategory.documentCount || 0} documents assigned
              </span>
            </div>

            <div className="category-delete-warning">
              <i className="fa-solid fa-circle-info"></i>

              {selectedCategory.documentCount > 0
                ? "This category has documents assigned to it. Reassign those documents before deleting this category."
                : "This action cannot be undone. The category will be permanently deleted."}
            </div>

            {deleteError && (
              <div className="category-form-error">
                <i className="fa-solid fa-circle-exclamation"></i>
                {deleteError}
              </div>
            )}

            <div className="category-modal-actions">
              <button
                className="category-cancel-btn"
                onClick={handleCancelDelete}
                disabled={deleting}
              >
                Cancel
              </button>

              <button
                className="category-confirm-delete-btn"
                onClick={handleConfirmDelete}
                disabled={deleting || selectedCategory.documentCount > 0}
              >
                {deleting ? (
                  <>
                    <i className="fa-solid fa-spinner fa-spin"></i>
                    Deleting...
                  </>
                ) : (
                  <>
                    <i className="fa-solid fa-trash"></i>
                    Delete Category
                  </>
                )}
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};

export default CategoryManagement;
