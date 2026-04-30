import axios from "axios";
import API_BASE_URL from "./config";

const tagsApi = axios.create({
  baseURL: API_BASE_URL,
});

export const fetchTags = async () => {
  const response = await tagsApi.get("/tags/");
  // Expected response: array of { name, slug } or maybe paginated; adapt as needed
  return response.data;
};
