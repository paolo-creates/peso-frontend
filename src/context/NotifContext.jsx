/**
 * NotifContext — Real notifications from backend API.
 */
import { createContext, useContext, useState, useEffect, useCallback } from "react";
import notificationsService from "../services/notificationsService";
import { useAuth } from "./AuthContext";

const NotifContext = createContext(null);

export function NotifProvider({ children }) {
  const { user } = useAuth();
  const [notifs,  setNotifs]  = useState([]);
  const [unread,  setUnread]  = useState(0);
  const [toasts,  setToasts]  = useState([]);
  const [loading, setLoading] = useState(false);

  // ── Fetch notifications when user is authenticated ─────────────────────────
  const fetchNotifs = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const data = await notificationsService.list();
      const list = Array.isArray(data) ? data : (data?.results || []);
      setNotifs(list);
      setUnread(list.filter(n => !n.is_read).length);
    } catch {
      // silently fail — don't block the UI for notification errors
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => { fetchNotifs(); }, [fetchNotifs]);

  // ── Poll every 30s while user is active ─────────────────────────────────
  useEffect(() => {
    if (!user) return;
    const interval = setInterval(fetchNotifs, 30000);
    return () => clearInterval(interval);
  }, [user, fetchNotifs]);

  // ── Mark single read ──────────────────────────────────────────────────────
  const markRead = useCallback(async (id) => {
    try {
      await notificationsService.markRead(id);
      setNotifs(ns => ns.map(n => n.id === id ? { ...n, is_read: true } : n));
      setUnread(u => Math.max(0, u - 1));
    } catch { /* ignore */ }
  }, []);

  // ── Mark all read ─────────────────────────────────────────────────────────
  const markAllRead = useCallback(async () => {
    try {
      await notificationsService.markAllRead();
      setNotifs(ns => ns.map(n => ({ ...n, is_read: true })));
      setUnread(0);
    } catch { /* ignore */ }
  }, []);

  // ── Toast system ──────────────────────────────────────────────────────────
  const addToast = useCallback((msg, type = "info") => {
    const id = Date.now() + Math.random();
    setToasts(t => [...t, { id, msg, type }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 4500);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts(t => t.filter(x => x.id !== id));
  }, []);

  return (
    <NotifContext.Provider value={{
      notifs, unread, loading,
      toasts,
      markRead, markAllRead,
      addToast, removeToast,
      refetch: fetchNotifs,
    }}>
      {children}
    </NotifContext.Provider>
  );
}

export const useNotif = () => useContext(NotifContext);
