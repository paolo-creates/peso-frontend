/**
 * AuthContext — Real JWT authentication wired to Django backend.
 * No mock users. No demo accounts.
 */
import { createContext, useContext, useState, useEffect, useCallback } from "react";
import authService from "../services/authService";
import { TokenStore } from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user,    setUser]    = useState(() => authService.getCachedUser());
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState(null);
  // Tracks whether the initial "am I still logged in?" check is done
  const [hydrated, setHydrated] = useState(false);

  // ── On mount: verify token is still valid ─────────────────────────────────
  useEffect(() => {
    const verify = async () => {
      if (TokenStore.getAccess() && authService.getCachedUser()) {
        try {
          const me = await authService.me();
          setUser(me);
        } catch {
          setUser(null);
        }
      } else {
        setUser(null);
      }
      setHydrated(true);
    };
    verify();
  }, []);

  // ── Listen for forced logout from token refresh failure ────────────────────
  useEffect(() => {
    const handler = () => { setUser(null); };
    window.addEventListener("peso:logout", handler);
    return () => window.removeEventListener("peso:logout", handler);
  }, []);

  // ── Login ──────────────────────────────────────────────────────────────────
  const login = useCallback(async (email, password) => {
    setLoading(true);
    setError(null);
    try {
      const userData = await authService.login(email, password);
      setUser(userData);
      return userData;
    } catch (err) {
      const msg =
        err.response?.data?.detail ||
        err.response?.data?.non_field_errors?.[0] ||
        err.response?.data?.message ||
        "Invalid email or password.";
      setError(msg);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  // ── Register ───────────────────────────────────────────────────────────────
  const register = useCallback(async (payload) => {
    setLoading(true);
    setError(null);
    try {
      const result = await authService.register(payload);
      return { success: true, data: result };
    } catch (err) {
      const data = err.response?.data;
      // Return field-level errors if provided by DRF
      const msg = data?.detail || data?.message || "Registration failed. Please check your details.";
      setError(msg);
      return { success: false, fieldErrors: data };
    } finally {
      setLoading(false);
    }
  }, []);

  // ── Logout ─────────────────────────────────────────────────────────────────
  const logout = useCallback(async () => {
    setLoading(true);
    try { await authService.logout(); } catch { /* ignore */ }
    finally {
      setUser(null);
      TokenStore.clear();
      setLoading(false);
    }
  }, []);

  // ── Update local user cache after profile edits ───────────────────────────
  const updateUser = useCallback((partial) => {
    setUser(prev => {
      const next = { ...prev, ...partial };
      localStorage.setItem("peso_user", JSON.stringify(next));
      return next;
    });
  }, []);

  // ── Clear errors ───────────────────────────────────────────────────────────
  const clearError = useCallback(() => setError(null), []);

  return (
    <AuthContext.Provider value={{
      user, loading, error, hydrated,
      login, logout, register,
      updateUser, clearError,
      isAuthenticated: !!user,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
};
