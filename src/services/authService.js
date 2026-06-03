/**
 * authService.js
 * All authentication-related API calls.
 * Django REST Framework + Simple JWT expected endpoints.
 */
import api, { TokenStore } from "./api";

const authService = {
  /**
   * POST /auth/login/
   * Expected response: { access, refresh, user: { id, email, role, first_name, last_name, ... } }
   */
  login: async (email, password) => {
    const { data } = await api.post("/auth/login/", { email, password });
    TokenStore.setTokens(data.access, data.refresh);
    localStorage.setItem("peso_user", JSON.stringify(data.user));
    return data.user;
  },

  /**
   * POST /auth/register/
   * Expected response: { message, user: { id, email, role } }
   */
  register: async (payload) => {
    const { data } = await api.post("/auth/register/", payload);
    return data;
  },

  /**
   * POST /auth/logout/
   * Sends refresh token to blacklist (Simple JWT blacklist app).
   */
  logout: async () => {
    try {
      const refresh = TokenStore.getRefresh();
      if (refresh) await api.post("/auth/logout/", { refresh });
    } finally {
      TokenStore.clear();
    }
  },

  /**
   * GET /auth/me/
   * Returns the authenticated user's profile data.
   */
  me: async () => {
    const { data } = await api.get("/auth/me/");
    localStorage.setItem("peso_user", JSON.stringify(data));
    return data;
  },

  /**
   * POST /auth/token/refresh/
   * Called automatically by the Axios interceptor.
   */
  refreshToken: async (refresh) => {
    const { data } = await api.post("/auth/token/refresh/", { refresh });
    return data;
  },

  /**
   * POST /auth/change-password/
   */
  changePassword: async (payload) => {
    const { data } = await api.post("/auth/change-password/", payload);
    return data;
  },

  /**
   * POST /auth/password-reset/
   */
  requestPasswordReset: async (email) => {
    const { data } = await api.post("/auth/password-reset/", { email });
    return data;
  },

  /** Read cached user from localStorage (no network) */
  getCachedUser: () => {
    try { return JSON.parse(localStorage.getItem("peso_user")); }
    catch { return null; }
  },

  isAuthenticated: () => !!TokenStore.getAccess(),
};

export default authService;
