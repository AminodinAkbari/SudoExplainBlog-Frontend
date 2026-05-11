import api from "./interceptors"; // shared Axios instance

export const fetchCurrentUser = async () => {
  const response = await api.get("/me/");
  return response.data; // user object with avatar_url
};

export const uploadAvatar = async (formData) => {
  const response = await api.patch("/me/avatar/", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data; // { avatar_url: '...' }
};

export const updateProfile = async (data) => {
  const response = await api.patch("/me/", data);
  return response.data;
};

export const fetchPublicUser = async (username) => {
  const response = await api.get(`/users/${username}/`);
  return response.data;
};
