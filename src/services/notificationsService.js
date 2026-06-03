/**
 * notificationsService.js
 */
import api from "./api";

const notificationsService = {
  /** GET /notifications/?page= */
  list: (params = {}) => api.get("/notifications/", { params }).then(r => r.data),

  /** GET /notifications/unread-count/ */
  unreadCount: () => api.get("/notifications/unread-count/").then(r => r.data),

  /** PATCH /notifications/:id/read/ */
  markRead: (id) => api.patch(`/notifications/${id}/read/`).then(r => r.data),

  /** POST /notifications/read-all/ */
  markAllRead: () => api.post("/notifications/read-all/").then(r => r.data),

  /** DELETE /notifications/:id/ */
  delete: (id) => api.delete(`/notifications/${id}/`).then(r => r.data),

  // ── Admin announcements ───────────────────────────────────────────────────
  /** POST /announcements/ */
  sendAnnouncement: (payload) => api.post("/announcements/", payload).then(r => r.data),

  /** GET /announcements/ */
  listAnnouncements: (params = {}) => api.get("/announcements/", { params }).then(r => r.data),
};

export default notificationsService;
