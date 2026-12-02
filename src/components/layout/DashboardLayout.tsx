import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Building2,
  Users,
  ShieldCheck,
  FileText,
  Settings,
  GraduationCap,
  BookOpen,
  Calendar,
  QrCode,
  ClipboardCheck,
  Award,
  Bell,
  Sun,
  Moon,
  LogOut,
  Menu,
  X,
  UserCheck,
  Clock,
  BarChart3,
  FileCheck2,
  Sliders,
} from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/app/providers/AuthProvider';
import { useTheme } from '@/app/providers/ThemeProvider';
import { api } from '@/lib/api';
import { RoleName } from '@/types';

interface NavItem {
  label: string;
  to: string;
  icon: React.ComponentType<{ className?: string }>;
}

const ROLE_NAV: Record<RoleName, NavItem[]> = {
  SUPER_ADMIN: [
    { label: 'Dashboard', to: '/super-admin', icon: LayoutDashboard },
    { label: 'Institutions', to: '/super-admin/institutions', icon: Building2 },
    { label: 'User Management', to: '/super-admin/users', icon: Users },
    { label: 'Roles & Permissions', to: '/super-admin/roles', icon: ShieldCheck },
    { label: 'Audit Logs', to: '/super-admin/audit-logs', icon: FileText },
    { label: 'Profile & Settings', to: '/profile', icon: Settings },
  ],
  SCHOOL_ADMIN: [
    { label: 'Dashboard', to: '/school-admin', icon: LayoutDashboard },
    { label: 'Departments & Programs', to: '/school-admin/academics', icon: Building2 },
    { label: 'Sections & Subjects', to: '/school-admin/curriculum', icon: BookOpen },
    { label: 'Students & Teachers', to: '/school-admin/people', icon: GraduationCap },
    { label: 'Class Schedules', to: '/school-admin/schedules', icon: Calendar },
    { label: 'Attendance Settings', to: '/school-admin/settings', icon: Sliders },
    { label: 'Reports & Audit', to: '/school-admin/reports', icon: BarChart3 },
    { label: 'Profile', to: '/profile', icon: Settings },
  ],
  ADMIN: [
    { label: 'Dashboard', to: '/admin', icon: LayoutDashboard },
    { label: 'Daily Attendance', to: '/admin/daily-attendance', icon: ClipboardCheck },
    { label: 'Attendance Sessions', to: '/admin/sessions', icon: Clock },
    { label: 'QR / RFID Scanner', to: '/admin/scanner', icon: QrCode },
    { label: 'Manual Attendance', to: '/admin/manual', icon: UserCheck },
    { label: 'Teacher Attendance', to: '/admin/teacher-attendance', icon: Users },
    { label: 'Excuse Slips', to: '/admin/excuses', icon: FileCheck2 },
    { label: 'Parent Notifications', to: '/admin/notifications', icon: Bell },
    { label: 'Reports & Awards', to: '/admin/reports', icon: Award },
    { label: 'Profile', to: '/profile', icon: Settings },
  ],
  TEACHER: [
    { label: 'Dashboard', to: '/teacher', icon: LayoutDashboard },
    { label: 'My Class Schedules', to: '/teacher/schedules', icon: Calendar },
    { label: 'Attendance Sessions', to: '/teacher/sessions', icon: Clock },
    { label: 'Class Attendance', to: '/teacher/attendance', icon: ClipboardCheck },
    { label: 'Excuse Slip Review', to: '/teacher/excuses', icon: FileCheck2 },
    { label: 'Subject Reports', to: '/teacher/reports', icon: BarChart3 },
    { label: 'Profile', to: '/profile', icon: Settings },
  ],
  STUDENT: [
    { label: 'Dashboard', to: '/student', icon: LayoutDashboard },
    { label: 'My Class Schedule', to: '/student/schedule', icon: Calendar },
    { label: 'Attendance History', to: '/student/history', icon: ClipboardCheck },
    { label: 'Attendance Calendar', to: '/student/calendar', icon: Clock },
    { label: 'Excuse Slips', to: '/student/excuses', icon: FileCheck2 },
    { label: 'Awards & Progress', to: '/student/awards', icon: Award },
    { label: 'Profile', to: '/profile', icon: Settings },
  ],
};

export const DashboardLayout: React.FC = () => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const { data: notifData } = useQuery({
    queryKey: ['notifications'],
    queryFn: async () => (await api.get('/notifications')).data.data,
    enabled: Boolean(user),
  });

  const markReadMutation = useMutation({
    mutationFn: async (id: string) => api.patch(`/notifications/${id}/read`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notifications'] }),
  });

  if (!user) return null;

  const navItems = ROLE_NAV[user.role] || [];
  const unreadCount = notifData?.unreadCount || 0;
  const notifications = notifData?.items || [];

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const SidebarContent = (
    <div className="flex h-full flex-col justify-between p-4">
      <div>
        <div className="mb-8 flex items-center gap-3 px-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-violet-600 font-display text-lg font-extrabold text-white shadow-lg shadow-blue-500/25">
            A
          </div>
          <div>
            <h1 className="font-display text-lg font-bold tracking-tight">ATTENDIFY</h1>
            <p className="text-[11px] font-medium uppercase tracking-widest text-blue-400">
              {user.role.replace('_', ' ')}
            </p>
          </div>
        </div>

        <nav className="space-y-1">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to.split('/').length <= 2}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-gradient-to-r from-blue-500/20 to-violet-500/15 text-blue-600 dark:text-blue-400 border border-blue-500/35 shadow-sm shadow-blue-500/10'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-900/5 dark:hover:bg-white/5 hover:text-slate-900 dark:hover:text-slate-100'
                }`
              }
            >
              <item.icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="border-t border-slate-300/40 dark:border-slate-700/30 pt-4">
        <div className="mb-3 rounded-xl border border-slate-300/40 dark:border-slate-700/30 bg-white/50 dark:bg-slate-900/40 px-3.5 py-2.5">
          <p className="truncate text-sm font-semibold">
            {user.firstName} {user.lastName}
          </p>
          <p className="truncate text-xs text-slate-500 dark:text-slate-400">{user.email}</p>
        </div>
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-rose-600 dark:text-rose-400 transition hover:bg-rose-500/10"
        >
          <LogOut className="h-4 w-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen">
      {/* Desktop Sidebar */}
      <aside className="glass-panel sticky top-0 hidden h-screen w-64 shrink-0 border-r lg:block">
        {SidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
          <aside className="glass-panel relative z-10 h-full w-64 border-r">
            <button
              onClick={() => setMobileOpen(false)}
              className="absolute right-3 top-4 rounded-lg p-1.5 text-slate-400 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
            {SidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex flex-1 flex-col min-w-0">
        <header className="glass-panel sticky top-0 z-30 flex h-16 items-center justify-between border-b px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="rounded-lg p-2 text-slate-400 hover:bg-slate-800/40 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="hidden sm:block">
              <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
                Bestlink College of the Philippines
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={toggleTheme}
              title="Toggle theme"
              className="rounded-xl border border-slate-700/30 p-2 text-slate-400 transition hover:border-blue-500/40 hover:text-blue-400"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <div className="relative">
              <button
                onClick={() => setNotifOpen((prev) => !prev)}
                className="relative rounded-xl border border-slate-700/30 p-2 text-slate-400 transition hover:border-blue-500/40 hover:text-blue-400"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-blue-500 text-[10px] font-bold text-white">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="glass-panel absolute right-0 mt-2 w-80 rounded-2xl p-3 shadow-2xl">
                  <div className="mb-2 flex items-center justify-between border-b border-slate-700/25 pb-2">
                    <span className="text-sm font-semibold">Notifications</span>
                    <button
                      onClick={() => setNotifOpen(false)}
                      className="text-xs text-slate-400 hover:text-white"
                    >
                      Close
                    </button>
                  </div>
                  <div className="max-h-72 space-y-2 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <p className="py-6 text-center text-xs text-slate-400">No notifications</p>
                    ) : (
                      notifications.slice(0, 8).map((n: { _id: string; title: string; message: string; isRead: boolean }) => (
                        <div
                          key={n._id}
                          onClick={() => !n.isRead && markReadMutation.mutate(n._id)}
                          className={`cursor-pointer rounded-xl p-2.5 text-xs transition ${
                            n.isRead ? 'opacity-60' : 'bg-blue-500/10 border border-blue-500/20'
                          }`}
                        >
                          <p className="font-semibold">{n.title}</p>
                          <p className="mt-0.5 text-slate-400">{n.message}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
