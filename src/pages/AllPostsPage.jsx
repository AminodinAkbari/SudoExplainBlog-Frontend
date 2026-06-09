import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { fetchAllPosts } from "../api/posts";
import PostCard from "../components/PostCard";
import PostCardSkeleton from "../components/PostCardSkeleton";
import CategoryFilter from "../components/CategoryFilter";

const PAGE_SIZE = 10;

const AllPostsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const searchQuery = searchParams.get("q") || "";
  const searchTags = searchParams.getAll("tag");
  const activeCategory = searchParams.get("category") || "";

  const [posts, setPosts] = useState([]);
  const [pagination, setPagination] = useState({ next: null, previous: null });
  const [count, setCount] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const totalPages = Math.max(1, Math.ceil(count / PAGE_SIZE));

  const handleCategoryChange = (slug) => {
    // Update URL params, resetting page
    const newParams = new URLSearchParams(searchParams);
    if (slug) {
      newParams.set("category", slug);
    } else {
      newParams.delete("category");
    }
    // Remove page param to reset to page 1
    newParams.delete("page");
    setSearchParams(newParams);
  };

  const getPageNumber = (url) => {
    if (!url) return null;
    const match = url.match(/[?&]page=(\d+)/);
    return match ? parseInt(match[1], 10) : null;
  };

  const loadPosts = async (url) => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchAllPosts({
        pageUrl: url,
        q: searchQuery,
        tags: searchTags,
        category: activeCategory,
      });
      setPosts(data.results);
      setPagination({ next: data.next, previous: data.previous });
      setCount(data.count);

      const nextPage = getPageNumber(data.next);
      const prevPage = getPageNumber(data.previous);
      if (nextPage) setCurrentPage(nextPage - 1);
      else if (prevPage) setCurrentPage(prevPage + 1);
      else setCurrentPage(1);
    } catch (err) {
      setError("Failed to fetch posts.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPosts(null);
  }, [searchQuery, searchTags.join(","), activeCategory]); // re‑fetch when search params change (or a category selected)

  return (
    <div>
      <section className="mb-8">
        <h1 className="text-3xl font-bold text-accent">
          {searchQuery
            ? `Results for “${searchQuery}”`
            : searchTags.length > 0
              ? `Posts tagged “${searchTags.join(", ")}”`
              : "All Posts"}
        </h1>
        <div className="mt-4">
          <CategoryFilter
            selected={activeCategory}
            onSelect={handleCategoryChange}
          />
        </div>
        <p className="text-text-secondary text-sm mt-1">
          Dive into the complete archive.
        </p>
      </section>

      {loading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <PostCardSkeleton key={i} />
          ))}
        </div>
      )}

      {error && (
        <div className="text-center text-red-400 py-12">
          <p>{error}</p>
        </div>
      )}

      {!loading && !error && posts.length === 0 && (
        <p className="text-center text-text-secondary py-12">No posts found.</p>
      )}

      {!loading && !error && posts.length > 0 && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {posts.map((post, index) => (
              <PostCard key={post.slug} post={post} delay={index * 80} />
            ))}
          </div>

          {/* Pagination with page indicator */}
          <div className="flex items-center justify-center gap-4 mt-10">
            <button
              onClick={() => loadPosts(pagination.previous)}
              disabled={!pagination.previous}
              className="px-4 py-2 border border-border rounded text-sm text-text-primary hover:border-accent disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              ← Previous
            </button>
            <span className="text-sm text-text-secondary">
              Page {currentPage} of {totalPages}
            </span>
            <button
              onClick={() => loadPosts(pagination.next)}
              disabled={!pagination.next}
              className="px-4 py-2 border border-border rounded text-sm text-text-primary hover:border-accent disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              Next →
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default AllPostsPage;
