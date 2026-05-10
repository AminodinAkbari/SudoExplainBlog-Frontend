const API_BASE_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8001";

export const ROUTES = {
  HOME: "/",
  POSTS: "/posts",
  POST_DETAIL: "/post/:slug",
  LOGIN: "/login",
  PROFILE: "/profile",
  DASHBOARD: "/dashboard",
};

export default API_BASE_URL;
