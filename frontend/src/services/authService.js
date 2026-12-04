import api from "./api.js";
import { saveToken } from "./tokenStorage";

export const registerUser = async (userData) => {
  const response = await api.post("/auth/register", userData);

  const { token } = response.data;

  if (!token) {
    throw new Error("Authentication token not received!");
  }

  await saveToken(token);

  return response.data;
};

export const loginUser = async (credentials) => {
  const response = await api.post("/auth/login", credentials);
  const { token } = response.data;

  if (!token) {
    throw new Error("Authentication token not received!");
  }

  await saveToken(token);

  return response.data;
};

export const checkAuthentication = async () => {
  const response = await api.get("/auth/check");
  const { user } = response.data;
  return user ?? null;
};

export const adminLoginUser = async (credentials) => {
  const response = await api.post("/auth/admin/login", credentials);

  const { token, user } = response.data;

  if (!token || user?.role !== "admin") {
    throw new Error("Invalid admin authentication response!");
  }

  await saveToken(token);

  return response.data;
};