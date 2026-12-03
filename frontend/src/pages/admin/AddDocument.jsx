
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import AdminSidebar from "../../components/admin/AdminSidebar";

import {
  createAdminDocument,
  fetchAdminCategories
} from "../../services/adminApi";

import "./AddDocument.css";

const AddDocument = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: "",
    category: "",
    content: ""
  });

  const [categories, setCategories] = useState([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [categoryError, setCategoryError] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Fetch active categories
  useEffect(() => {
    const loadCategories = async () => {
      const token = localStorage.getItem("adminToken");

      if (!token) {
        navigate("/admin/login");
        return;
      }

      try {
        setCategoriesLoading(true);
        setCategoryError("");

        const data = await fetchAdminCategories(token);

        const activeCategories = Array.isArray(data)
          ? data.filter((category) => category.isActive)
          : [];

        setCategories(activeCategories);
      } catch (err) {
        console.error("Fetch categories error:", err);

        if ([401, 403].includes(err.response?.status)) {
          localStorage.removeItem("adminToken");
          localStorage.removeItem("adminData");
          navigate("/admin/login");
          return;
        }

        setCategoryError(
          err.response?.data?.message ||
          "Unable to load categories. Please try again."
        );
      } finally {
        setCategoriesLoading(false);
      }
    };

    loadCategories();
  }, [navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));

    setError("");
    setSuccess("");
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

    const selectedCategory = categories.find(
      (category) => category.name === formData.category
    );

    if (!selectedCategory) {
      setError("Please select a valid active category.");
      return;
    }

    try {
      setLoading(true);

      await createAdminDocument(
        {
          title: formData.title.trim(),
          category: formData.category,
          content: formData.content.trim()
        },
        token
      );

      setSuccess("Document added successfully!");

      setFormData({
        title: "",
        category: "",
        content: ""
      });
    } catch (err) {
      console.error("Add document error:", err);

      if ([401, 403].includes(err.response?.status)) {
        localStorage.removeItem("adminToken");
        localStorage.removeItem("adminData");
        navigate("/admin/login");
        return;
      }

      setError(
        err.response?.data?.message ||
        "Unable to add document. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="add-document-admin-layout">

      <AdminSidebar />

      {/* Main Content */}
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

              <h1>Add New Document</h1>

              <p>Add content to your search engine database.</p>
            </div>
          </header>

          <div className="add-document-layout">

            <section className="add-document-form-card">

              <div className="add-document-card-heading">
                <div className="add-document-heading-icon">
                  <i className="fa-solid fa-file-circle-plus"></i>
                </div>

                <div>
                  <h2>Document Information</h2>
                  <p>Enter the details of your new document.</p>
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
                    disabled={
                      categoriesLoading || categories.length === 0
                    }
                    required
                  >
                    <option value="">
                      {categoriesLoading
                        ? "Loading categories..."
                        : categories.length === 0
                        ? "No active categories available"
                        : "Select a category"}
                    </option>

                    {categories.map((category) => (
                      <option
                        key={category._id}
                        value={category.name}
                      >
                        {category.name}
                      </option>
                    ))}
                  </select>

                  {categoryError && (
                    <p className="category-field-error">
                      {categoryError}
                    </p>
                  )}

                  {!categoriesLoading &&
                    !categoryError &&
                    categories.length === 0 && (
                      <p className="category-field-help">
                        Create an active category first in{" "}
                        <button
                          type="button"
                          className="category-inline-link"
                          onClick={() =>
                            navigate("/admin/categories")
                          }
                        >
                          Category Management
                        </button>
                        .
                      </p>
                    )}

                  {!categoriesLoading && categories.length > 0 && (
                    <p className="category-field-help">
                      Select a category managed from Category Management.
                    </p>
                  )}
                </div>

                <div className="add-document-field">
                  <div className="content-label-row">
                    <label htmlFor="content">
                      Document Content *
                    </label>

                    <span>{getWordCount()} words</span>
                  </div>

                  <textarea
                    id="content"
                    name="content"
                    placeholder="Write or paste your document content here..."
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
                    disabled={loading}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="add-document-submit"
                    disabled={
                      loading ||
                      categoriesLoading ||
                      categories.length === 0
                    }
                  >
                    {loading ? (
                      <>
                        <i className="fa-solid fa-spinner fa-spin"></i>
                        Adding...
                      </>
                    ) : (
                      <>
                        <i className="fa-solid fa-plus"></i>
                        Add Document
                      </>
                    )}
                  </button>

                </div>
              </form>
            </section>

            {/* Information Card */}
            <aside className="add-document-info-card">

              <div className="add-document-info-icon">
                <i className="fa-solid fa-circle-info"></i>
              </div>

              <h3>Before You Add</h3>

              <ul>
                <li>Provide a clear and meaningful title.</li>
                <li>Select an active category from the dropdown.</li>
                <li>Add useful text content for search indexing.</li>
                <li>New documents are initially saved as Pending.</li>
                <li>Use Index Management to make them searchable.</li>
              </ul>

              <div className="add-document-index-note">
                <i className="fa-solid fa-lightbulb"></i>

                <p>
                  After saving, your document will be stored in MongoDB.
                  You must index it separately before it appears in search
                  results.
                </p>
              </div>

            </aside>

          </div>
        </div>
      </main>
    </div>
  );
};

export default AddDocument;
