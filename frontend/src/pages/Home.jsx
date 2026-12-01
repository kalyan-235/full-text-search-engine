
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Home.css";
function Home() {
  const [query, setQuery] = useState("");
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();

    if (!query.trim()) return;

    navigate(`/search?q=${encodeURIComponent(query.trim())}`);
  };

  return (
    <div className="home-page">

      {/* Navbar */}
      <nav className="navbar">
        <div className="logo">
          <span className="logo-icon">S</span>
          <span>Search<span className="logo-highlight">Engine</span></span>
        </div>

        <div className="nav-links">
          <a href="/">Home</a>
          <a href="/about">About</a>
        </div>
      </nav>

      {/* Main Section */}
      <main className="hero-section">

        <div className="hero-content">

          <div className="hero-badge">
            Smart Search Experience
          </div>

          <h1>
            Discover information
            <br />
            <span>faster and smarter.</span>
          </h1>

          <p className="hero-description">
            Search through documents with intelligent full-text
            search, relevant results and smart matching.
          </p>

          {/* Search Form */}
          <form className="search-form" onSubmit={handleSearch}>

            <span className="search-icon">⌕</span>

            <input
              type="text"
              placeholder="Search anything..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />

            <button type="submit">
              Search
            </button>

          </form>

          <p className="search-hint">
            Powered by Inverted Index, BM25 Ranking and Fuzzy Search
          </p>

        </div>

      </main>

      {/* Footer */}
      <footer className="footer">
        <p>© 2026 SearchEngine. Built with MERN Stack.</p>
      </footer>

    </div>
  );
}

export default Home;
