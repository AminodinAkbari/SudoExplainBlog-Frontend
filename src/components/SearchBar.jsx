import { useState, useEffect, useRef, useCallback } from "react";
import { Link } from "react-router-dom";
import { searchPosts } from "../api/posts";
import { fetchTags } from "../api/tags";

const SearchBar = () => {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [totalCount, setTotalCount] = useState(0);

  // Tag state
  const [allTags, setAllTags] = useState([]); // all available tags
  const [selectedTags, setSelectedTags] = useState([]); // slugs of selected tags
  const [tagSuggestions, setTagSuggestions] = useState([]);

  const containerRef = useRef(null);
  const inputRef = useRef(null);

  // Fetch all tags on mount
  useEffect(() => {
    const loadTags = async () => {
      try {
        const data = await fetchTags();
        // If data is array of {name, slug} or just array of strings – adapt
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
  }, [query, selectedTags]); // now depends on tags too

  // Compute tag suggestions based on query and exclude already selected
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
    setTagSuggestions(filtered.slice(0, 5)); // limit to 5 suggestions
  }, [query, allTags, selectedTags]);

  const handleFocus = () => {
    if (
      (query.trim() || selectedTags.length) &&
      (results.length > 0 || tagSuggestions.length > 0)
    ) {
      setShowDropdown(true);
    }
  };

  const handleInputChange = (e) => {
    setQuery(e.target.value);
  };

  const addTag = (tagSlug) => {
    if (!selectedTags.includes(tagSlug)) {
      setSelectedTags([...selectedTags, tagSlug]);
    }
    // Clear query to focus on tags? Optionally clear query.
    // setQuery('');
  };

  const removeTag = (tagSlug) => {
    setSelectedTags(selectedTags.filter((s) => s !== tagSlug));
  };

  const handleResultClick = () => {
    setShowDropdown(false);
    setQuery("");
  };

  // Build "view all" link with both q and tags
  const viewAllParams = new URLSearchParams();
  if (query.trim()) viewAllParams.set("q", query);
  selectedTags.forEach((slug) => viewAllParams.append("tag", slug));

  // Helper to get tag name from slug
  const getTagName = (slug) => {
    const tag = allTags.find((t) => t.slug === slug);
    return tag ? tag.name : slug;
  };

  return (
    <div ref={containerRef} className="relative w-full max-w-md">
      {/* Input + selected tags */}
      <div className="flex flex-wrap items-center gap-1 bg-background border border-border rounded-full px-4 py-2 focus-within:ring-2 focus-within:ring-accent focus-within:border-transparent">
        {/* Selected tag pills */}
        {selectedTags.map((slug) => (
          <span
            key={slug}
            className="inline-flex items-center gap-1 text-xs bg-accent/10 text-accent px-2 py-0.5 rounded-full border border-accent/30"
          >
            {getTagName(slug)}
            <button
              type="button"
              onClick={() => removeTag(slug)}
              className="ml-1 w-4 h-4 flex items-center justify-center rounded-full hover:bg-accent/20 text-accent hover:text-accent-hover text-sm leading-none cursor-pointer"
              aria-label={`Remove ${getTagName(slug)} tag`}
            >
              ×
            </button>
          </span>
        ))}
        <input
          ref={inputRef}
          type="text"
          placeholder="Search posts..."
          value={query}
          onChange={handleInputChange}
          onFocus={handleFocus}
          className="flex-1 min-w-[100px] bg-transparent text-sm text-text-primary placeholder-text-secondary outline-none"
        />
      </div>

      {/* Active tag filter alert – positioned absolute below input */}
      {selectedTags.length > 0 && (
        <div className="absolute top-full left-0 right-0 mt-1 flex items-center justify-between bg-accent/10 border border-accent/40 rounded-lg px-3 py-1.5 text-xs text-accent z-40">
          <span>
            You are searching in{" "}
            <span className="font-medium">
              {selectedTags.map((slug) => getTagName(slug)).join(", ")}
            </span>{" "}
            tag{selectedTags.length > 1 ? "s" : ""}.
          </span>
          <button
            onClick={() => setSelectedTags([])}
            className="ml-2 underline hover:text-accent-hover cursor-pointer"
          >
            Clear
          </button>
        </div>
      )}

      {/* Dropdown */}
      {showDropdown && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-surface border border-border rounded-lg shadow-lg overflow-hidden z-50">
          {/* Tag suggestions */}
          {tagSuggestions.length > 0 && (
            <div className="px-3 py-2 border-b border-border">
              <div className="text-xs text-text-secondary mb-1">Tags</div>
              <div className="flex flex-wrap gap-1">
                {tagSuggestions.map((tag) => (
                  <button
                    key={tag.slug}
                    onClick={() => {
                      addTag(tag.slug);
                      setQuery(""); // optional
                      inputRef.current?.focus();
                    }}
                    className="text-xs px-2 py-0.5 bg-background text-text-secondary rounded hover:bg-accent/10 hover:text-accent border border-border transition-colors"
                  >
                    {tag.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Active filter indicator – NEW */}
          {selectedTags.length > 0 && (
            <div className="px-4 py-2 border-b border-border flex items-center justify-between">
              <span className="text-xs text-text-secondary">
                Filtered by:{" "}
                {selectedTags.map((slug) => getTagName(slug)).join(", ")}
              </span>
              <button
                onClick={() => setSelectedTags([])}
                className="text-xs text-accent hover:text-accent-hover ml-2 cursor-pointer"
              >
                Clear all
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
                    to={`/posts?${viewAllParams.toString()}`}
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
