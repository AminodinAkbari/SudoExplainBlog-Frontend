import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { fetchPostForEdit, updatePost, softDeletePost } from "../api/posts";
import { fetchTags } from "../api/tags";
import { fetchCategories } from "../api/categories";
import { ROUTES } from "../config";
import ImageUploader from "../components/ImageUploader";
import MyImagesModal from "../components/MyImagesModal";

const EditPostPage = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  // Form fields
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [status, setStatus] = useState("draft");
  const [selectedTags, setSelectedTags] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("");

  // Tag input
  const [tagInput, setTagInput] = useState("");
  const [tagSuggestions, setTagSuggestions] = useState([]);

  // Data from API
  const [allTags, setAllTags] = useState([]);
  const [allCategories, setAllCategories] = useState([]);

  // Delete state
  const [deleting, setDeleting] = useState(false);

  // Images modal
  const [showImagesModal, setShowImagesModal] = useState(false);

  // Redirect non-staff
  useEffect(() => {
    if (!user || !user.is_staff) {
      navigate(ROUTES.HOME);
    }
  }, [user, navigate]);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [post, tags, categories] = await Promise.all([
          fetchPostForEdit(slug),
          fetchTags(),
          fetchCategories(),
        ]);
        // Populate form
        setTitle(post.title);
        setContent(post.content);
        setStatus(post.status);
        // Tags from post.tags (array of {name, slug})
        setSelectedTags(post.tags || []);
        // Category – post.category might be an object {slug, name} or just slug string
        if (post.category) {
          setSelectedCategory(post.category.slug || post.category);
        }
        setAllTags(Array.isArray(tags) ? tags : tags.results || []);
        setAllCategories(
          Array.isArray(categories) ? categories : categories.results || [],
        );
      } catch (err) {
        setError("Failed to load post.");
      } finally {
        setLoading(false);
      }
    };
    if (user?.is_staff) loadData();
  }, [slug, user]);

  // Tag input handlers (same as create form)
  const handleTagInputChange = (e) => {
    const val = e.target.value;
    setTagInput(val);
    if (val.trim()) {
      const lower = val.toLowerCase();
      const filtered = allTags.filter(
        (t) =>
          t.name.toLowerCase().includes(lower) &&
          !selectedTags.find((s) => s.slug === t.slug),
      );
      setTagSuggestions(filtered.slice(0, 5));
    } else {
      setTagSuggestions([]);
    }
  };

  const addTag = (tag) => {
    if (!selectedTags.find((s) => s.slug === tag.slug)) {
      setSelectedTags([...selectedTags, tag]);
    }
    setTagInput("");
    setTagSuggestions([]);
  };

  const removeTag = (tagSlug) => {
    setSelectedTags(selectedTags.filter((t) => t.slug !== tagSlug));
  };

  // Handle submit (update)
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const payload = {
        title,
        content,
        status,
        tags_input: selectedTags.map((t) => t.name),
        category_input: selectedCategory || null,
      };
      await updatePost(slug, payload);
      navigate(ROUTES.DASHBOARD);
    } catch (err) {
      setError("Failed to update post.");
    } finally {
      setSaving(false);
    }
  };

  // Handle delete
  const handleDelete = async () => {
    if (!window.confirm("Move this post to trash?")) return;
    setDeleting(true);
    try {
      await softDeletePost(slug, { status: "deleted" });
      navigate(ROUTES.DASHBOARD);
    } catch (err) {
      alert("Failed to delete post.");
    } finally {
      setDeleting(false);
    }
  };

  if (!user?.is_staff) return null;

  return (
    <div className="max-w-4xl mx-auto py-8">
      <div className="flex items-center justify-between mb-6">
        <Link
          to={ROUTES.DASHBOARD}
          className="text-sm text-text-secondary hover:text-accent"
        >
          ← Back to Dashboard
        </Link>
        <h1 className="text-3xl font-bold text-accent">&gt;_ Edit Post</h1>
        <button
          onClick={() => setShowImagesModal(true)}
          className="px-4 py-2 text-sm text-text-secondary border border-border rounded-full hover:border-accent transition-colors"
        >
          My Images
        </button>
      </div>

      {loading ? (
        <p className="text-text-secondary animate-pulse">Loading post...</p>
      ) : error ? (
        <div className="text-red-400">{error}</div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="bg-surface border border-border rounded-lg p-5 space-y-4"
        >
          <div>
            <label className="block text-sm text-text-secondary mb-1">
              Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-background border border-border rounded p-2 text-text-primary"
              required
            />
          </div>
          <div>
            <label className="block text-sm text-text-secondary mb-1">
              Content (HTML)
            </label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={16}
              className="w-full bg-background border border-border rounded p-2 text-text-primary font-mono text-sm"
              placeholder="<p>Write your HTML here...</p>"
            />
            <ImageUploader
              onImageUploaded={(imageUrl) => {
                // Optionally insert into content at cursor (advanced), for now just copy
                navigator.clipboard.writeText(imageUrl).then(() => {
                  alert("Image URL copied to clipboard!");
                });
              }}
            />
          </div>

          {/* Tags selector */}
          <div>
            <label className="block text-sm text-text-secondary mb-1">
              Tags
            </label>
            <div className="flex flex-wrap gap-2 mb-2">
              {selectedTags.map((tag) => (
                <span
                  key={tag.slug}
                  className="inline-flex items-center gap-1 text-xs bg-accent/10 text-accent px-2 py-0.5 rounded-full border border-accent/30"
                >
                  {tag.name}
                  <button
                    type="button"
                    onClick={() => removeTag(tag.slug)}
                    className="text-accent hover:text-accent-hover"
                  >
                    &times;
                  </button>
                </span>
              ))}
            </div>
            <div className="relative">
              <input
                type="text"
                value={tagInput}
                onChange={handleTagInputChange}
                placeholder="Search tags..."
                className="w-full bg-background border border-border rounded p-2 text-text-primary"
              />
              {tagSuggestions.length > 0 && (
                <div className="absolute z-10 mt-1 w-full bg-surface border border-border rounded shadow-lg">
                  {tagSuggestions.map((tag) => (
                    <button
                      key={tag.slug}
                      type="button"
                      onClick={() => addTag(tag)}
                      className="block w-full text-left px-3 py-2 text-sm text-text-primary hover:bg-background"
                    >
                      {tag.name}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Category selector – single */}
          <div>
            <label className="block text-sm text-text-secondary mb-1">
              Category
            </label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full bg-background border border-border rounded p-2 text-text-primary"
            >
              <option value="">-- select category --</option>
              {allCategories.map((cat) => (
                <option key={cat.slug} value={cat.slug}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          {/* Status */}
          <div className="flex items-center gap-4">
            <label className="flex items-center gap-2 text-sm text-text-primary">
              <input
                type="radio"
                name="status"
                value="draft"
                checked={status === "draft"}
                onChange={(e) => setStatus(e.target.value)}
              />{" "}
              Draft
            </label>
            <label className="flex items-center gap-2 text-sm text-text-primary">
              <input
                type="radio"
                name="status"
                value="published"
                checked={status === "published"}
                onChange={(e) => setStatus(e.target.value)}
              />{" "}
              Publish
            </label>
          </div>

          {/* Buttons */}
          <div className="flex items-center justify-between pt-4 border-t border-border">
            <button
              type="button"
              onClick={handleDelete}
              disabled={deleting}
              className="px-4 py-2 text-sm text-red-400 border border-red-400/40 rounded-full hover:bg-red-400/10 disabled:opacity-50 transition-colors"
            >
              {deleting ? "Deleting..." : "Delete Post"}
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2 bg-accent/10 text-accent border border-accent/30 rounded-full hover:bg-accent/20 disabled:opacity-50 transition-colors"
            >
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>

          {error && <p className="text-red-400 text-sm">{error}</p>}
        </form>
      )}
      <MyImagesModal
        isOpen={showImagesModal}
        onClose={() => setShowImagesModal(false)}
        onImageSelect={(url) => {
          // Optionally insert at cursor – or just rely on clipboard
          // TODO: WHAT IS THIS ?
        }}
      />
    </div>
  );
};

export default EditPostPage;
