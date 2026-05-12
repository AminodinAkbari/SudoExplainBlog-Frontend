import api from "./interceptors";
import API_BASE_URL from "../config";

const absoluteUrl = (url) => {
  if (!url) return null;
  if (url.startsWith("http")) return url;
  return `${API_BASE_URL}${url}`;
};

export const uploadPostImage = async (file, alt = "", caption = "") => {
  const formData = new FormData();
  formData.append("image", file);
  formData.append("alt", alt);
  formData.append("caption", caption);

  const response = await api.post("/post_images/", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return { ...response.data, image: absoluteUrl(response.data.image) };
};

export const fetchMyImages = async () => {
  const response = await api.get("/post_images/?mine=true");
  return response.data; // array of image objects
};

export const deleteImage = async (imageId) => {
  await api.delete(`/post_images/${imageId}/`);
};
