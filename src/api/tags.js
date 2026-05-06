import api from "./interceptors";

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("blog_access_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const fetchTags = async () => {
  const response = await api.get("/tags/");
  // Expected response: array of { name, slug } or maybe paginated; adapt as needed
  return response.data;
};
