import { Link } from "react-router-dom";
import { getExcerpt } from "../utils/excerpt";

const PostCard = ({ post, delay = 0 }) => {
  const {
    title,
    slug,
    published_data,
    content,
    tags = [],
    category = [],
    author_username,
    cover_image,
  } = post;

  const excerpt = getExcerpt(content, 130);
  const date = new Date(published_data).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

  return (
    <article
      className="bg-surface border border-border rounded-lg p-5 flex flex-col hover:border-accent transition-colors relative group animate-fade-in-up"
      style={{ animationDelay: `${delay}ms` }}
    >
      {/* Invisible overlay link – makes the entire card clickable */}
      <Link
        to={`/post/${slug}`}
        className="absolute inset-0 z-10"
        aria-label={title}
      />

      {/* Cover image or placeholder */}
      {cover_image ? (
        <div className="w-full aspect-video rounded-md overflow-hidden mb-4 bg-surface">
          <img
            src={cover_image}
            alt={title}
            className="w-full h-full object-cover"
          />
        </div>
      ) : (
        <div className="w-full aspect-video bg-background rounded-md mb-4 flex items-center justify-center text-text-secondary text-3xl">
          [ ]
        </div>
      )}

      {/* Category badge */}
      {post.category && (
        <span className="text-xs font-mono text-accent bg-background px-2 py-0.5 rounded-full w-fit">
          {post.category}
        </span>
      )}

      {/* Title – colour changes on card hover */}
      <h2 className="text-lg font-bold text-text-primary group-hover:text-accent transition-colors">
        {title}
      </h2>

      {/* Date + author */}
      <div className="flex items-center gap-2 text-xs text-text-secondary mt-1 mb-2">
        <span>{date}</span>
        <span>·</span>
        <span>@{author_username}</span>
        <span className="ml-5">{post.view_count} views</span>
      </div>

      {/* Excerpt */}
      <p className="text-sm text-text-primary flex-1 mb-3">{excerpt}</p>

      {/* Tags */}
      {tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mt-auto">
          {tags.slice(0, 3).map((tag) => (
            <span
              key={tag}
              className="text-xs px-2 py-0.5 bg-background text-text-secondary rounded"
            >
              #{tag}
            </span>
          ))}
          {tags.length > 3 && (
            <span className="text-xs px-2 py-0.5 text-text-secondary">
              +{tags.length - 3}
            </span>
          )}
        </div>
      )}
    </article>
  );
};

export default PostCard;
