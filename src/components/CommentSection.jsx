import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  fetchComments,
  createComment,
  updateComment,
  deleteComment,
  toggleCommentLike,
} from "../api/comments";
import ConfirmModal from "./ConfirmModal";

const MAX_COMMENTS = 2;

const handleLike = async (commentId) => {
  if (likingIds.has(commentId)) return; // block spam
  setLikingIds((prev) => new Set(prev).add(commentId));

  // optimistic update same as above...
  try {
    await toggleCommentLike(commentId);
  } catch {
    loadComments();
  } finally {
    setLikingIds((prev) => {
      const updated = new Set(prev);
      updated.delete(commentId);
      return updated;
    });
  }
};

const CommentSection = ({ postSlug }) => {
  const { user } = useAuth();
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Top‑level comment form
  const [newComment, setNewComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [commentError, setCommentError] = useState("");
  const [limitReached, setLimitReached] = useState(false);
  const [submittedMessage, setSubmittedMessage] = useState("");

  // Reply state for any comment: { [commentId]: { showForm, content, submitting, error } }
  const [replyState, setReplyState] = useState({});

  // Editing state
  const [editingId, setEditingId] = useState(null);
  const [editContent, setEditContent] = useState("");
  const [editSubmitting, setEditSubmitting] = useState(false);
  const [editError, setEditError] = useState("");

  // Comment likes
  const [likingIds, setLikingIds] = useState(new Set());
  const [justLikedIds, setJustLikedIds] = useState(new Set());

  // Delete confirmation
  const [deleteTarget, setDeleteTarget] = useState(null);

  const loadComments = async () => {
    setLoading(true);
    setError("");
    try {
      const results = await fetchComments(postSlug);
      setComments(results);
      // Calculate total user comments (all depths)
      if (user) {
        let totalUserComments = 0;
        const countUserComments = (list) => {
          list.forEach((c) => {
            if (c.author_username === user.username) totalUserComments++;
            if (c.replies) countUserComments(c.replies);
          });
        };
        countUserComments(results);
        setLimitReached(totalUserComments >= MAX_COMMENTS);
      }
    } catch (err) {
      setError("Failed to load comments.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadComments();
  }, [postSlug]);

  // ---- Top‑level comment submit ----
  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    setSubmitting(true);
    setCommentError("");
    try {
      await createComment(postSlug, newComment);
      setNewComment("");
      setSubmittedMessage(
        "Your comment has been submitted and will appear after approval.",
      );
      loadComments();
      setTimeout(() => setSubmittedMessage(""), 6000);
    } catch (err) {
      const msg =
        err.response?.status === 403
          ? "You have reached the maximum number of comments (2) for this post."
          : err.response?.data?.detail || "Failed to add comment.";
      setCommentError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  // ---- Reply handlers ----
  const toggleReplyForm = (parentId) => {
    setReplyState((prev) => ({
      ...prev,
      [parentId]: {
        showForm: !prev[parentId]?.showForm,
        content: "",
        submitting: false,
        error: "",
      },
    }));
  };

  const handleReplyChange = (parentId, content) => {
    setReplyState((prev) => ({
      ...prev,
      [parentId]: { ...prev[parentId], content },
    }));
  };

  const handleReplySubmit = async (parentId, e) => {
    e.preventDefault();
    const state = replyState[parentId];
    if (!state?.content?.trim()) return;
    setReplyState((prev) => ({
      ...prev,
      [parentId]: { ...prev[parentId], submitting: true, error: "" },
    }));
    try {
      await createComment(postSlug, state.content, parentId);
      setReplyState((prev) => ({
        ...prev,
        [parentId]: { showForm: false, content: "", submitting: false },
      }));
      setSubmittedMessage("Reply submitted and will appear after approval.");
      setTimeout(() => setSubmittedMessage(""), 6000);
      loadComments();
    } catch (err) {
      const msg =
        err.response?.status === 403
          ? "You have reached the maximum number of comments (2) for this post."
          : "Failed to add reply.";
      setReplyState((prev) => ({
        ...prev,
        [parentId]: { ...prev[parentId], submitting: false, error: msg },
      }));
    }
  };

  // ---- Edit / Delete ----
  const handleEditStart = (comment) => {
    setEditingId(comment.id);
    setEditContent(comment.content);
    setEditError("");
  };

  const handleEditCancel = () => {
    setEditingId(null);
    setEditContent("");
    setEditError("");
  };

  const handleEditSave = async (commentId) => {
    if (!editContent.trim()) return;
    setEditSubmitting(true);
    setEditError("");
    try {
      await updateComment(commentId, editContent);
      handleEditCancel();
      loadComments(); // refresh entire tree
    } catch (err) {
      const msg =
        err.response?.status === 403
          ? "Editing time limit exceeded."
          : err.response?.data?.detail || "Failed to update comment.";
      setEditError(msg);
    } finally {
      setEditSubmitting(false);
    }
  };

  const confirmDelete = async () => {
    if (deleteTarget === null) return;
    try {
      await deleteComment(deleteTarget);
      setDeleteTarget(null);
      loadComments(); // refresh
    } catch (err) {
      // optionally show error
      setDeleteTarget(null);
    }
  };

  const cancelDelete = () => setDeleteTarget(null);

  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return "Invalid date";
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // ---- Recursive render function ----
  const renderComment = (comment) => {
    const isEditing = editingId === comment.id;
    const isAuthor = user && user.username === comment.author_username;

    return (
      <li key={comment.id}>
        <div className="bg-surface border border-border rounded-lg p-4">
          {isEditing ? (
            <div>
              <textarea
                value={editContent}
                onChange={(e) => setEditContent(e.target.value)}
                className="w-full bg-background border border-border rounded p-2 text-text-primary text-sm mb-2 resize-none"
                rows={3}
                autoFocus
              />
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleEditSave(comment.id)}
                  disabled={editSubmitting}
                  className="text-xs px-3 py-1 bg-accent/10 text-accent border border-accent/30 rounded hover:bg-accent/20 disabled:opacity-50"
                >
                  {editSubmitting ? "Saving..." : "Save"}
                </button>
                <button
                  onClick={handleEditCancel}
                  className="text-xs px-3 py-1 text-text-secondary hover:text-text-primary"
                >
                  Cancel
                </button>
                {editError && (
                  <span className="text-xs text-red-400">{editError}</span>
                )}
              </div>
            </div>
          ) : (
            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2 text-sm">
                  <div className="flex items-center gap-2">
                    {comment.author_avatar ? (
                      <img
                        src={comment.author_avatar}
                        alt=""
                        className="w-10 h-10 rounded-full object-cover border border-accent/40 shadow-[0_0_4px_rgba(16,185,129,0.3)]"
                      />
                    ) : (
                      <div className="w-6 h-6 rounded-full bg-background border border-accent/30 flex items-center justify-center text-xs text-text-secondary shadow-[0_0_4px_rgba(16,185,129,0.2)]">
                        @
                      </div>
                    )}
                    <Link
                      to={`/author/${comment.author_username}`}
                      className="text-accent font-mono hover:underline"
                    >
                      @{comment.author_username}
                    </Link>
                  </div>
                  <span className="text-text-secondary">
                    {formatDate(comment.created_at)}
                  </span>
                  {comment.edited && (
                    <span className="text-text-secondary text-xs">
                      (edited)
                    </span>
                  )}
                </div>
                {isAuthor && (
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleEditStart(comment)}
                      className="text-xs text-text-secondary hover:text-accent"
                    >
                      edit
                    </button>
                    <button
                      onClick={() => setDeleteTarget(comment.id)}
                      className="text-xs text-text-secondary hover:text-red-400"
                    >
                      delete
                    </button>
                  </div>
                )}
              </div>
              <p className="text-text-primary text-sm whitespace-pre-wrap">
                {comment.content}
              </p>

              {/* Reply button – shown for all comments */}
              {user && (
                <button
                  onClick={() => toggleReplyForm(comment.id)}
                  className="text-xs text-text-secondary hover:text-accent mt-2"
                >
                  reply
                </button>
              )}

              {/* Like button */}
              <button
                onClick={async () => {
                  if (likingIds.has(comment.id)) return;
                  setLikingIds((prev) => new Set(prev).add(comment.id));

                  const newLiked = !comment.is_liked;
                  const newCount = comment.likes_count + (newLiked ? 1 : -1);

                  setComments((prev) => {
                    const updateRecursive = (list) =>
                      list.map((c) => {
                        if (c.id === comment.id) {
                          return {
                            ...c,
                            is_liked: newLiked,
                            likes_count: newCount,
                          };
                        }
                        if (c.replies) {
                          return { ...c, replies: updateRecursive(c.replies) };
                        }
                        return c;
                      });
                    return updateRecursive(prev);
                  });

                  if (newLiked) {
                    setJustLikedIds((prev) => new Set(prev).add(comment.id));
                    setTimeout(() => {
                      setJustLikedIds((prev) => {
                        const updated = new Set(prev);
                        updated.delete(comment.id);
                        return updated;
                      });
                    }, 500);
                  }

                  try {
                    await toggleCommentLike(comment.id);
                  } catch (err) {
                    loadComments();
                  } finally {
                    setLikingIds((prev) => {
                      const updated = new Set(prev);
                      updated.delete(comment.id);
                      return updated;
                    });
                  }
                }}
                disabled={!user}
                className={`text-xs flex items-center gap-1 transition-colors duration-200 ${
                  comment.is_liked
                    ? "text-accent"
                    : "text-text-secondary hover:text-accent"
                }`}
              >
                <span
                  className={`font-mono ${
                    justLikedIds.has(comment.id) ? "animate-like-pop" : ""
                  }`}
                >
                  {comment.is_liked ? "💚" : "🤍"}
                </span>
                <span>{comment.likes_count || 0}</span>
              </button>
            </div>
          )}
        </div>

        {/* Reply form – shown for any comment when toggled */}
        {replyState[comment.id]?.showForm && (
          <form
            onSubmit={(e) => handleReplySubmit(comment.id, e)}
            className="ml-8 mt-2"
          >
            <textarea
              value={replyState[comment.id]?.content || ""}
              onChange={(e) => handleReplyChange(comment.id, e.target.value)}
              rows={2}
              className="w-full bg-background border border-border rounded p-2 text-sm"
              placeholder="Write a reply..."
            />
            <div className="flex items-center gap-2 mt-1">
              <button
                type="submit"
                disabled={replyState[comment.id]?.submitting}
                className="text-xs px-3 py-1 bg-accent/10 text-accent rounded-full"
              >
                {replyState[comment.id]?.submitting ? "Sending..." : "Reply"}
              </button>
              {replyState[comment.id]?.error && (
                <span className="text-xs text-red-400">
                  {replyState[comment.id].error}
                </span>
              )}
            </div>
          </form>
        )}

        {/* Nested replies – recursive */}
        {comment.replies?.length > 0 && (
          <ul className="ml-8 mt-2 space-y-3">
            {comment.replies.map((reply) => renderComment(reply))}
          </ul>
        )}
      </li>
    );
  };

  return (
    <div className="mt-12 border-t border-border pt-8">
      <h2 className="text-2xl font-bold text-accent mb-6">
        &gt;_ comments ({comments.length})
      </h2>

      {loading && (
        <p className="text-text-secondary animate-pulse">Loading comments...</p>
      )}
      {error && <p className="text-red-400">{error}</p>}

      {!loading && !error && (
        <>
          {comments.length === 0 ? (
            <p className="text-text-secondary text-sm">
              No comments yet. Be the first.
            </p>
          ) : (
            <ul className="space-y-6">
              {comments.map((comment) => renderComment(comment))}
            </ul>
          )}

          {/* Top‑level comment form */}
          {user ? (
            limitReached ? (
              <div className="mt-8 bg-background border border-border rounded-lg p-4 text-sm text-text-secondary">
                You have reached the maximum number of comments (2) for this
                post.
              </div>
            ) : (
              <form onSubmit={handleAddComment} className="mt-8">
                <label className="block text-sm text-text-primary mb-2">
                  &gt;_ add your comment
                </label>
                <textarea
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  className="w-full bg-background border border-border rounded-lg p-3 text-text-primary text-sm resize-none placeholder-text-secondary"
                  rows={3}
                  placeholder="Write your comment..."
                  required
                />
                <div className="flex items-center justify-between mt-2">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="text-sm px-4 py-2 bg-accent/10 text-accent border border-accent/30 rounded-full hover:bg-accent/20 disabled:opacity-50 transition-colors"
                  >
                    {submitting ? "Submitting..." : "Submit"}
                  </button>
                  {commentError && (
                    <span className="text-xs text-red-400">{commentError}</span>
                  )}
                </div>
              </form>
            )
          ) : (
            <div className="mt-8 text-sm text-text-secondary">
              <Link
                to={`/login?redirect=${encodeURIComponent(window.location.pathname + window.location.search)}`}
                className="text-accent hover:underline"
              >
                Log in
              </Link>{" "}
              to leave a comment.
            </div>
          )}

          {submittedMessage && (
            <div className="mt-4 bg-accent/10 border border-accent/30 rounded-lg p-3 text-sm text-accent">
              {submittedMessage}
            </div>
          )}

          <ConfirmModal
            isOpen={deleteTarget !== null}
            title="confirm delete"
            message="Are you sure you want to delete this comment? This action cannot be undone."
            onConfirm={confirmDelete}
            onCancel={cancelDelete}
          />
        </>
      )}
    </div>
  );
};

export default CommentSection;
