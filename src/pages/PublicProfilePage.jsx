import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { fetchPublicUser } from "../api/user";
import { fetchPosts } from "../api/posts";
import PostCard from "../components/PostCard";
import API_BASE_URL from "../config";

const absoluteUrl = (url) => {
  if (!url) return null;
  if (url.startsWith("http")) return url;
  return `${API_BASE_URL}${url}`;
};

const PublicProfilePage = () => {
  const { username } = useParams();
  const navigate = useNavigate();
  const [author, setAuthor] = useState(null);
  const [posts, setPosts] = useState([]);
  const [totalPosts, setTotalPosts] = useState(0);
  const [pagination, setPagination] = useState({ next: null, previous: null });
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadPosts = async (pageUrl = null) => {
    try {
      const data = await fetchPosts(pageUrl, {
        author: username,
        page_size: 6,
      });
      setPosts(data.results);
      setTotalPosts(data.count);
      setPagination({ next: data.next, previous: data.previous });

      const getPageNumber = (url) => {
        if (!url) return null;
        const match = url.match(/[?&]page=(\d+)/);
        return match ? parseInt(match[1], 10) : 1;
      };
      const nextPage = getPageNumber(data.next);
      const prevPage = getPageNumber(data.previous);
      if (nextPage) setCurrentPage(nextPage - 1);
      else if (prevPage) setCurrentPage(prevPage + 1);
      else setCurrentPage(1);
    } catch (err) {
      setError("Failed to load posts.");
    }
  };

  useEffect(() => {
    const loadAuthor = async () => {
      setLoading(true);
      try {
        const userData = await fetchPublicUser(username);
        setAuthor(userData);
        await loadPosts();
        setError(null);
      } catch (err) {
        setError("Author not found.");
      } finally {
        setLoading(false);
      }
    };
    loadAuthor();
  }, [username]);

  if (loading)
    return (
      <div className="text-center text-text-secondary py-20">Loading...</div>
    );
  if (error)
    return <div className="text-center text-red-400 py-20">{error}</div>;
  if (!author) return null;

  return (
    <div className="max-w-4xl mx-auto py-12">
      <button
        onClick={() => navigate(-1)}
        className="text-sm text-text-secondary hover:text-accent mb-6 inline-block cursor-pointer"
      >
        ← Back
      </button>

      {/* Profile header: avatar + info + stats */}
      <div className="flex flex-col sm:flex-row items-start gap-6 mb-10">
        <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full border-2 border-accent/40 bg-surface flex items-center justify-center overflow-hidden flex-shrink-0">
          {author.avatar ? (
            <img
              src={absoluteUrl(author.avatar)}
              alt=""
              className="w-full h-full object-cover"
            />
          ) : (
            <span className="text-3xl text-text-secondary font-mono">@</span>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <h1 className="text-2xl font-bold text-text-primary font-mono">
            @{author.username}
          </h1>
          {author.bio && (
            <p className="text-text-secondary text-sm mt-1">{author.bio}</p>
          )}
        </div>

        {/* Three stat boxes */}
        <div className="flex gap-3 flex-shrink-0">
          {totalPosts != 0 ? (
            <div className="bg-surface border border-border rounded-lg px-4 py-2 text-center min-w-[80px]">
              <div className="text-xl font-bold text-accent">{totalPosts}</div>
              <div className="text-xs text-text-secondary">posts</div>
            </div>
          ) : (
            ""
          )}
          <div className="bg-surface border border-border rounded-lg px-4 py-2 text-center min-w-[80px]">
            <div className="text-xl font-bold text-accent">
              {author.comments_count}
            </div>
            <div className="text-xs text-text-secondary">Approved comments</div>
          </div>
          <div className="bg-surface border border-border rounded-lg px-4 py-2 text-center min-w-[80px]">
            <div className="text-xl font-bold text-accent">
              {new Date(author.date_joined).toLocaleDateString("en-US", {
                year: "numeric",
                month: "short",
              })}
            </div>
            <div className="text-xs text-text-secondary">joined</div>
          </div>
        </div>
      </div>

      {/* Posts list with pagination */}
      <h2 className="text-xl font-semibold text-accent mb-4">
        {posts.length != 0 ? `Posts by ${author.username}` : ""}
      </h2>

      {posts.length === 0 ? (
        author.is_staff ? (
          <p className="text-text-secondary">No published posts yet.</p>
        ) : (
          ""
        )
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {posts.map((post, index) => (
              <PostCard key={post.slug} post={post} delay={index * 80} />
            ))}
          </div>

          {totalPosts > 6 && (
            <div className="flex items-center justify-center gap-4 mt-8">
              <button
                onClick={() => loadPosts(pagination.previous)}
                disabled={!pagination.previous}
                className="px-4 py-2 border border-border rounded text-sm text-text-primary hover:border-accent disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                ← Previous
              </button>
              <span className="text-sm text-text-secondary">
                Page {currentPage} of {Math.ceil(totalPosts / 6)}
              </span>
              <button
                onClick={() => loadPosts(pagination.next)}
                disabled={!pagination.next}
                className="px-4 py-2 border border-border rounded text-sm text-text-primary hover:border-accent disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                Next →
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default PublicProfilePage;
