import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { fetchPostForEdit, updatePost, softDeletePost } from "../api/posts";
import { fetchTags } from "../api/tags";
import api from "../api/interceptors";
import { fetchCategories } from "../api/categories";
import { ROUTES } from "../config";
import ImageUploader from "../components/ImageUploader";
import MyImagesModal from "../components/MyImagesModal";
import Toast from "../components/Toast";
import ConfirmModal from "../components/ConfirmModal";

const getErrorMessage = (err) => {
  if (err.response?.data) {
    const data = err.response.data;
    // If it's an object with field errors, join them
    if (typeof data === "object") {
      const firstKey = Object.keys(data)[0];
      if (firstKey) {
        return `${firstKey}: ${data[firstKey]}`;
      }
    }
    return JSON.stringify(data);
  }
  return err.response?.statusText || "Unknown error";
};

const EditPostPage = () => {
  const savingRef = useRef(false);
  const [toast, setToast] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  // Bilingual content
  const [contentFa, setContentFa] = useState("");
  const [titleFa, setTitleFa] = useState("");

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

  // Cover
  const [coverImage, setCoverImage] = useState(null); // File object or null
  const [coverPreview, setCoverPreview] = useState(null); // data URL for preview
  const [clearCover, setClearCover] = useState(false);

  const handleCoverChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setCoverImage(file);
      setClearCover(false);
      const reader = new FileReader();
      reader.onload = (ev) => setCoverPreview(ev.target.result);
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveCover = () => {
    setCoverImage(null);
    setCoverPreview(null);
    setClearCover(true);
  };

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
        setTitleFa(post.content_fa || "");
        setContent(post.content);
        setContentFa(post.content_fa || "");
        if (post.cover_image) {
          setCoverPreview(post.cover_image); // full URL from API
        } else {
          setCoverPreview(null);
        }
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
    if (savingRef.current) return;
    savingRef.current = true;
    setSaving(true);
    setError(null);

    const hasNewCover = coverImage || clearCover;
    let payload;
    let requestConfig = {};

    if (hasNewCover) {
      const formData = new FormData();
      formData.append("title", title);
      formData.append("title_fa", titleFa);
      formData.append("content", content);
      formData.append("content_fa", contentFa);
      formData.append("status", status);
      selectedTags.forEach((tag) => formData.append("tags_input", tag.name));
      if (selectedCategory) formData.append("category_input", selectedCategory);
      if (clearCover) formData.append("clear_cover", "true");
      if (coverImage) formData.append("cover_image", coverImage);
      payload = formData;
      requestConfig = { headers: { "Content-Type": "multipart/form-data" } };
    } else {
      payload = {
        title,
        title_fa: titleFa,
        content,
        content_fa: contentFa,
        status,
        tags_input: selectedTags.map((t) => t.name),
        category_input: selectedCategory || null,
      };
    }

    try {
      await api.patch(`/post/${slug}`, payload, requestConfig);
      setToast({ message: "Post updated successfully!", type: "success" });
      setTimeout(() => navigate(ROUTES.DASHBOARD), 1200);
    } catch (err) {
      const detail = getErrorMessage(err);
      setToast({ message: `Failed to update post: ${detail}`, type: "error" });
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  };

  // Handle delete
  const handleDelete = async () => {
    setShowDeleteModal(false);
    setDeleting(true);
    try {
      await softDeletePost(slug);
      navigate(ROUTES.DASHBOARD);
    } catch (error) {
      const errDetail =
        error.response?.data?.errDetail ||
        error.response?.statusText ||
        "Unknown error";
      setToast({
        message: `Failed to delete post : ${errDetail}`,
        type: "error",
      });
    } finally {
      setDeleting(false);
    }
  };

  const cancelDelete = () => {
    setShowDeleteModal(false);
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
            <label className="block text-sm text-text-secondary mb-1">
              Persian Title \ تیتر پارسی (If you have persian content for this
              post)
            </label>
            <input
              type="text"
              value={titleFa}
              onChange={(e) => setTitleFa(e.target.value)}
              className="w-full bg-background border border-border rounded p-2 text-text-primary"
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
            <div>
              <label className="block text-sm text-text-secondary mb-1">
                Content (Persian / فارسی)
              </label>
              <textarea
                value={contentFa}
                onChange={(e) => setContentFa(e.target.value)}
                rows={12}
                className="w-full bg-background border border-border rounded p-2 text-text-primary font-mono text-sm"
                placeholder="<p>متن فارسی خود را بنویسید...</p>"
              />
            </div>
            <ImageUploader
              onImageUploaded={(imageUrl) => {
                // Optionally insert into content at cursor (advanced), for now just copy
                navigator.clipboard.writeText(imageUrl).then(() => {
                  alert("Image URL copied to clipboard!");
                });
              }}
            />
            <div>
              <label className="block text-sm text-text-secondary mb-1">
                Cover Image
              </label>
              <div className="flex items-start gap-4">
                <div className="flex-1">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleCoverChange}
                    className="block w-full text-xs text-text-secondary file:mr-3 file:py-1 file:px-3 file:rounded-full file:border file:border-border file:bg-background file:text-text-primary file:text-xs hover:file:border-accent"
                  />
                </div>
                {coverPreview && !clearCover && (
                  <div className="relative w-32 h-20 rounded overflow-hidden border border-border">
                    <img
                      src={coverPreview || post?.cover_image}
                      alt="Cover"
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={handleRemoveCover}
                      className="absolute top-1 right-1 bg-red-400/80 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center"
                    >
                      ×
                    </button>
                  </div>
                )}
              </div>
              {clearCover && (
                <p className="text-xs text-text-secondary mt-1">
                  Cover will be removed on save.
                </p>
              )}
            </div>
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
              onClick={() => {
                setShowDeleteModal(true);
              }}
              disabled={deleting}
              className="px-4 py-2 text-sm text-red-400 border border-red-400/40 rounded-full hover:bg-red-400/10 disabled:opacity-50 transition-colors"
            >
              Delete Post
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
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
      <ConfirmModal
        isOpen={showDeleteModal}
        title="confirm delete"
        message="Are you sure you want to delete this post? It will be moved to the trash."
        onConfirm={handleDelete}
        onCancel={cancelDelete}
      />
    </div>
  );
};

export default EditPostPage;
