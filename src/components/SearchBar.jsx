import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { searchPosts } from "../api/posts";
import { fetchTags } from "../api/tags";

const SearchBar = () => {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [totalCount, setTotalCount] = useState(0);

  const [allTags, setAllTags] = useState([]);
  const [selectedTags, setSelectedTags] = useState([]);
  const [tagSuggestions, setTagSuggestions] = useState([]);

  const containerRef = useRef(null);
  const inputRef = useRef(null);

  // Fetch all tags on mount
  useEffect(() => {
    const loadTags = async () => {
      try {
        const data = await fetchTags();
        const tagList = Array.isArray(data) ? data : data.results || [];
        setAllTags(tagList);
      } catch (err) {
        console.error("Failed to fetch tags:", err);
      }
    };
    loadTags();
  }, []);

  // Close dropdown on outside click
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
    if (!query.trim() && selectedTags.length === 0) {
      setResults([]);
      setShowDropdown(false);
      return;
    }

    const delayDebounce = setTimeout(async () => {
      setLoading(true);
      try {
        const data = await searchPosts({ q: query, tags: selectedTags });
        setResults(data.results || []);
        setTotalCount(data.count || 0);
        setShowDropdown(true);
      } catch (err) {
        console.error("Search error:", err);
        setResults([]);
        setShowDropdown(true);
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => clearTimeout(delayDebounce);
  }, [query, selectedTags]);

  // Compute tag suggestions
  useEffect(() => {
    if (!query.trim()) {
      setTagSuggestions([]);
      return;
    }
    const lowerQuery = query.toLowerCase();
    const filtered = allTags.filter(
      (tag) =>
        tag.name.toLowerCase().includes(lowerQuery) &&
        !selectedTags.includes(tag.slug),
    );
    setTagSuggestions(filtered.slice(0, 5));
  }, [query, allTags, selectedTags]);

  const handleFocus = () => {
    if (
      (query.trim() || selectedTags.length) &&
      (results.length > 0 || tagSuggestions.length > 0)
    ) {
      setShowDropdown(true);
    }
  };

  const addTag = (tagSlug) => {
    if (!selectedTags.includes(tagSlug)) {
      setSelectedTags([...selectedTags, tagSlug]);
    }
    inputRef.current?.focus();
  };

  const removeTag = (tagSlug) => {
    setSelectedTags(selectedTags.filter((s) => s !== tagSlug));
  };

  const getTagName = (slug) => {
    const tag = allTags.find((t) => t.slug === slug);
    return tag ? tag.name : slug;
  };

  // Build "view all" link
  const viewAllParams = new URLSearchParams();
  if (query.trim()) viewAllParams.set("q", query);
  selectedTags.forEach((slug) => viewAllParams.append("tag", slug));

  return (
    <div ref={containerRef} className="relative w-md max-w-2xl">
      {/* Search input row */}
      <div className="flex items-center gap-2 border-b border-border focus-within:border-accent transition-colors pb-1">
        {/* Search icon */}
        <svg
          className="w-5 h-5 text-text-secondary flex-shrink-0"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M21 21l-4.35-4.35M11 19a8 8 0 100-16 8 8 0 000 16z"
          />
        </svg>

        {/* Selected tag pills (compact) */}
        {selectedTags.map((slug) => (
          <span
            key={slug}
            className="inline-flex items-center gap-1 text-xs bg-accent/10 text-accent px-2 py-0.5 rounded-full border border-accent/30 flex-shrink-0"
          >
            {getTagName(slug)}
            <button
              type="button"
              onClick={() => removeTag(slug)}
              className="ml-1 text-accent hover:text-accent-hover"
            >
              &times;
            </button>
          </span>
        ))}

        {/* Text input */}
        <input
          ref={inputRef}
          type="text"
          placeholder="Search Posts..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={handleFocus}
          className="flex-1 min-w-0 bg-transparent border-none outline-none text-text-primary placeholder-text-secondary text-sm"
        />
      </div>

      {/* Dropdown */}
      {showDropdown && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-surface border border-border rounded-lg shadow-xl z-50 overflow-hidden animate-fade-in-up">
          {/* Tag suggestions */}
          {tagSuggestions.length > 0 && (
            <div className="px-3 py-2 border-b border-border">
              <div className="text-xs text-text-secondary mb-1">Tags</div>
              <div className="flex flex-wrap gap-1">
                {tagSuggestions.map((tag) => (
                  <button
                    key={tag.slug}
                    onClick={() => addTag(tag.slug)}
                    className="text-xs px-2 py-0.5 bg-background text-text-secondary rounded hover:bg-accent/10 hover:text-accent border border-border transition-colors"
                  >
                    {tag.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Active tag filter indicator */}
          {selectedTags.length > 0 && (
            <div className="px-4 py-2 border-b border-border flex items-center justify-between text-xs">
              <span className="text-text-secondary">
                Filtered by:{" "}
                {selectedTags.map((slug) => getTagName(slug)).join(", ")}
              </span>
              <button
                onClick={() => setSelectedTags([])}
                className="text-accent hover:text-accent-hover cursor-pointer"
              >
                Clear
              </button>
            </div>
          )}

          {loading && (
            <div className="px-4 py-3 text-sm text-text-secondary animate-pulse">
              Searching...
            </div>
          )}

          {!loading && results.length === 0 && !tagSuggestions.length && (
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
                      onClick={() => {
                        setShowDropdown(false);
                        setQuery("");
                        setSelectedTags([]);
                      }}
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
                    to={`/posts?${viewAllParams.toString()}`}
                    onClick={() => {
                      setShowDropdown(false);
                      setQuery("");
                      setSelectedTags([]);
                    }}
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
