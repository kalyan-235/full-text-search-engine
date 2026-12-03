
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { adminLogin } from "../../services/adminApi";
import "@fortawesome/fontawesome-free/css/all.min.css";
import "./AdminLogin.css";

const AdminLogin = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: ""
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));

    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.email.trim() || !formData.password) {
      setError("Please enter email and password.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const data = await adminLogin(
        formData.email.trim(),
        formData.password
      );

      localStorage.setItem("adminToken", data.token);
      localStorage.setItem("adminData", JSON.stringify(data.admin));

      navigate("/admin/dashboard");

    } catch (error) {
      setError(
        error.response?.data?.message ||
        "Login failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-login-page">

      {/* Left Branding Section */}
      <div className="admin-login-brand">

        <div className="brand-logo">
          <div className="brand-icon">
            <i className="fas fa-search"></i>
          </div>

          <span>Search<span>Engine</span></span>
        </div>

        <div className="brand-content">
          <span className="brand-tag">ADMIN CONTROL PANEL</span>

          <h1>
            Manage your search engine
            <span> with confidence.</span>
          </h1>

          <p>
            Monitor documents, manage indexes, analyze search
            activity and control your search engine from one
            centralized dashboard.
          </p>

          <div className="brand-features">
            <div>
              <i className="fas fa-file-alt"></i>
              <span>Document Management</span>
            </div>

            <div>
              <i className="fas fa-database"></i>
              <span>Index Management</span>
            </div>

            <div>
              <i className="fas fa-chart-line"></i>
              <span>Search Analytics</span>
            </div>
          </div>
        </div>

        <div className="brand-footer">
          © 2026 Search Engine Admin Portal
        </div>

      </div>

      {/* Right Login Section */}
      <div className="admin-login-form-section">

        <div className="admin-login-card">

          <div className="login-mobile-logo">
            <i className="fas fa-search"></i>
            <span>SearchEngine</span>
          </div>

          <div className="login-heading">
            <span>WELCOME BACK</span>
            <h2>Admin Login</h2>
            <p>Sign in to access your administration panel.</p>
          </div>

          <form onSubmit={handleSubmit}>

            <div className="admin-form-group">
              <label htmlFor="admin-email">Email Address</label>

              <div className="admin-input-wrapper">
                <i className="fas fa-envelope"></i>

                <input
                  type="email"
                  id="admin-email"
                  name="email"
                  placeholder="Enter your admin email"
                  value={formData.email}
                  onChange={handleChange}
                  autoComplete="username"
                  required
                />
              </div>
            </div>

            <div className="admin-form-group">
              <label htmlFor="admin-password">Password</label>

              <div className="admin-input-wrapper">
                <i className="fas fa-lock"></i>

                <input
                  type={showPassword ? "text" : "password"}
                  id="admin-password"
                  name="password"
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={handleChange}
                  autoComplete="current-password"
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  <i className={`fas ${showPassword ? "fa-eye-slash" : "fa-eye"}`}></i>
                </button>
              </div>
            </div>

            {error && (
              <div className="admin-login-error">
                <i className="fas fa-circle-exclamation"></i>
                {error}
              </div>
            )}

            <button
              type="submit"
              className="admin-login-button"
              disabled={loading}
            >
              {loading ? "Signing in..." : "Sign In to Dashboard"}
              {!loading && <i className="fas fa-arrow-right"></i>}
            </button>

          </form>

          <div className="login-security-note">
            <i className="fas fa-shield-halved"></i>
            <span>Secure admin authentication</span>
          </div>

        </div>

      </div>

    </div>
  );
};

export default AdminLogin;
