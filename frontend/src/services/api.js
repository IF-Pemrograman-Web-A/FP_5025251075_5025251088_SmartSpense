import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://127.0.0.1:8000/api/v1",
  headers: { Accept: "application/json" },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const clearCache = () =>
  Object.keys(localStorage)
    .filter((k) => k.startsWith("cache:"))
    .forEach((k) => localStorage.removeItem(k));

// GET terakhir disimpan agar halaman tetap berisi saat offline
const cacheKey = (c) => `cache:${c.url}:${JSON.stringify(c.params || {})}`;

api.interceptors.response.use(
  (response) => {
    if (response.config.method === "get") {
      try {
        localStorage.setItem(
          cacheKey(response.config),
          JSON.stringify(response.data),
        );
      } catch {
        /* penyimpanan penuh */
      }
    }
    return response;
  },
  (error) => {
    const { config, response } = error;
    if (!response && config?.method === "get") {
      const saved = localStorage.getItem(cacheKey(config));
      if (saved)
        return Promise.resolve({
          data: JSON.parse(saved),
          status: 200,
          config,
          headers: {},
        });
    }
    if (response?.status === 401 && window.location.pathname !== "/login") {
      localStorage.removeItem("token");
      clearCache();
      window.location.href = "/login";
    }
    return Promise.reject(error);
  },
);

export default api;
