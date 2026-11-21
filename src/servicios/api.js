import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  timeout: 8000,
});

api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem("skyrimToken");
  if (token) config.headers.Authorization = `Bearer ${token}`;

  if (import.meta.env.DEV) {
    console.info("→", config.method?.toUpperCase(), `${config.baseURL}${config.url}`, config.params ?? "");
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      sessionStorage.removeItem("skyrimToken");
      sessionStorage.removeItem("skyrimSesion");
      window.dispatchEvent(new Event("skyrim-session-expired"));
    }
    return Promise.reject(error);
  }
);

export default api;
