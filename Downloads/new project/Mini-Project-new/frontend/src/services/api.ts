import axios, { type InternalAxiosRequestConfig } from "axios";

import { useAuthStore } from "../store/useAuthStore";

const api = axios.create({
  baseURL: "/api/v1"
});

api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = useAuthStore.getState().token;
  if (token) {
    config.headers = config.headers ?? {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
