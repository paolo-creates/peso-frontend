/**
 * jobsService.js
 * All job-posting and application-related API calls.
 */
import api from "./api";

const jobsService = {
  // ── Jobs (public / applicant) ─────────────────────────────────────────────
  /** GET /jobs/?search=&type=&status=&page= */
  list: (params = {}) => api.get("/jobs/", { params }).then(r => r.data),

  /** GET /jobs/:id/ */
  detail: (id) => api.get(`/jobs/${id}/`).then(r => r.data),

  /** GET /jobs/featured/ — active jobs for landing page */
  featured: () => api.get("/jobs/featured/").then(r => r.data),

  // ── Jobs (employer / PESO) ────────────────────────────────────────────────
  /** POST /jobs/ */
  create: (payload) => api.post("/jobs/", payload).then(r => r.data),

  /** PATCH /jobs/:id/ */
  update: (id, payload) => api.patch(`/jobs/${id}/`, payload).then(r => r.data),

  /** DELETE /jobs/:id/ */
  remove: (id) => api.delete(`/jobs/${id}/`).then(r => r.data),

  /** POST /jobs/:id/close/ */
  close: (id) => api.post(`/jobs/${id}/close/`).then(r => r.data),

  // ── Jobs (admin / PESO) ───────────────────────────────────────────────────
  /** POST /jobs/:id/approve/ */
  approve: (id) => api.post(`/jobs/${id}/approve/`).then(r => r.data),

  /** POST /jobs/:id/reject/ */
  reject: (id, reason = "") => api.post(`/jobs/${id}/reject/`, { reason }).then(r => r.data),

  // ── Applications ──────────────────────────────────────────────────────────
  /** POST /applications/apply/ */
  apply: (payload) => api.post("/applications/apply/", payload).then(r => r.data),

  /** GET /applications/my/ — applicant's own applications */
  myApplications: (params = {}) => api.get("/applications/my/", { params }).then(r => r.data),

  /** GET /applications/?job=:id — employer views applicants for a job */
  jobApplicants: (jobId, params = {}) =>
    api.get("/applications/", { params: { job: jobId, ...params } }).then(r => r.data),

  /** PATCH /applications/:id/status/ */
  updateStatus: (id, status) =>
    api.patch(`/applications/${id}/status/`, { status }).then(r => r.data),

  /** PATCH /applications/:id/interview/ */
  scheduleInterview: (id, payload) =>
    api.patch(`/applications/${id}/interview/`, payload).then(r => r.data),

  // ── Saved jobs ────────────────────────────────────────────────────────────
  /** GET /jobs/saved/ */
  savedJobs: () => api.get("/jobs/saved/").then(r => r.data),

  /** POST /jobs/:id/save/ */
  saveJob: (id) => api.post(`/jobs/${id}/save/`).then(r => r.data),

  /** DELETE /jobs/:id/save/ */
  unsaveJob: (id) => api.delete(`/jobs/${id}/save/`).then(r => r.data),
};

export default jobsService;
