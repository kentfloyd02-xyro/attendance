# ATTENDIFY — College Attendance Management System

ATTENDIFY is a full-stack MERN (MongoDB, Express.js, React.js, Node.js, TypeScript) College Attendance Management System designed for Philippine higher-education institutions, pre-configured with demonstration data for **Bestlink College of the Philippines**.

## Key Features

- **5 Role-Based Dashboards** sharing one unified premium glassmorphism design system:
  - **Super Admin**: Multi-institution management, global analytics, user/role/permission management, audit logs.
  - **School Admin**: Institution-isolated academics (departments, programs, year levels, sections, subjects, rooms, students, teachers, schedules, configurable attendance settings).
  - **Admin**: Daily attendance operations, attendance sessions, browser QR scanner, hardware-ready RFID adapter, manual attendance with audit trail, separate teacher attendance, excuse slip review, parent notifications, CSV/Excel exports, perfect attendance awards.
  - **Teacher**: Assigned subjects, sections, schedules, class attendance roster, manual marking, excuse slip review, subject reports.
  - **Student**: Self-service attendance overview, schedule, attendance history, interactive attendance calendar, excuse slip submission with file upload, awards & progress.
- **Premium Glassmorphism & Spotlight Hover**: Dark/Light theme toggle, frosted glass cards, and cursor-following radial spotlight effect (`SpotlightCard`).
- **Centralized Attendance Engine**: Configurable thresholds, duplicate scan prevention, time-in/time-out validation, idempotent automatic absence detection, and non-destructive excuse/correction history.

## Quick Start

1. **Install dependencies**:
   ```bash
   cd backend && npm install
   cd ../frontend && npm install
   ```
2. **Configure environment variables**:
   Copy `backend/.env.example` to `backend/.env` and `frontend/.env.example` to `frontend/.env`.
3. **Start MongoDB** (default `mongodb://127.0.0.1:27017/attendify`).
4. **Seed demonstration data**:
   ```bash
   cd backend && npm run seed
   ```
5. **Run development servers** (in two terminals):
   ```bash
   # Terminal 1 (Backend)
   cd backend && npm run dev

   # Terminal 2 (Frontend)
   cd frontend && npm run dev
   ```
   - Frontend: `http://localhost:5173`
   - Backend API: `http://localhost:5000/api/v1`
   - Swagger Docs: `http://localhost:5000/api/docs`

## Demo Accounts (Local Development)

Default seed password: `Attendify@2026!` (configurable via `SEED_DEFAULT_PASSWORD`)

| Role | Email |
|------|-------|
| Super Admin | `superadmin@attendify.edu.ph` |
| School Admin | `schooladmin@bcp.edu.ph` |
| Admin | `admin@bcp.edu.ph` |
| Teacher | `teacher@bcp.edu.ph` |
| Student | `student@bcp.edu.ph` |

## Automated Testing

```bash
cd backend && npm test
```
