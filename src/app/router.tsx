import React from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import { useAuth } from '@/app/providers/AuthProvider';
import { RoleName } from '@/types';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { LoginPage } from '@/features/auth/LoginPage';
import {
  SuperAdminDashboard,
  InstitutionsPage,
  UsersManagementPage,
  RolesPermissionsPage,
  AuditLogsPage,
} from '@/features/super-admin/SuperAdminPages';
import {
  SchoolAdminDashboard,
  SchoolAcademicsPage,
  SchoolCurriculumPage,
  SchoolPeoplePage,
  SchoolSchedulesPage,
  AttendanceSettingsPage,
} from '@/features/school-admin/SchoolAdminPages';
import {
  AdminDashboard,
  DailyAttendancePage,
  AttendanceSessionsPage,
  QrRfidScannerPage,
  ManualAttendancePage,
  TeacherAttendancePage,
  ExcuseSlipsReviewPage,
  ParentNotificationsPage,
  ReportsAndAwardsPage,
} from '@/features/admin/AdminPages';
import {
  TeacherDashboard,
  TeacherClassAttendancePage,
  TeacherReportsPage,
} from '@/features/teacher/TeacherPages';
import {
  StudentDashboard,
  StudentHistoryPage,
  StudentCalendarPage,
  StudentExcusesPage,
  StudentAwardsPage,
} from '@/features/student/StudentPages';
import { ProfilePage } from '@/features/settings/ProfilePage';

const ROLE_HOME: Record<RoleName, string> = {
  SUPER_ADMIN: '/super-admin',
  SCHOOL_ADMIN: '/school-admin',
  ADMIN: '/admin',
  TEACHER: '/teacher',
  STUDENT: '/student',
};

const ProtectedRoute: React.FC<{ roles?: RoleName[]; children: React.ReactNode }> = ({ roles, children }) => {
  const { user, isLoading } = useAuth();
  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-slate-400">
        Loading ATTENDIFY...
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) {
    return <Navigate to={ROLE_HOME[user.role] || '/login'} replace />;
  }
  return <>{children}</>;
};

const RootRedirect: React.FC = () => {
  const { user, isLoading } = useAuth();
  if (isLoading) return null;
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={ROLE_HOME[user.role]} replace />;
};

export const router = createBrowserRouter([
  { path: '/', element: <RootRedirect /> },
  { path: '/login', element: <LoginPage /> },
  {
    element: (
      <ProtectedRoute>
        <DashboardLayout />
      </ProtectedRoute>
    ),
    children: [
      { path: '/profile', element: <ProfilePage /> },

      // SUPER ADMIN
      {
        path: '/super-admin',
        element: (
          <ProtectedRoute roles={['SUPER_ADMIN']}>
            <SuperAdminDashboard />
          </ProtectedRoute>
        ),
      },
      {
        path: '/super-admin/institutions',
        element: (
          <ProtectedRoute roles={['SUPER_ADMIN']}>
            <InstitutionsPage />
          </ProtectedRoute>
        ),
      },
      {
        path: '/super-admin/users',
        element: (
          <ProtectedRoute roles={['SUPER_ADMIN']}>
            <UsersManagementPage />
          </ProtectedRoute>
        ),
      },
      {
        path: '/super-admin/roles',
        element: (
          <ProtectedRoute roles={['SUPER_ADMIN']}>
            <RolesPermissionsPage />
          </ProtectedRoute>
        ),
      },
      {
        path: '/super-admin/audit-logs',
        element: (
          <ProtectedRoute roles={['SUPER_ADMIN']}>
            <AuditLogsPage />
          </ProtectedRoute>
        ),
      },

      // SCHOOL ADMIN
      {
        path: '/school-admin',
        element: (
          <ProtectedRoute roles={['SCHOOL_ADMIN']}>
            <SchoolAdminDashboard />
          </ProtectedRoute>
        ),
      },
      {
        path: '/school-admin/academics',
        element: (
          <ProtectedRoute roles={['SCHOOL_ADMIN']}>
            <SchoolAcademicsPage />
          </ProtectedRoute>
        ),
      },
      {
        path: '/school-admin/curriculum',
        element: (
          <ProtectedRoute roles={['SCHOOL_ADMIN']}>
            <SchoolCurriculumPage />
          </ProtectedRoute>
        ),
      },
      {
        path: '/school-admin/people',
        element: (
          <ProtectedRoute roles={['SCHOOL_ADMIN']}>
            <SchoolPeoplePage />
          </ProtectedRoute>
        ),
      },
      {
        path: '/school-admin/schedules',
        element: (
          <ProtectedRoute roles={['SCHOOL_ADMIN']}>
            <SchoolSchedulesPage />
          </ProtectedRoute>
        ),
      },
      {
        path: '/school-admin/settings',
        element: (
          <ProtectedRoute roles={['SCHOOL_ADMIN']}>
            <AttendanceSettingsPage />
          </ProtectedRoute>
        ),
      },
      {
        path: '/school-admin/reports',
        element: (
          <ProtectedRoute roles={['SCHOOL_ADMIN']}>
            <AuditLogsPage />
          </ProtectedRoute>
        ),
      },

      // ADMIN
      {
        path: '/admin',
        element: (
          <ProtectedRoute roles={['ADMIN']}>
            <AdminDashboard />
          </ProtectedRoute>
        ),
      },
      {
        path: '/admin/daily-attendance',
        element: (
          <ProtectedRoute roles={['ADMIN']}>
            <DailyAttendancePage />
          </ProtectedRoute>
        ),
      },
      {
        path: '/admin/sessions',
        element: (
          <ProtectedRoute roles={['ADMIN']}>
            <AttendanceSessionsPage />
          </ProtectedRoute>
        ),
      },
      {
        path: '/admin/scanner',
        element: (
          <ProtectedRoute roles={['ADMIN']}>
            <QrRfidScannerPage />
          </ProtectedRoute>
        ),
      },
      {
        path: '/admin/manual',
        element: (
          <ProtectedRoute roles={['ADMIN']}>
            <ManualAttendancePage />
          </ProtectedRoute>
        ),
      },
      {
        path: '/admin/teacher-attendance',
        element: (
          <ProtectedRoute roles={['ADMIN']}>
            <TeacherAttendancePage />
          </ProtectedRoute>
        ),
      },
      {
        path: '/admin/excuses',
        element: (
          <ProtectedRoute roles={['ADMIN']}>
            <ExcuseSlipsReviewPage />
          </ProtectedRoute>
        ),
      },
      {
        path: '/admin/notifications',
        element: (
          <ProtectedRoute roles={['ADMIN']}>
            <ParentNotificationsPage />
          </ProtectedRoute>
        ),
      },
      {
        path: '/admin/reports',
        element: (
          <ProtectedRoute roles={['ADMIN']}>
            <ReportsAndAwardsPage />
          </ProtectedRoute>
        ),
      },

      // TEACHER
      {
        path: '/teacher',
        element: (
          <ProtectedRoute roles={['TEACHER']}>
            <TeacherDashboard />
          </ProtectedRoute>
        ),
      },
      {
        path: '/teacher/schedules',
        element: (
          <ProtectedRoute roles={['TEACHER']}>
            <SchoolSchedulesPage />
          </ProtectedRoute>
        ),
      },
      {
        path: '/teacher/sessions',
        element: (
          <ProtectedRoute roles={['TEACHER']}>
            <AttendanceSessionsPage />
          </ProtectedRoute>
        ),
      },
      {
        path: '/teacher/attendance',
        element: (
          <ProtectedRoute roles={['TEACHER']}>
            <TeacherClassAttendancePage />
          </ProtectedRoute>
        ),
      },
      {
        path: '/teacher/excuses',
        element: (
          <ProtectedRoute roles={['TEACHER']}>
            <ExcuseSlipsReviewPage />
          </ProtectedRoute>
        ),
      },
      {
        path: '/teacher/reports',
        element: (
          <ProtectedRoute roles={['TEACHER']}>
            <TeacherReportsPage />
          </ProtectedRoute>
        ),
      },

      // STUDENT
      {
        path: '/student',
        element: (
          <ProtectedRoute roles={['STUDENT']}>
            <StudentDashboard />
          </ProtectedRoute>
        ),
      },
      {
        path: '/student/schedule',
        element: (
          <ProtectedRoute roles={['STUDENT']}>
            <SchoolSchedulesPage />
          </ProtectedRoute>
        ),
      },
      {
        path: '/student/history',
        element: (
          <ProtectedRoute roles={['STUDENT']}>
            <StudentHistoryPage />
          </ProtectedRoute>
        ),
      },
      {
        path: '/student/calendar',
        element: (
          <ProtectedRoute roles={['STUDENT']}>
            <StudentCalendarPage />
          </ProtectedRoute>
        ),
      },
      {
        path: '/student/excuses',
        element: (
          <ProtectedRoute roles={['STUDENT']}>
            <StudentExcusesPage />
          </ProtectedRoute>
        ),
      },
      {
        path: '/student/awards',
        element: (
          <ProtectedRoute roles={['STUDENT']}>
            <StudentAwardsPage />
          </ProtectedRoute>
        ),
      },
    ],
  },
]);
