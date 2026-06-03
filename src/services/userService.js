/**
 * userService.js
 * Profile management, skills, education, experience, resume upload.
 */
import api from "./api";

const userService = {
  // ── Profile ───────────────────────────────────────────────────────────────
  /** GET /users/profile/ */
  getProfile: () => api.get("/users/profile/").then(r => r.data),

  /** PATCH /users/profile/ */
  updateProfile: (payload) => api.patch("/users/profile/", payload).then(r => r.data),

  /** POST /users/profile/avatar/ — multipart */
  uploadAvatar: (file) => {
    const fd = new FormData();
    fd.append("avatar", file);
    return api.post("/users/profile/avatar/", fd, {
      headers: { "Content-Type": "multipart/form-data" },
    }).then(r => r.data);
  },

  /** POST /users/profile/resume/ — multipart */
  uploadResume: (file) => {
    const fd = new FormData();
    fd.append("resume", file);
    return api.post("/users/profile/resume/", fd, {
      headers: { "Content-Type": "multipart/form-data" },
    }).then(r => r.data);
  },

  // ── Skills ────────────────────────────────────────────────────────────────
  /** GET /users/skills/ */
  getSkills: () => api.get("/users/skills/").then(r => r.data),

  /** POST /users/skills/ */
  addSkill: (name) => api.post("/users/skills/", { name }).then(r => r.data),

  /** DELETE /users/skills/:id/ */
  removeSkill: (id) => api.delete(`/users/skills/${id}/`).then(r => r.data),

  // ── Education ─────────────────────────────────────────────────────────────
  /** GET /users/education/ */
  getEducation: () => api.get("/users/education/").then(r => r.data),

  /** POST /users/education/ */
  addEducation: (payload) => api.post("/users/education/", payload).then(r => r.data),

  /** PATCH /users/education/:id/ */
  updateEducation: (id, payload) => api.patch(`/users/education/${id}/`, payload).then(r => r.data),

  /** DELETE /users/education/:id/ */
  removeEducation: (id) => api.delete(`/users/education/${id}/`).then(r => r.data),

  // ── Experience ────────────────────────────────────────────────────────────
  /** GET /users/experience/ */
  getExperience: () => api.get("/users/experience/").then(r => r.data),

  /** POST /users/experience/ */
  addExperience: (payload) => api.post("/users/experience/", payload).then(r => r.data),

  /** PATCH /users/experience/:id/ */
  updateExperience: (id, payload) => api.patch(`/users/experience/${id}/`, payload).then(r => r.data),

  /** DELETE /users/experience/:id/ */
  removeExperience: (id) => api.delete(`/users/experience/${id}/`).then(r => r.data),

  // ── Admin: user management ────────────────────────────────────────────────
  /** GET /admin/users/?role=&status=&search= */
  listUsers: (params = {}) => api.get("/admin/users/", { params }).then(r => r.data),

  /** POST /admin/users/:id/activate/ */
  activateUser: (id) => api.post(`/admin/users/${id}/activate/`).then(r => r.data),

  /** POST /admin/users/:id/deactivate/ */
  deactivateUser: (id) => api.post(`/admin/users/${id}/deactivate/`).then(r => r.data),

  /** POST /admin/users/:id/approve/ — approve employer account */
  approveEmployer: (id) => api.post(`/admin/users/${id}/approve/`).then(r => r.data),

  /** POST /admin/users/:id/reject/ */
  rejectEmployer: (id, reason = "") =>
    api.post(`/admin/users/${id}/reject/`, { reason }).then(r => r.data),
};

export default userService;
