import axios from "axios";
import API_BASE_URL from "./config";

const tagsApi = axios.create({
  baseURL: API_BASE_URL,
});

tagsApi.interceptors.request.use((config) => {
  const token = localStorage.getItem("blog_access_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const fetchTags = async () => {
  const response = await tagsApi.get("/tags/");
  // Expected response: array of { name, slug } or maybe paginated; adapt as needed
  return response.data;
};
