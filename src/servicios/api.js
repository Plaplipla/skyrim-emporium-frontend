import axios from "axios";

let accessToken = null;
let refreshEnCurso = null;

export function establecerAccessToken(token) {
  accessToken = token;
}

export function renovarAccessToken() {
  if (!refreshEnCurso) {
    refreshEnCurso = axios.post(
      `${import.meta.env.VITE_API_URL}/auth/refresh`,
      {},
      { withCredentials: true, timeout: 8000 }
    ).then((respuesta) => {
      establecerAccessToken(respuesta.data.accessToken);
      return respuesta.data.accessToken;
    }).catch((error) => {
      establecerAccessToken(null);
      window.dispatchEvent(new Event("skyrim-session-expired"));
      throw error;
    }).finally(() => {
      refreshEnCurso = null;
    });
  }
  return refreshEnCurso;
}

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  timeout: 8000,
  withCredentials: true,
});

api.interceptors.request.use((config) => {
  if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`;

  if (import.meta.env.DEV) {
    console.info("→", config.method?.toUpperCase(), `${config.baseURL}${config.url}`, config.params ?? "");
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const config = error.config;
    if (error.response?.status === 401 && config && !config._retry) {
      const url = config.url ?? "";
      const esRefresh = /\/auth\/refresh$/.test(url);
      const esLogin = /\/auth\/login$/.test(url);
      if (!esRefresh && !esLogin) {
        config._retry = true;
        try {
          const token = await renovarAccessToken();
          config.headers.Authorization = `Bearer ${token}`;
          return api(config);
        } catch {
          establecerAccessToken(null);
        }
      } else if (esRefresh) {
        establecerAccessToken(null);
        window.dispatchEvent(new Event("skyrim-session-expired"));
      }
    }
    return Promise.reject(error);
  }
);

export default api;
