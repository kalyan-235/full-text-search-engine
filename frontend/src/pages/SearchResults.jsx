
import React, { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

import {
  searchDocuments,
  fetchCategories,
  fetchSuggestions
} from "../services/searchApi";

import "./SearchResults.css";

function SearchResults() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const query = searchParams.get("q") || "";
  const page = Math.max(1, Number(searchParams.get("page")) || 1);
  const category = searchParams.get("category") || "all";
  const sort = searchParams.get("sort") || "relevance";

  const [inputQuery, setInputQuery] = useState(query);
  const [searchData, setSearchData] = useState(null);

  const [categories, setCategories] = useState([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [categoryError, setCategoryError] = useState("");

  // Autocomplete states
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [suggestionsLoading, setSuggestionsLoading] = useState(false);
  const [activeSuggestion, setActiveSuggestion] = useState(-1);

  const searchInputRef = useRef(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Fetch categories from MongoDB
  useEffect(() => {
    let active = true;

    const loadCategories = async () => {
      try {
        setCategoriesLoading(true);
        setCategoryError("");

        const data = await fetchCategories();

        if (active) {
          setCategories(data);
        }
      } catch (err) {
        if (active) {
          setCategoryError("Unable to load categories.");
        }
      } finally {
        if (active) {
          setCategoriesLoading(false);
        }
      }
    };

    loadCategories();

    return () => {
      active = false;
    };
  }, []);

  // Fetch search results whenever options change
  useEffect(() => {
    setInputQuery(query);

    if (!query.trim()) {
      setSearchData(null);
      setLoading(false);
      return;
    }

    let active = true;

    const fetchResults = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await searchDocuments(
          query,
          page,
          10,
          category,
          sort
        );

        if (active) {
          setSearchData(data);
        }
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.message ||
              "Unable to fetch search results. Please try again."
          );
          setSearchData(null);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchResults();

    return () => {
      active = false;
    };
  }, [query, page, category, sort]);

  // Live search suggestions with 300ms debounce
  useEffect(() => {
    const searchTerm = inputQuery.trim();

    if (!showSuggestions || searchTerm.length < 2) {
      setSuggestions([]);
      setSuggestionsLoading(false);
      return;
    }

    let active = true;

    const timer = setTimeout(async () => {
      try {
        setSuggestionsLoading(true);

        const data = await fetchSuggestions(searchTerm);

        if (active) {
          setSuggestions(data);
          setActiveSuggestion(-1);
        }
      } catch (err) {
        if (active) {
          console.error("Suggestions error:", err);
          setSuggestions([]);
        }
      } finally {
        if (active) {
          setSuggestionsLoading(false);
        }
      }
    }, 300);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [inputQuery, showSuggestions]);

  // Close suggestions when clicking outside the search input area
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        searchInputRef.current &&
        !searchInputRef.current.contains(event.target)
      ) {
        setShowSuggestions(false);
        setActiveSuggestion(-1);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Handle input changes
  const handleInputChange = (e) => {
    setInputQuery(e.target.value);
    setShowSuggestions(true);
    setActiveSuggestion(-1);
  };

  // Handle new search
  const handleSearch = (e) => {
    e.preventDefault();

    if (!inputQuery.trim()) return;

    setShowSuggestions(false);
    setSuggestions([]);
    setActiveSuggestion(-1);

    setSearchParams({
      q: inputQuery.trim(),
      page: "1",
      category,
      sort
    });
  };

  // Handle suggestion click
  const handleSuggestionClick = (suggestion) => {
    setInputQuery(suggestion);
    setShowSuggestions(false);
    setSuggestions([]);
    setActiveSuggestion(-1);

    setSearchParams({
      q: suggestion,
      page: "1",
      category,
      sort
    });
  };

  // Handle category filter
  const handleCategoryChange = (e) => {
    setSearchParams({
      q: query,
      page: "1",
      category: e.target.value,
      sort
    });
  };

  // Handle sorting
  const handleSortChange = (e) => {
    setSearchParams({
      q: query,
      page: "1",
      category,
      sort: e.target.value
    });
  };

  // Handle pagination
  const handlePageChange = (newPage) => {
    setSearchParams({
      q: query,
      page: String(newPage),
      category,
      sort
    });

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  };

  // Handle keyboard navigation in suggestions
  const handleKeyDown = (e) => {
    if (e.key === "Escape") {
      setShowSuggestions(false);
      setActiveSuggestion(-1);
      return;
    }

    if (!showSuggestions || suggestions.length === 0) {
      return;
    }

    if (e.key === "ArrowDown") {
      e.preventDefault();

      setActiveSuggestion((prev) =>
        prev < suggestions.length - 1 ? prev + 1 : 0
      );
    }

    if (e.key === "ArrowUp") {
      e.preventDefault();

      setActiveSuggestion((prev) =>
        prev > 0 ? prev - 1 : suggestions.length - 1
      );
    }

    if (e.key === "Enter" && activeSuggestion >= 0) {
      e.preventDefault();
      handleSuggestionClick(suggestions[activeSuggestion]);
    }
  };

  const pagination = searchData?.pagination;
  const results = searchData?.results || [];

  return (
    <div className="results-page">

      {/* Header */}
      <header className="results-header">

        <div
          className="results-logo"
          onClick={() => navigate("/")}
        >
          <span className="results-logo-icon">S</span>
          <span>
            Search<span className="results-logo-highlight">Engine</span>
          </span>
        </div>

        {/* Search Form with Autocomplete */}
        <form
          className="results-search-form"
          onSubmit={handleSearch}
        >
          <div
            className="search-input-wrapper"
            ref={searchInputRef}
          >

            <input
              type="text"
              placeholder="Search anything..."
              value={inputQuery}
              onChange={handleInputChange}
              onFocus={() => setShowSuggestions(true)}
              onKeyDown={handleKeyDown}
              autoComplete="off"
            />

            {/* Suggestions Dropdown */}
            {showSuggestions && inputQuery.trim().length >= 2 && (
              <div className="suggestions-dropdown">

                {suggestionsLoading && (
                  <div className="suggestion-message">
                    Loading suggestions...
                  </div>
                )}

                {!suggestionsLoading && suggestions.length > 0 && (
                  suggestions.map((suggestion, index) => (
                    <button
                      type="button"
                      key={`${suggestion}-${index}`}
                      className={`suggestion-item ${
                        activeSuggestion === index ? "active" : ""
                      }`}
                      onMouseEnter={() => setActiveSuggestion(index)}
                      onClick={() => handleSuggestionClick(suggestion)}
                    >
                      <span>⌕</span>
                      {suggestion}
                    </button>
                  ))
                )}

                {!suggestionsLoading && suggestions.length === 0 && (
                  <div className="suggestion-message">
                    No suggestions found
                  </div>
                )}

              </div>
            )}

          </div>

          <button type="submit">
            Search
          </button>
        </form>

        <button
          className="home-button"
          onClick={() => navigate("/")}
        >
          Home
        </button>

      </header>

      {/* Results Section */}
      <main className="results-container">

        {loading && (
          <div className="loading-message">
            Searching documents...
          </div>
        )}

        {!loading && error && (
          <div className="error-message">
            {error}
          </div>
        )}

        {!loading && !error && searchData && (
          <>

            <div className="results-info">
              <h2>
                Search results for "{query}"
              </h2>

              <p>
                {pagination?.totalResults ?? results.length} documents found
              </p>
            </div>

            {/* Filters and Sorting */}
            <div className="results-controls">

              <div className="filter-group">
                <label htmlFor="category-filter">
                  Category
                </label>

                <select
                  id="category-filter"
                  value={category}
                  onChange={handleCategoryChange}
                  disabled={categoriesLoading}
                >
                  <option value="all">All Categories</option>

                  {categories.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>

                {categoryError && (
                  <small className="error-message">
                    {categoryError}
                  </small>
                )}
              </div>

              <div className="filter-group">
                <label htmlFor="sort-filter">
                  Sort By
                </label>

                <select
                  id="sort-filter"
                  value={sort}
                  onChange={handleSortChange}
                >
                  <option value="relevance">Relevance</option>
                  <option value="newest">Newest First</option>
                  <option value="oldest">Oldest First</option>
                </select>
              </div>

            </div>

            {/* Search Results */}
            {results.length > 0 ? (
              <>

                <div className="results-list">

                  {results.map((item) => (
                    <article
                      className="result-card"
                      key={item._id}
                    >

                      <div className="result-category">
                        {item.category || "Uncategorized"}
                      </div>

                      <h3 className="result-title">
                        {item.highlightedTitle ? (
                          <span
                            dangerouslySetInnerHTML={{
                              __html: item.highlightedTitle
                            }}
                          />
                        ) : (
                          item.title
                        )}
                      </h3>

                      <p className="result-content">
                        {item.highlightedContent ? (
                          <span
                            dangerouslySetInnerHTML={{
                              __html: item.highlightedContent
                            }}
                          />
                        ) : (
                          item.content
                        )}
                      </p>

                      <div className="result-meta">
                        <span>
                          Relevance Score: {item.score}
                        </span>

                        <span>
                          Matched: {item.matchedTerms?.join(", ")}
                        </span>
                      </div>

                    </article>
                  ))}

                </div>

                {/* Pagination */}
                {pagination && pagination.totalPages > 1 && (
                  <div className="pagination">

                    <button
                      disabled={!pagination.hasPreviousPage}
                      onClick={() => handlePageChange(page - 1)}
                    >
                      Previous
                    </button>

                    <span>
                      Page {pagination.currentPage} of {pagination.totalPages}
                    </span>

                    <button
                      disabled={!pagination.hasNextPage}
                      onClick={() => handlePageChange(page + 1)}
                    >
                      Next
                    </button>

                  </div>
                )}

              </>
            ) : (
              <div className="no-results">
                <h3>No documents found</h3>
                <p>
                  Try another category or search term.
                </p>
              </div>
            )}

          </>
        )}

      </main>

      <footer className="results-footer">
        © 2026 SearchEngine. Built with MERN Stack.
      </footer>

    </div>
  );
}

export default SearchResults;
