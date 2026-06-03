/**
 * analyticsService.js
 */
import api from "./api";

const analyticsService = {
  /** GET /analytics/overview/ — admin/PESO summary stats */
  overview: () => api.get("/analytics/overview/").then(r => r.data),

  /** GET /analytics/jobs/ — monthly jobs chart data */
  jobsChart: () => api.get("/analytics/jobs/").then(r => r.data),

  /** GET /analytics/applications/ — monthly applications chart data */
  applicationsChart: () => api.get("/analytics/applications/").then(r => r.data),

  /** GET /analytics/employer/ — employer-specific stats */
  employerStats: () => api.get("/analytics/employer/").then(r => r.data),

  /** GET /analytics/applicant/ — applicant-specific stats */
  applicantStats: () => api.get("/analytics/applicant/").then(r => r.data),
};

export default analyticsService;
