import axios from "axios";
import { getToken } from "./tokenStorage";

const API_BASE_URL = "http://192.168.1.9:8080/api";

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
