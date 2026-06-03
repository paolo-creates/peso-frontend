/**
 * PESO San Rafael — Core Axios Instance
 * Handles JWT auth, automatic token refresh, and global error handling.
 */
import axios from "axios";

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8000/api/v1";

const api = axios.create({
  baseURL: BASE_URL,
  headers: { "Content-Type": "application/json" },
  timeout: 15000,
});

// ── Token helpers ─────────────────────────────────────────────────────────────
export const TokenStore = {
  getAccess:  ()    => localStorage.getItem("peso_access"),
  getRefresh: ()    => localStorage.getItem("peso_refresh"),
  setTokens:  (a,r) => {
    localStorage.setItem("peso_access",  a);
    localStorage.setItem("peso_refresh", r);
  },
  setAccess:  (a)   => localStorage.setItem("peso_access", a),
  clear:      ()    => {
    localStorage.removeItem("peso_access");
    localStorage.removeItem("peso_refresh");
    localStorage.removeItem("peso_user");
  },
};

// ── Request interceptor ── attach access token ─────────────────────────────────
api.interceptors.request.use(
  (config) => {
    const token = TokenStore.getAccess();
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (err) => Promise.reject(err)
);

// ── Response interceptor ── silent token refresh on 401 ───────────────────────
let isRefreshing = false;
let failedQueue  = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach(p => (error ? p.reject(error) : p.resolve(token)));
  failedQueue = [];
};

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    const is401    = error.response?.status === 401;
    const skipUrls = ["/auth/token/refresh", "/auth/login", "/auth/register"];
    const isSkip   = skipUrls.some(u => original.url?.includes(u));

    if (is401 && !original._retry && !isSkip) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => failedQueue.push({ resolve, reject }))
          .then(token => {
            original.headers.Authorization = `Bearer ${token}`;
            return api(original);
          });
      }

      original._retry = true;
      isRefreshing    = true;

      try {
        const refresh = TokenStore.getRefresh();
        if (!refresh) throw new Error("No refresh token");

        const { data } = await axios.post(`${BASE_URL}/auth/token/refresh/`, { refresh });
        TokenStore.setAccess(data.access);
        processQueue(null, data.access);
        original.headers.Authorization = `Bearer ${data.access}`;
        return api(original);
      } catch (refreshErr) {
        processQueue(refreshErr, null);
        TokenStore.clear();
        window.dispatchEvent(new Event("peso:logout"));
        return Promise.reject(refreshErr);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

export default api;
