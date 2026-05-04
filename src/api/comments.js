import axios from "axios";
import API_BASE_URL from "./config";

const commentsApi = axios.create({
  baseURL: API_BASE_URL,
});

// Interceptor to attach token on every request
commentsApi.interceptors.request.use((config) => {
  const token = localStorage.getItem("blog_access_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const fetchComments = async (postSlug) => {
  const response = await commentsApi.get(`/comments/${postSlug}`);
  return response.data.results;
};

export const createComment = async (postSlug, content, parentId = null) => {
  const payload = { content };
  if (parentId) payload.parent_id = parentId;
  const response = await commentsApi.post(`/comments/${postSlug}`, payload);
  return response.data;
};

export const toggleCommentLike = async (commentId) => {
  const response = await commentsApi.post(`/comments/${commentId}/like/`);
  return response.data; // { liked: true/false, likes_count: number }
};

export const updateComment = async (commentId, content) => {
  const response = await commentsApi.patch(
    `/comments-update-delete/${commentId}`,
    { content },
  );
  return response.data;
};

export const deleteComment = async (commentId) => {
  await commentsApi.delete(`/comments-update-delete/${commentId}`);
};
