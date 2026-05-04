import axios from "axios";
import API_BASE_URL from "./config";

const postsApi = axios.create({
  baseURL: API_BASE_URL,
  paramsSerializer: (params) => {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (Array.isArray(value)) {
        value.forEach((v) => searchParams.append(key, v));
      } else if (value !== undefined && value !== null) {
        searchParams.append(key, value);
      }
    });
    return searchParams.toString();
  },
});

postsApi.interceptors.request.use((config) => {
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
  const response = await postsApi.get(url, {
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
  const response = await postsApi.get(`/post/${slug}`);
  return response.data;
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

  const response = await postsApi.get("/posts", { params });
  return response.data;
};

export const fetchAllPosts = async ({
  pageUrl = null,
  q = "",
  tags = [],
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

  const response = await postsApi.get(url, { params });
  return response.data;
};
