import axios from "axios";
import API_BASE_URL from "./config";

const postsApi = axios.create({
  baseURL: API_BASE_URL,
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
