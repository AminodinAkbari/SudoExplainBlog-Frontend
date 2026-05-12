import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { fetchMyPosts, createPost } from "../api/posts";
import { fetchTags } from "../api/tags";
import { fetchCategories } from "../api/categories";
import { ROUTES } from "../config";
import ImageUploader from "../components/ImageUploader";
import MyImagesModal from "../components/MyImagesModal";

const DashboardPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showImagesModal, setShowImagesModal] = useState(false);

  // Form fields
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [status, setStatus] = useState("draft");
  const [selectedTags, setSelectedTags] = useState([]);
  const [selectedCategories, setSelectedCategories] = useState([]);

  // Tag / category data from API
  const [allTags, setAllTags] = useState([]);
  const [allCategories, setAllCategories] = useState([]);

  // Tag input suggestion state
  const [tagInput, setTagInput] = useState("");
  const [tagSuggestions, setTagSuggestions] = useState([]);

  // Category state
  const [selectedCategory, setSelectedCategory] = useState("");

  // Redirect non-staff
  useEffect(() => {
    if (!user || !user.is_staff) {
      navigate(ROUTES.HOME);
    }
  }, [user, navigate]);

  const loadPosts = async () => {
    try {
      const data = await fetchMyPosts();
      setPosts(data.results || data);
    } catch (err) {
      console.error("Failed to load posts");
    } finally {
      setLoading(false);
    }
  };

  const loadTagsAndCategories = async () => {
    try {
      const [tags, categories] = await Promise.all([
        fetchTags(),
        fetchCategories(),
      ]);
      setAllTags(Array.isArray(tags) ? tags : tags.results || []);
      setAllCategories(
        Array.isArray(categories) ? categories : categories.results || [],
      );
    } catch (err) {
      console.error("Failed to load tags or categories");
    }
  };

  useEffect(() => {
    if (user?.is_staff) {
      loadPosts();
      loadTagsAndCategories();
    }
  }, [user]);

  // Tag input handlers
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

  // Category toggle (multi‑select)
  const toggleCategory = (category) => {
    if (selectedCategories.find((c) => c.slug === category.slug)) {
      setSelectedCategories(
        selectedCategories.filter((c) => c.slug !== category.slug),
      );
    } else {
      setSelectedCategories([...selectedCategories, category]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        title,
        content,
        status,
        tags_input: selectedTags.map((t) => t.name), // ← correct key
        category_input: selectedCategory || null,
      };
      await createPost(payload);
      setShowForm(false);
      resetForm();
      loadPosts();
    } catch (err) {
      alert("Failed to create post.");
    } finally {
      setSaving(false);
    }
  };

  const resetForm = () => {
    setTitle("");
    setContent("");
    setStatus("draft");
    setSelectedTags([]);
    setSelectedCategory("");
    setTagInput("");
  };

  if (!user?.is_staff) return null;

  return (
    <div className="max-w-4xl mx-auto py-8">
      <h1 className="text-3xl font-bold text-accent mb-6">&gt;_ dashboard</h1>

      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold text-text-primary">Your Posts</h2>
        <button
          onClick={() => setShowForm(!showForm)}
          className={
            !showForm
              ? "px-4 py-2 bg-accent/10 text-accent border border-accent/30 rounded-full hover:bg-accent/20 transition-colors"
              : "text-red-600"
          }
        >
          {showForm ? "Cancel" : "+ New Post"}
        </button>
        <button
          onClick={() => setShowImagesModal(true)}
          className="px-4 py-2 text-sm text-text-secondary border border-border rounded-full hover:border-accent transition-colors"
        >
          My Images
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-surface border border-border rounded-lg p-5 space-y-4 mb-8"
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
              rows={12}
              className="w-full bg-background border border-border rounded p-2 text-text-primary font-mono text-sm"
              placeholder="<p>Write your HTML here...</p>"
            />
            <ImageUploader
              onImageUploaded={(imageUrl) => {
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

          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2 bg-accent/10 text-accent border border-accent/30 rounded-full hover:bg-accent/20 disabled:opacity-50 transition-colors"
          >
            {saving ? "Saving..." : "Create Post"}
          </button>
        </form>
      )}

      {loading ? (
        <p className="text-text-secondary">Loading...</p>
      ) : posts.length === 0 ? (
        <p className="text-text-secondary">No posts yet.</p>
      ) : (
        <div className="space-y-4">
          {posts.map((post) => (
            <div
              key={post.slug}
              className="bg-surface border border-border rounded-lg p-4 flex justify-between items-center"
            >
              <div>
                <Link
                  to={`/dashboard/edit/${post.slug}`}
                  className="text-lg font-medium text-text-primary hover:text-accent"
                >
                  {post.title}
                </Link>
                <div className="flex gap-2 mt-1">
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full border ${
                      post.status === "published"
                        ? "bg-green-400/10 text-green-400 border-green-400/30"
                        : post.status === "deleted"
                          ? "bg-red-400/10 text-red-400 border-red-400/30"
                          : "bg-yellow-400/10 text-yellow-400 border-yellow-400/30"
                    }`}
                  >
                    {post.status}
                  </span>
                </div>
              </div>
              <Link
                to={`/dashboard/edit/${post.slug}`}
                className="text-xs text-text-secondary hover:text-accent"
              >
                Edit
              </Link>
            </div>
          ))}
        </div>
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

export default DashboardPage;
