import api from "./interceptors";

// Interceptor to attach token on every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("blog_access_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const fetchComments = async (postSlug) => {
  const response = await api.get(`/comments/${postSlug}`);
  return response.data.results;
};

export const createComment = async (postSlug, content, parentId = null) => {
  const payload = { content };
  if (parentId) payload.parent_id = parentId;
  const response = await api.post(`/comments/${postSlug}`, payload);
  return response.data;
};

export const toggleCommentLike = async (commentId) => {
  const response = await api.post(`/comments/${commentId}/like/`);
  return response.data; // { liked: true/false, likes_count: number }
};

export const updateComment = async (commentId, content) => {
  const response = await api.patch(`/comments-update-delete/${commentId}`, {
    content,
  });
  return response.data;
};

export const deleteComment = async (commentId) => {
  await api.delete(`/comments-update-delete/${commentId}`);
};
