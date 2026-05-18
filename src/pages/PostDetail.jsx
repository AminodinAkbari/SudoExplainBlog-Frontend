// src/pages/PostDetail.jsx
import { useState, useEffect, useRef } from "react";
import { useParams, Link } from "react-router-dom";
import { fetchPostBySlug, logPostView } from "../api/posts";
import { ROUTES } from "../config";
import CommentSection from "../components/CommentSection";

const PostDetail = () => {
  const { slug } = useParams();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const hasLoggedView = useRef(false);

  useEffect(() => {
    const loadPost = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await fetchPostBySlug(slug);
        setPost(data);
        // Log the view only once per slug (guards against StrictMode double call)
        if (!hasLoggedView.current) {
          hasLoggedView.current = true;
          logPostView(data.slug).catch(() => {});
        }
      } catch (err) {
        setError("Post not found or failed to load.");
      } finally {
        setLoading(false);
      }
    };

    loadPost();
  }, [slug]);

  // Reset the guard when the slug changes
  useEffect(() => {
    return () => {
      hasLoggedView.current = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto py-12 text-center text-text-secondary">
        <div className="animate-pulse text-accent text-lg">Loading post...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-3xl mx-auto py-12 text-center text-red-400">
        <p>{error}</p>
        <Link
          to={ROUTES.HOME}
          className="text-accent hover:underline mt-4 inline-block"
        >
          ← Go home
        </Link>
      </div>
    );
  }

  if (!post) return null;

  const {
    title,
    content,
    published,
    author_username,
    cover_image,
    tags,
    category,
  } = post;
  const formattedDate = new Date(published).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="max-w-8xl mx-auto py-8">
      {/* Back link */}
      <Link
        to={ROUTES.POSTS}
        className="inline-flex items-center text-sm text-text-secondary hover:text-accent mb-6 transition-colors"
      >
        ← All Posts
      </Link>

      {/* Tags, category, and view count */}
      <div className="flex flex-wrap gap-2 mb-4">
        {tags.map((tag) => (
          <Link
            key={tag.slug}
            to={`/posts?tag=${tag.slug}`}
            className="text-xs px-2 py-0.5 bg-background text-text-secondary rounded border border-border hover:border-accent hover:text-accent transition-colors"
          >
            #{tag.name}
          </Link>
        ))}
        {post.category && (
          <span className="text-xs px-2 py-0.5 bg-accent/10 text-accent rounded border border-accent/30">
            {post.category.name}
          </span>
        )}
        <span className="text-text-secondary text-sm">
          {post.view_count} views
        </span>
      </div>

      {/* Title */}
      <h1 className="text-3xl md:text-4xl font-bold text-text-primary mb-4">
        {title}
      </h1>

      {/* Cover image */}
      {cover_image && (
        <div className="w-full aspect-video rounded-lg overflow-hidden mb-8 bg-surface">
          <img
            src={cover_image}
            alt={title}
            className="w-full h-full object-cover"
          />
        </div>
      )}

      {/* Meta */}
      <div className="flex items-center gap-2 text-sm text-text-secondary mb-8 border-b border-border pb-6">
        <span className="text-accent">
          <Link to={`/author/${author_username}`} className="hover:underline">
            @{author_username}
          </Link>
        </span>
        <span>·</span>
        <time dateTime={published}>{formattedDate}</time>
      </div>

      {/* Content – rendered HTML */}
      <div
        className="prose prose-invert max-w-none prose-headings:text-text-primary prose-p:text-text-primary prose-a:text-accent prose-strong:text-text-primary prose-code:text-accent prose-code:bg-background prose-code:px-1 prose-code:rounded prose-code:text-sm"
        dangerouslySetInnerHTML={{ __html: content }}
      />
      <CommentSection postSlug={slug} />
    </div>
  );
};

export default PostDetail;
