import { useState, useEffect, useRef, useCallback } from "react";
import { Link } from "react-router-dom";
import { searchPosts } from "../api/posts";

const SearchBar = () => {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [totalCount, setTotalCount] = useState(0);

  const containerRef = useRef(null);
  const inputRef = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Debounced search
  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      setShowDropdown(false);
      return;
    }

    const delayDebounce = setTimeout(async () => {
      setLoading(true);
      try {
        const data = await searchPosts({ q: query });
        setResults(data.results || []);
        setTotalCount(data.count || 0);
        setShowDropdown(true);
      } catch (err) {
        console.error("Search error:", err);
        setResults([]);
        setShowDropdown(true); // still show dropdown for "no results"
      } finally {
        setLoading(false);
      }
    }, 300); // 300ms debounce

    return () => clearTimeout(delayDebounce);
  }, [query]);

  const handleFocus = () => {
    if (query.trim() && results.length > 0) {
      setShowDropdown(true);
    }
  };

  const handleInputChange = (e) => {
    setQuery(e.target.value);
  };

  const handleResultClick = () => {
    // Close dropdown and clear input when user selects a result
    setShowDropdown(false);
    setQuery("");
  };

  return (
    <div ref={containerRef} className="relative w-full max-w-md">
      <input
        ref={inputRef}
        type="text"
        placeholder="Search posts..."
        value={query}
        onChange={handleInputChange}
        onFocus={handleFocus}
        className="w-full bg-background border border-border rounded-full px-4 py-2 text-sm text-text-primary placeholder-text-secondary focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent"
      />

      {showDropdown && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-surface border border-border rounded-lg shadow-lg overflow-hidden z-50">
          {loading && (
            <div className="px-4 py-3 text-sm text-text-secondary animate-pulse">
              Searching...
            </div>
          )}

          {!loading && results.length === 0 && (
            <div className="px-4 py-3 text-sm text-text-secondary">
              No posts found
            </div>
          )}

          {!loading && results.length > 0 && (
            <>
              <ul className="divide-y divide-border">
                {results.map((post) => (
                  <li key={post.slug}>
                    <Link
                      to={`/post/${post.slug}`}
                      onClick={handleResultClick}
                      className="block px-4 py-3 hover:bg-background transition-colors"
                    >
                      <div className="text-sm font-medium text-text-primary truncate">
                        {post.title}
                      </div>
                      <div className="text-xs text-text-secondary mt-0.5">
                        @{post.author_username}
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
              {totalCount > results.length && (
                <div className="px-4 py-2 border-t border-border text-center">
                  <Link
                    to={`/posts?q=${encodeURIComponent(query)}`}
                    onClick={handleResultClick}
                    className="text-xs text-accent hover:text-accent-hover"
                  >
                    View all {totalCount} results →
                  </Link>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default SearchBar;
