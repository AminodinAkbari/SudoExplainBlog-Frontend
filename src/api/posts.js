import api from "./interceptors";
import { getVisitorId } from "../utils/visitor";

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("blog_access_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

/**
 * Fetch posts list.
 * @param {string} pageUrl - Full URL for next/previous page, or null for first page.
 * @param {object} params  - Extra query parameters (e.g. { page_size: 3 })
 */
export const fetchPosts = async (pageUrl = null, params = {}) => {
  const url = pageUrl || "/posts-lists";
  const response = await api.get(url, {
    params: pageUrl ? undefined : params, // if we pass a full URL, no extra params
  });
  return response.data; // { count, next, previous, results }
};

/**
 * Fetch a single published post by its slug.
 * @param {string} slug
 * @returns {Promise<object>} post data
 */
export const fetchPostBySlug = async (slug) => {
  const response = await api.get(`/post/${slug}`);
  return response.data;
};

/** a single request for creating new view for the post */
export const logPostView = async (slug) => {
  return api.post(`/posts-lists/${slug}/view`, null, {
    headers: {
      "X-Visitor-Id": getVisitorId(),
    },
  });
};

/**
 * Search posts by query string and optional tags.
 * @param {object} params - { q: string, tags: string[] }
 * @returns {Promise<object>} { count, next, previous, results }
 */
export const searchPosts = async ({ q, tags = [] }) => {
  const params = {};
  if (q && q.trim()) params.q = q;
  if (tags.length > 0) params.tag = tags;

  const response = await api.get("/posts", { params });
  return response.data;
};

export const fetchAllPosts = async ({
  pageUrl = null,
  q = "",
  tags = [],
  category = "",
} = {}) => {
  // If there's a search query or tags, use /posts endpoint (search view)
  // Otherwise use /posts-lists (published list)
  const hasSearch = q.trim() || tags.length > 0;
  const basePath = hasSearch ? "/posts" : "/posts-lists";
  const url = pageUrl || basePath;

  const params = {};
  if (!pageUrl) {
    if (hasSearch && q) params.q = q;
    if (hasSearch && tags.length) params.tag = tags;
  }

  if (category) params.category = category;

  const response = await api.get(url, { params });
  return response.data;
};

// APIs for CRUD posts by authors
export const fetchMyPosts = async () => {
  // Use the /post endpoint (CRUDPostsViewset) – it returns all posts for staff.
  const response = await api.get("/post"); // api already has base URL
  return response.data; // paginated list
};

export const createPost = async (postData) => {
  const response = await api.post("/post", postData);
  return response.data;
};

export const updatePost = async (slug, postData) => {
  const response = await api.patch(`/post/${slug}`, postData);
  return response.data;
};

export const fetchPostForEdit = async (slug) => {
  // Get single post for editing – uses the same viewset with slug lookup
  const response = await api.get(`/post/${slug}`);
  return response.data;
};

export const softDeletePost = async (slug) => {
  return updatePost(slug, { status: "deleted" });
};
