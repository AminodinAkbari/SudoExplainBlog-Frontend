import api from "./interceptors";

export const fetchCategories = async () => {
  const response = await api.get("/categories/");
  return response.data; // array of Category objects
};
