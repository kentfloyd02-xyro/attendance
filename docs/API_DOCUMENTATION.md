# ATTENDIFY — REST API Documentation

Base URL: `/api/v1`  
Interactive OpenAPI / Swagger UI: `/api/docs`

## Authentication (`/api/v1/auth`)
- `POST /auth/login` — Authenticate with email/password; sets HttpOnly `attendify_access_token` and `attendify_refresh_token` cookies.
- `POST /auth/refresh` — Rotates refresh token and issues new access token (with reuse detection).
- `POST /auth/logout` — Revokes refresh token and clears cookies.
- `POST /auth/forgot-password` — Generates password reset token and sends email if SMTP is configured.
- `POST /auth/reset-password` — Resets password using token.
- `GET /auth/me` — Returns authenticated user and resolved RBAC permissions.
- `PATCH /auth/profile` — Updates user profile and theme preference.
- `POST /auth/change-password` — Changes authenticated user's password.
- `GET /auth/login-history` — Returns login history.

## Institutions & Users (`/api/v1/institutions`, `/api/v1/users`)
- `GET /institutions/stats/global` — Global platform statistics (Super Admin only).
- `GET|POST /institutions`, `GET|PATCH|DELETE /institutions/:id` — Institution CRUD.
- `GET|POST /users`, `PATCH|DELETE /users/:id` — Institution-scoped user management.
- `GET /users/meta/roles`, `PATCH /users/meta/roles/:roleId` — Role and permission management.

## Academics & People (`/api/v1/academics`, `/api/v1/people`)
- `GET /academics/overview` — Institution dashboard overview & program/department populations.
- `GET|POST|PATCH|DELETE /academics/departments`, `/programs`, `/sections`, `/subjects`
- `GET|POST /academics/year-levels`, `/rooms`, `/academic-years`, `/semesters`
- `GET|PATCH /academics/attendance-settings` — Configurable grace period, late threshold, absence cutoff, and policy flags.
- `GET|POST /people/students`, `GET /people/students/me`
- `GET|POST /people/teachers`, `/people/enrollments`, `/people/schedules`

## Attendance & Scanning (`/api/v1/attendance`)
- `GET|POST /attendance/sessions`, `PATCH /attendance/sessions/:id/status`
- `POST /attendance/sessions/:id/process-absences` — Idempotent automatic absence detection.
- `GET /attendance/sessions/:id/roster` — Class roster with current session attendance.
- `POST /attendance/scanning/qr` — Browser QR time-in / time-out processing.
- `POST /attendance/scanning/rfid` — Hardware-ready RFID scan endpoint (requires connected reader).
- `GET /attendance/scanning/devices` — Device & RFID adapter status + recent scanner events.
- `POST /attendance/manual` — Manual attendance marking & audited corrections.
- `GET /attendance/corrections` — Historical correction audit log.
- `GET /attendance/records`, `GET /attendance/my-records`, `GET /attendance/daily-summary/:studentId`
- `GET|POST /attendance/teacher-attendance` — Separate teacher attendance records.

## Excuses, Notifications, Reports, Awards & Audit Logs
- `GET|POST /excuses`, `GET /excuses/:id/document` (protected file download), `PATCH /excuses/:id/review`
- `GET /notifications`, `PATCH /notifications/:id/read`, `POST /notifications/read-all`
- `GET /notifications/guardians`, `GET /notifications/deliveries`, `POST /notifications/parent-dispatch`
- `GET /reports/analytics`, `GET /reports/export?format=CSV|XLSX`
- `GET /reports/awards`, `POST /reports/awards/evaluate`
- `GET /reports/audit-logs`
