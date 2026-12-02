import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, Mail, ArrowRight, Shield, Sun, Moon } from 'lucide-react';
import { useAuth } from '@/app/providers/AuthProvider';
import { useTheme } from '@/app/providers/ThemeProvider';
import { useToast } from '@/app/providers/ToastProvider';
import { SpotlightCard } from '@/components/spotlight/SpotlightCard';
import { RoleName } from '@/types';

const ROLE_HOME: Record<RoleName, string> = {
  SUPER_ADMIN: '/super-admin',
  SCHOOL_ADMIN: '/school-admin',
  ADMIN: '/admin',
  TEACHER: '/teacher',
  STUDENT: '/student',
};

const DEMO_ACCOUNTS = [
  { label: 'Super Admin', email: 'superadmin@attendify.edu.ph' },
  { label: 'School Admin', email: 'schooladmin@bcp.edu.ph' },
  { label: 'Admin', email: 'admin@bcp.edu.ph' },
  { label: 'Teacher', email: 'teacher@bcp.edu.ph' },
  { label: 'Student', email: 'student@bcp.edu.ph' },
];

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const user = await login(email, password);
      showToast(`Welcome back, ${user.firstName}!`, 'success');
      navigate(ROLE_HOME[user.role] || '/');
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Login failed. Check your credentials.';
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center p-4">
      <button
        onClick={toggleTheme}
        className="glass-panel fixed right-4 top-4 rounded-xl p-2.5 text-slate-400 hover:text-blue-400"
      >
        {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
      </button>

      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-violet-600 font-display text-2xl font-extrabold text-white shadow-xl shadow-blue-500/30">
            A
          </div>
          <h1 className="font-display text-3xl font-bold tracking-tight">ATTENDIFY</h1>
          <p className="mt-1 text-sm text-slate-400">
            College Attendance Management System · Bestlink College of the Philippines
          </p>
        </div>

        <SpotlightCard className="p-6 sm:p-8">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-slate-400">
                Institutional Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@bcp.edu.ph"
                  className="glass-input w-full rounded-xl py-2.5 pl-10 pr-4 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-slate-400">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="glass-input w-full rounded-xl py-2.5 pl-10 pr-4 text-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-500/25 transition hover:brightness-110 disabled:opacity-50"
            >
              <span>{submitting ? 'Signing in...' : 'Sign In to ATTENDIFY'}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <div className="mt-6 border-t border-slate-300/40 dark:border-slate-700/30 pt-5">
            <div className="mb-2.5 flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
              <Shield className="h-3.5 w-3.5 text-blue-500 dark:text-blue-400" />
              <span>Local Demo Quick-Fill (Password: Attendify@2026!)</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.email}
                  type="button"
                  onClick={() => {
                    setEmail(acc.email);
                    setPassword('Attendify@2026!');
                  }}
                  className="rounded-lg border border-slate-300/60 dark:border-slate-700/40 bg-white/60 dark:bg-slate-800/40 px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-300 transition hover:border-blue-500/50 hover:text-blue-600 dark:hover:text-blue-400"
                >
                  {acc.label}
                </button>
              ))}
            </div>
          </div>
        </SpotlightCard>
      </div>
    </div>
  );
};
