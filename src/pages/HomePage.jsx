import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { fetchPosts } from "../api/posts";
import PostCard from "../components/PostCard";
import PostCardSkeleton from "../components/PostCardSkeleton";
import { ROUTES } from "../config";

const HomePage = () => {
  const [latestPosts, setLatestPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadLatest = async () => {
      setLoading(true);
      setError(null);
      try {
        // Fetch only the first page with a small page_size
        const data = await fetchPosts(null, { page_size: 3 });
        setLatestPosts(data.results);
      } catch (err) {
        setError("Failed to fetch latest posts. Is the API running?");
      } finally {
        setLoading(false);
      }
    };
    loadLatest();
  }, []);

  return (
    <div>
      {/* Hero section */}
      <section className="mb-10 text-center">
        <h1 className="text-4xl md:text-5xl font-bold text-accent mb-3">
          &gt;_ Sudo Explain
        </h1>
        <p className="text-text-secondary text-lg max-w-2xl mx-auto">
          Programming, how economies work, and the cosmos. <br />
          If none of this moves you, that's fine — not every scope needs your
          eye.
        </p>
      </section>

      {/* Latest posts section */}
      <section>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-semibold text-text-primary">
            Latest Posts
          </h2>
          <Link
            to={ROUTES.POSTS}
            className="text-sm text-accent hover:text-accent-hover border border-border px-4 py-2 rounded-full transition-colors"
          >
            View all posts →
          </Link>
        </div>

        {loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 3 }).map((_, index) => (
              <PostCardSkeleton key={index} />
            ))}
          </div>
        )}

        {error && (
          <div className="text-center text-red-400 py-12">
            <p>{error}</p>
          </div>
        )}

        {!loading && !error && latestPosts.length === 0 && (
          <p className="text-center text-text-secondary">No posts yet.</p>
        )}

        {!loading && !error && latestPosts.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {latestPosts.map((post, index) => (
              <PostCard key={post.slug} post={post} delay={index * 80} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default HomePage;
