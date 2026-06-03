/**
 * constants.js — Static reference data only. No mock API data.
 */

export const STATUS_LABELS = {
  submitted:           { label: "Submitted",           cls: "badge-pending"    },
  under_review:        { label: "Under Review",        cls: "badge-pending"    },
  shortlisted:         { label: "Shortlisted",         cls: "badge-active"     },
  interview_scheduled: { label: "Interview Scheduled", cls: "badge-indefinite" },
  interview_done:      { label: "Interview Done",      cls: "badge-indefinite" },
  job_offer:           { label: "Job Offer",           cls: "badge-active"     },
  hired:               { label: "Hired",               cls: "badge-active"     },
  rejected:            { label: "Rejected",            cls: "badge-closed"     },
};

export const JOB_STATUS_LABELS = {
  active:    { label: "Active",     cls: "badge-active"     },
  closed:    { label: "Closed",     cls: "badge-closed"     },
  expired:   { label: "Expired",    cls: "badge-expired"    },
  pending:   { label: "Pending",    cls: "badge-pending"    },
  rejected:  { label: "Rejected",   cls: "badge-rejected"   },
  approved:  { label: "Approved",   cls: "badge-approved"   },
};

export const JOB_TYPES = [
  "Full-time", "Part-time", "Contract",
  "Freelance", "Government", "Internship",
];

export const NOTIF_TYPE_META = {
  job_alert:    { label: "Job Alert",     bg: "bg-blue-50 dark:bg-blue-900/20",     color: "text-gov-blue dark:text-blue-300"        },
  interview:    { label: "Interview",     bg: "bg-emerald-50 dark:bg-emerald-900/20", color: "text-emerald-600 dark:text-emerald-300" },
  announcement: { label: "Announcement", bg: "bg-yellow-50 dark:bg-yellow-900/20",  color: "text-yellow-600 dark:text-yellow-300"   },
  status:       { label: "Status Update",bg: "bg-slate-50 dark:bg-slate-700",       color: "text-slate-600 dark:text-slate-300"     },
};

export const USER_ROLE_LABELS = {
  applicant: "Applicant",
  employer:  "Employer",
  employee:  "PESO Employee",
  admin:     "Administrator",
};

export const USER_ROLE_COLORS = {
  applicant: "bg-blue-50 dark:bg-blue-900/20 text-gov-blue dark:text-blue-300",
  employer:  "bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-300",
  employee:  "bg-yellow-50 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-300",
  admin:     "bg-red-50 dark:bg-red-900/20 text-gov-red dark:text-red-300",
};

export const APPLICATION_PIPELINE = [
  "submitted", "under_review", "shortlisted",
  "interview_scheduled", "interview_done",
  "job_offer", "hired",
];

export const PIPELINE_LABELS = {
  submitted:           "Applied",
  under_review:        "Review",
  shortlisted:         "Shortlist",
  interview_scheduled: "Interview",
  interview_done:      "Done",
  job_offer:           "Offer",
  hired:               "Hired",
};
