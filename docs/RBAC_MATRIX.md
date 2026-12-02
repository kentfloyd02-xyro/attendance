# ATTENDIFY — RBAC Matrix

All endpoints enforce server-side authentication (`authenticate`), permission checks (`requirePermission` / `requireAnyPermission`), and institution-level isolation (`enforceInstitutionScope`).

| Module / Capability | Super Admin | School Admin | Admin | Teacher | Student |
|---------------------|:-----------:|:------------:|:-----:|:-------:|:-------:|
| Global Institutions CRUD | ✅ | ❌ | ❌ | ❌ | ❌ |
| Cross-Institution Access | ✅ | ❌ | ❌ | ❌ | ❌ |
| Users & Roles Management | ✅ (Global) | ✅ (Institution) | ❌ | ❌ | ❌ |
| Academics CRUD (Depts, Programs, Sections, Subjects, Rooms) | ❌ | ✅ | View | View | View |
| Attendance Settings Configuration | ❌ | ✅ | ❌ | ❌ | ❌ |
| Attendance Sessions & Auto-Absence | ❌ | View | ✅ | ✅ (Assigned) | View (Own Section) |
| QR / RFID Scanning | ❌ | ❌ | ✅ | ❌ | ❌ |
| Manual Attendance & Corrections | ❌ | ❌ | ✅ | ✅ (Assigned) | ❌ |
| Teacher Attendance | ❌ | View | ✅ | ❌ | ❌ |
| Excuse Slip Submission | ❌ | ❌ | ❌ | ❌ | ✅ (Own) |
| Excuse Slip Review | ❌ | ❌ | ✅ | ✅ (If Enabled) | ❌ |
| Parent Notifications | ❌ | ✅ | ✅ | ❌ | ❌ |
| Reports & CSV/XLSX Export | ✅ | ✅ | ✅ | ✅ (Assigned) | ❌ |
| Perfect Attendance Awards | ❌ | ✅ | ✅ | ❌ | View (Own) |
| Audit Logs | ✅ (Global) | ✅ (Institution) | ✅ (Institution) | ❌ | ❌ |
