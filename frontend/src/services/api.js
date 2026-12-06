import axios from "axios";
import { getToken } from "./tokenStorage";

const API_BASE_URL =
  "https://ai-product-support-assistant-w6ow.onrender.com/api";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use(
  async (config) => {
    const token = await getToken();

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => {
    console.log("Interceptor error:", error);
    return Promise.reject(error);
  },
);

export default api;
