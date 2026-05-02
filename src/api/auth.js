import axios from "axios";
import API_BASE_URL from "../config";

const authApi = axios.create({ baseURL: API_BASE_URL });

export const loginRequest = async (username, password) => {
  const response = await authApi.post("/token/", { username, password });
  return response.data; // { access, refresh }
};

export const registerRequest = async (username, email, password, password2) => {
  const response = await authApi.post("/register/", {
    username,
    email,
    password,
    password2,
  });
  return response.data;
};
