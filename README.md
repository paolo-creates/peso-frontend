# PESO San Rafael — Job Management System Frontend

> Official Public Employment Service Office portal for the Municipality of San Rafael, Bulacan, Philippines.

---

## Tech Stack

| Layer       | Technology                              |
|-------------|----------------------------------------|
| Framework   | React 18 + Vite                        |
| Styling     | Tailwind CSS 3 (dark mode, custom palette) |
| Routing     | React Router v6                        |
| HTTP client | Axios with JWT interceptors            |
| Charts      | Recharts                               |
| Icons       | Lucide React                           |
| State       | Context API (Auth, Notifications, Theme) |

---

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Set up environment
cp .env.example .env
# Edit .env and set VITE_API_URL to your Django backend

# 3. Start dev server
npm run dev

# 4. Production build
npm run build
```

---

## Project Structure

```
src/
├── components/
│   ├── common/          # Reusable UI components
│   │   ├── EmptyState.jsx
│   │   ├── JobCard.jsx
│   │   ├── MatchScore.jsx
│   │   ├── NotificationDropdown.jsx
│   │   ├── PesoLogo.jsx
│   │   ├── Skeletons.jsx
│   │   ├── StatCard.jsx
│   │   ├── ThemeToggle.jsx
│   │   └── ToastContainer.jsx
│   └── layout/
│       ├── DashboardLayout.jsx   # Sidebar + topbar shell
│       ├── PublicLayout.jsx
│       └── PublicNavbar.jsx
├── context/
│   ├── AuthContext.jsx      # JWT auth state + login/logout
│   ├── NotifContext.jsx     # Real-time notifications
│   └── ThemeContext.jsx     # Dark/light mode
├── hooks/
│   ├── useApi.js            # Generic data fetching hook
│   ├── useDebounce.js       # Debounce for search inputs
│   └── usePagination.js     # DRF pagination helper
├── pages/
│   ├── LandingPage.jsx
│   ├── ChatPage.jsx
│   ├── NotificationsPage.jsx
│   ├── auth/
│   │   ├── LoginPage.jsx
│   │   └── RegisterPage.jsx
│   ├── applicant/
│   │   ├── ApplicantDashboard.jsx
│   │   ├── ApplicationsPage.jsx
│   │   ├── JobDetailPage.jsx
│   │   ├── JobsPage.jsx
│   │   └── ProfilePage.jsx
│   ├── employer/
│   │   ├── ApplicantsPage.jsx
│   │   ├── EmployerDashboard.jsx
│   │   ├── EmployerJobsPage.jsx
│   │   └── PostJobPage.jsx   (also handles edit via /employer/jobs/:id/edit)
│   ├── peso/
│   │   └── PESODashboard.jsx
│   └── admin/
│       ├── AdminDashboard.jsx
│       ├── AnalyticsPage.jsx
│       ├── AnnouncementsPage.jsx
│       ├── ApprovalsPage.jsx
│       └── UsersPage.jsx
├── router/
│   └── Guards.jsx           # RequireAuth, RequireRole, RedirectIfAuth
├── services/
│   ├── api.js               # Axios instance + token refresh
│   ├── analyticsService.js
│   ├── authService.js
│   ├── chatService.js
│   ├── jobsService.js
│   ├── notificationsService.js
│   └── userService.js
└── utils/
    └── constants.js         # Status labels, role colors, pipeline steps
```

---

## Authentication

- **JWT** (access + refresh tokens) stored in `localStorage`
- Access token attached to every request via Axios interceptor
- On 401, refresh token is used silently; if refresh fails, user is redirected to `/login?session=expired`
- `AuthContext` verifies token on app load by calling `GET /auth/me/`

### Expected Backend Response for Login

```json
{
  "access": "<jwt-access-token>",
  "refresh": "<jwt-refresh-token>",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "first_name": "Maria",
    "last_name": "Santos",
    "role": "applicant",   // applicant | employer | employee | admin
    "company_name": null   // for employers
  }
}
```

---

## API Endpoints Expected

### Auth
| Method | Endpoint                | Description              |
|--------|-------------------------|--------------------------|
| POST   | `/auth/login/`          | Login with email+password |
| POST   | `/auth/register/`       | Register new user         |
| POST   | `/auth/logout/`         | Blacklist refresh token   |
| POST   | `/auth/token/refresh/`  | Refresh access token      |
| GET    | `/auth/me/`             | Get current user profile  |

### Jobs
| Method | Endpoint              | Description          |
|--------|-----------------------|----------------------|
| GET    | `/jobs/`              | List/filter jobs     |
| POST   | `/jobs/`              | Create job posting   |
| GET    | `/jobs/:id/`          | Job details          |
| PATCH  | `/jobs/:id/`          | Update job           |
| DELETE | `/jobs/:id/`          | Delete job           |
| POST   | `/jobs/:id/close/`    | Close posting        |
| POST   | `/jobs/:id/approve/`  | Approve (admin)      |
| POST   | `/jobs/:id/reject/`   | Reject (admin)       |
| POST   | `/jobs/:id/save/`     | Save job (applicant) |
| DELETE | `/jobs/:id/save/`     | Unsave job           |

### Applications
| Method | Endpoint                          | Description               |
|--------|-----------------------------------|---------------------------|
| POST   | `/applications/apply/`            | Submit application        |
| GET    | `/applications/my/`               | My applications           |
| GET    | `/applications/?job=:id`          | Applicants for a job      |
| PATCH  | `/applications/:id/status/`       | Update status             |
| PATCH  | `/applications/:id/interview/`    | Schedule interview        |

### Users & Profile
| Method | Endpoint                       | Description            |
|--------|--------------------------------|------------------------|
| GET    | `/users/profile/`              | Get own profile        |
| PATCH  | `/users/profile/`              | Update profile         |
| POST   | `/users/profile/avatar/`       | Upload avatar          |
| POST   | `/users/profile/resume/`       | Upload resume          |
| GET/POST | `/users/skills/`             | List/add skills        |
| DELETE | `/users/skills/:id/`           | Remove skill           |
| GET/POST | `/users/education/`          | Education records      |
| GET/POST | `/users/experience/`         | Work experience        |
| GET    | `/admin/users/`                | List all users (admin) |
| POST   | `/admin/users/:id/activate/`   | Activate user          |
| POST   | `/admin/users/:id/deactivate/` | Deactivate user        |
| POST   | `/admin/users/:id/approve/`    | Approve employer       |

### Notifications
| Method | Endpoint                       | Description           |
|--------|--------------------------------|-----------------------|
| GET    | `/notifications/`              | List notifications    |
| PATCH  | `/notifications/:id/read/`     | Mark as read          |
| POST   | `/notifications/read-all/`     | Mark all as read      |
| POST   | `/announcements/`              | Send announcement     |
| GET    | `/announcements/`              | List announcements    |

### Chat
| Method | Endpoint                              | Description          |
|--------|---------------------------------------|----------------------|
| GET    | `/chat/conversations/`                | List conversations   |
| POST   | `/chat/conversations/`                | Start conversation   |
| GET    | `/chat/conversations/:id/messages/`   | Get messages         |
| POST   | `/chat/conversations/:id/messages/`   | Send message         |
| PATCH  | `/chat/conversations/:id/read/`       | Mark as read         |

### Analytics
| Method | Endpoint                       | Description                   |
|--------|--------------------------------|-------------------------------|
| GET    | `/analytics/overview/`         | Admin system stats            |
| GET    | `/analytics/jobs/`             | Monthly jobs chart data       |
| GET    | `/analytics/applications/`     | Monthly applications data     |
| GET    | `/analytics/employer/`         | Employer-specific stats       |
| GET    | `/analytics/applicant/`        | Applicant-specific stats      |

---

## Color Palette (Government Identity)

| Name           | Hex       | Usage                        |
|----------------|-----------|------------------------------|
| Government Blue| `#0038A8` | Primary buttons, links, nav  |
| Deep Navy      | `#0B1F3A` | Sidebar, hero gradient       |
| Philippine Red | `#CE1126` | Danger, CTA accents          |
| Soft Red       | `#EF4444` | Error states                 |
| Gold Accent    | `#F4B400` | Highlights, match badges     |
| White          | `#FFFFFF` | Cards, backgrounds           |
| Light BG       | `#F8FAFC` | Page background              |

---

## User Roles & Access

| Role       | Dashboard    | Key Capabilities                                      |
|------------|--------------|-------------------------------------------------------|
| applicant  | `/applicant` | Browse jobs, apply, track applications, manage profile |
| employer   | `/employer`  | Post jobs, view applicants, schedule interviews        |
| employee   | `/peso`      | Manage postings, view applications, manage users       |
| admin      | `/admin`     | Full system access, approvals, analytics, announcements |

---

## CORS Configuration (Django)

Make sure your Django backend allows requests from the frontend origin:

```python
# settings.py
CORS_ALLOWED_ORIGINS = [
    "http://localhost:5173",          # Vite dev server
    "https://peso.sanrafael.gov.ph",  # Production
]

CORS_ALLOW_CREDENTIALS = True
```

---

## Notes on SBERT Ranking

- Match scores are computed **server-side** after job approval
- Frontend displays scores as read-only progress bars/badges
- Applicants with **any score** can still apply — ranking is guidance only
- Scores are stored on the `Application` model as `match_score` (0–100)
