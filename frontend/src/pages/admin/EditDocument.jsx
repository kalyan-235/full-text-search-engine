
import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import AdminSidebar from "../../components/admin/AdminSidebar";

import {
  fetchSingleAdminDocument,
  updateAdminDocument,
  fetchAdminCategories
} from "../../services/adminApi";

import "./AddDocument.css";

const EditDocument = () => {
  const navigate = useNavigate();
  const { id } = useParams();

  const [formData, setFormData] = useState({
    title: "",
    category: "",
    content: ""
  });

  const [categories, setCategories] = useState([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [categoryError, setCategoryError] = useState("");
  const [initialCategory, setInitialCategory] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Fetch document and available categories
  useEffect(() => {
    const loadData = async () => {
      const token = localStorage.getItem("adminToken");

      if (!token) {
        navigate("/admin/login");
        return;
      }

      try {
        setError("");
        setCategoryError("");

        // Load document first
        const document = await fetchSingleAdminDocument(id, token);

        setFormData({
          title: document.title || "",
          category: document.category || "",
          content: document.content || ""
        });
        setInitialCategory(document.category || "");
        // Load categories separately
        try {
          setCategoriesLoading(true);

          const data = await fetchAdminCategories(token);

          const activeCategories = Array.isArray(data)
            ? data.filter((category) => category.isActive)
            : [];

          setCategories(activeCategories);
        } catch (categoryErr) {
          console.error("Fetch categories error:", categoryErr);

          if ([401, 403].includes(categoryErr.response?.status)) {
            localStorage.removeItem("adminToken");
            localStorage.removeItem("adminData");
            navigate("/admin/login");
            return;
          }

          setCategoryError(
            categoryErr.response?.data?.message ||
            "Unable to load available categories."
          );
        } finally {
          setCategoriesLoading(false);
        }
      } catch (err) {
        console.error("Fetch document error:", err);

        if ([401, 403].includes(err.response?.status)) {
          localStorage.removeItem("adminToken");
          localStorage.removeItem("adminData");
          navigate("/admin/login");
          return;
        }

        setError(
          err.response?.data?.message ||
          "Unable to load document details."
        );
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [id, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));

    setSuccess("");
    setError("");
  };

  const getWordCount = () => {
    return formData.content.trim()
      ? formData.content.trim().split(/\s+/).length
      : 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    const token = localStorage.getItem("adminToken");

    if (!token) {
      navigate("/admin/login");
      return;
    }

    if (
      !formData.title.trim() ||
      !formData.category ||
      !formData.content.trim()
    ) {
      setError("Please fill in all fields.");
      return;
    }

    const isExistingInactiveCategory =
      formData.category === initialCategory &&
      !categories.some(
        (category) => category.name === formData.category
      );

    const selectedActiveCategory = categories.find(
      (category) => category.name === formData.category
    );

    if (!selectedActiveCategory && !isExistingInactiveCategory) {
      setError("Please select a valid active category.");
      return;
    }

    try {
      setSaving(true);

      await updateAdminDocument(
        id,
        {
          title: formData.title.trim(),
          category: formData.category,
          content: formData.content.trim()
        },
        token
      );

      setSuccess("Document updated successfully!");
    } catch (err) {
      console.error("Update document error:", err);

      if ([401, 403].includes(err.response?.status)) {
        localStorage.removeItem("adminToken");
        localStorage.removeItem("adminData");
        navigate("/admin/login");
        return;
      }

      setError(
        err.response?.data?.message ||
        "Unable to update document. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="add-document-admin-layout">
        <AdminSidebar />
        <main className="add-document-main">
          <div className="documents-loading">
            <div className="documents-spinner"></div>
            <p>Loading document details...</p>
          </div>
        </main>
      </div>
    );
  }

  if (error && !formData.title && !formData.content) {
    return (
      <div className="add-document-admin-layout">
        <AdminSidebar />
        <main className="add-document-main">
          <div className="documents-loading">
            <div className="add-document-alert error">
              <i className="fa-solid fa-circle-exclamation"></i>
              {error}
            </div>

            <button
              className="add-document-cancel"
              onClick={() => navigate("/admin/documents")}
            >
              Back to Documents
            </button>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="add-document-admin-layout">
      <AdminSidebar />
      <main className="add-document-main">
        <div className="add-document-page">
          <header className="add-document-header">
            <div>
              <button
                className="add-document-back"
                onClick={() => navigate("/admin/documents")}
              >
                <i className="fa-solid fa-arrow-left"></i>
                Back to Documents
              </button>

              <h1>Edit Document</h1>

              <p>Update the document information and content.</p>
            </div>
          </header>

      <div className="add-document-layout">
        <section className="add-document-form-card">
          <div className="add-document-card-heading">
            <div className="add-document-heading-icon">
              <i className="fa-solid fa-file-pen"></i>
            </div>

            <div>
              <h2>Update Document Information</h2>
              <p>Modify the existing document details.</p>
            </div>
          </div>

          {error && (
            <div className="add-document-alert error">
              <i className="fa-solid fa-circle-exclamation"></i>
              {error}
            </div>
          )}

          {success && (
            <div className="add-document-alert success">
              <i className="fa-solid fa-circle-check"></i>
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="add-document-field">
              <label htmlFor="title">Document Title *</label>

              <input
                id="title"
                type="text"
                name="title"
                placeholder="Enter document title"
                value={formData.title}
                onChange={handleChange}
                maxLength={200}
                required
              />
            </div>

            <div className="add-document-field">
              <label htmlFor="category">Category *</label>

              <select
                id="category"
                name="category"
                value={formData.category}
                onChange={handleChange}
                disabled={categoriesLoading}
                required
              >
                <option value="">
                  {categoriesLoading
                    ? "Loading categories..."
                    : "Select a category"}
                </option>

                {formData.category &&
                  !categories.some(
                    (category) => category.name === formData.category
                  ) && (
                    <option value={formData.category}>
                      {formData.category} (Inactive or unavailable)
                    </option>
                  )}

                {categories.map((category) => (
                  <option key={category._id} value={category.name}>
                    {category.name}
                  </option>
                ))}
              </select>

              {categoryError && (
                <p className="category-field-error">{categoryError}</p>
              )}

              {formData.category &&
                !categories.some(
                  (category) => category.name === formData.category
                ) && (
                  <p className="category-field-help">
                    This document currently uses an inactive or unavailable
                    category. You can keep it or select another active category.
                  </p>
                )}
            </div>

            <div className="add-document-field">
              <div className="content-label-row">
                <label htmlFor="content">Document Content *</label>
                <span>{getWordCount()} words</span>
              </div>

              <textarea
                id="content"
                name="content"
                placeholder="Enter document content..."
                value={formData.content}
                onChange={handleChange}
                rows={12}
                required
              />
            </div>

            <div className="add-document-form-actions">
              <button
                type="button"
                className="add-document-cancel"
                onClick={() => navigate("/admin/documents")}
                disabled={saving}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="add-document-submit"
                disabled={saving || categoriesLoading}
              >
                {saving ? (
                  <>
                    <i className="fa-solid fa-spinner fa-spin"></i>
                    Saving...
                  </>
                ) : (
                  <>
                    <i className="fa-solid fa-floppy-disk"></i>
                    Save Changes
                  </>
                )}
              </button>
            </div>
          </form>
        </section>

        <aside className="add-document-info-card">
          <div className="add-document-info-icon">
            <i className="fa-solid fa-circle-info"></i>
          </div>

          <h3>Editing Information</h3>

          <ul>
            <li>Existing document details are loaded automatically.</li>
            <li>Select a category from the available active categories.</li>
            <li>Word count updates when content changes.</li>
            <li>Saving content changes marks the document as Pending.</li>
            <li>Re-index the document before expecting updated content in search results.</li>
          </ul>

          <div className="add-document-index-note">
            <i className="fa-solid fa-lightbulb"></i>
            <p>
              If you change document content, the old index is no longer
              considered valid. Re-index the document after updating it.
            </p>
          </div>
        </aside>
        </div>
        </div>
      </main>
    </div>
  );
};

export default EditDocument;
