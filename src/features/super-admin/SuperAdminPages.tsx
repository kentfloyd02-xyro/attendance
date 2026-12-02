import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Building2, Users, GraduationCap, ShieldCheck, Plus, CheckCircle2 } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { api } from '@/lib/api';
import { StatCard } from '@/components/cards/StatCard';
import { SpotlightCard } from '@/components/spotlight/SpotlightCard';
import { DataTable } from '@/components/tables/DataTable';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { Modal } from '@/components/shared/Modal';
import { useToast } from '@/app/providers/ToastProvider';

export const SuperAdminDashboard: React.FC = () => {
  const { data } = useQuery({
    queryKey: ['super-admin-stats'],
    queryFn: async () => (await api.get('/institutions/stats/global')).data.data,
  });

  const chartData = [
    { name: 'Institutions', value: data?.totalInstitutions || 0 },
    { name: 'School Admins', value: data?.totalSchoolAdmins || 0 },
    { name: 'Teachers', value: data?.totalTeachers || 0 },
    { name: 'Students', value: data?.totalStudents || 0 },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold">Global System Overview</h2>
        <p className="text-sm text-slate-400">Platform-wide institution, user, and security telemetry</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard title="Total Institutions" value={data?.totalInstitutions ?? '—'} icon={Building2} accent="blue" />
        <StatCard title="Active Institutions" value={data?.activeInstitutions ?? '—'} icon={CheckCircle2} accent="emerald" />
        <StatCard title="Total Users" value={data?.totalUsers ?? '—'} icon={Users} accent="violet" />
        <StatCard title="Total Students" value={data?.totalStudents ?? '—'} icon={GraduationCap} accent="blue" />
        <StatCard title="Total Teachers" value={data?.totalTeachers ?? '—'} icon={Users} accent="amber" />
        <StatCard title="School Administrators" value={data?.totalSchoolAdmins ?? '—'} icon={ShieldCheck} accent="emerald" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <SpotlightCard className="p-6">
          <h3 className="mb-4 font-display text-base font-semibold">Platform Distribution</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'rgba(15, 23, 42, 0.9)',
                    border: '1px solid rgba(148,163,184,0.2)',
                    borderRadius: '12px',
                  }}
                />
                <Bar dataKey="value" fill="#3B82F6" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </SpotlightCard>

        <SpotlightCard className="p-6">
          <h3 className="mb-4 font-display text-base font-semibold">Recently Registered Institutions</h3>
          <div className="space-y-3">
            {(data?.recentInstitutions || []).map((inst: { _id: string; name: string; code: string; city: string; status: string }) => (
              <div key={inst._id} className="flex items-center justify-between rounded-xl border border-slate-700/20 p-3">
                <div>
                  <p className="text-sm font-semibold">{inst.name}</p>
                  <p className="text-xs text-slate-400">
                    {inst.code} · {inst.city}
                  </p>
                </div>
                <StatusBadge status={inst.status} />
              </div>
            ))}
          </div>
        </SpotlightCard>
      </div>
    </div>
  );
};

export const InstitutionsPage: React.FC = () => {
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ name: '', code: '', address: '', city: 'Quezon City', email: '' });

  const { data, isLoading } = useQuery({
    queryKey: ['institutions'],
    queryFn: async () => (await api.get('/institutions')).data.data,
  });

  const createMutation = useMutation({
    mutationFn: async () => api.post('/institutions', form),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['institutions'] });
      setModalOpen(false);
      setForm({ name: '', code: '', address: '', city: 'Quezon City', email: '' });
      showToast('Institution created', 'success');
    },
    onError: () => showToast('Failed to create institution', 'error'),
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold">Institutions</h2>
          <p className="text-sm text-slate-400">Manage partner colleges and universities</p>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500"
        >
          <Plus className="h-4 w-4" /> Add Institution
        </button>
      </div>

      <DataTable
        isLoading={isLoading}
        data={data || []}
        columns={[
          { key: 'code', header: 'Code', render: (r: { code: string }) => <span className="font-mono font-semibold">{r.code}</span> },
          { key: 'name', header: 'Institution Name', render: (r: { name: string }) => r.name },
          { key: 'city', header: 'City', render: (r: { city: string }) => r.city },
          { key: 'email', header: 'Email', render: (r: { email: string }) => r.email },
          { key: 'status', header: 'Status', render: (r: { status: string }) => <StatusBadge status={r.status} /> },
        ]}
      />

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Register New Institution">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            createMutation.mutate();
          }}
          className="space-y-4"
        >
          <input
            required
            placeholder="Institution Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="glass-input w-full rounded-xl px-3.5 py-2 text-sm"
          />
          <input
            required
            placeholder="Short Code (e.g. BCP)"
            value={form.code}
            onChange={(e) => setForm({ ...form, code: e.target.value })}
            className="glass-input w-full rounded-xl px-3.5 py-2 text-sm"
          />
          <input
            required
            placeholder="Address"
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            className="glass-input w-full rounded-xl px-3.5 py-2 text-sm"
          />
          <input
            required
            type="email"
            placeholder="Official Email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="glass-input w-full rounded-xl px-3.5 py-2 text-sm"
          />
          <button
            type="submit"
            disabled={createMutation.isPending}
            className="w-full rounded-xl bg-blue-600 py-2.5 text-sm font-semibold text-white hover:bg-blue-500"
          >
            {createMutation.isPending ? 'Saving...' : 'Create Institution'}
          </button>
        </form>
      </Modal>
    </div>
  );
};

export const UsersManagementPage: React.FC = () => {
  const { data, isLoading } = useQuery({
    queryKey: ['users'],
    queryFn: async () => (await api.get('/users')).data.data,
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold">User Management</h2>
        <p className="text-sm text-slate-400">All platform accounts and role assignments</p>
      </div>
      <DataTable
        isLoading={isLoading}
        data={data || []}
        columns={[
          { key: 'name', header: 'Name', render: (u: { firstName: string; lastName: string }) => `${u.firstName} ${u.lastName}` },
          { key: 'email', header: 'Email', render: (u: { email: string }) => u.email },
          { key: 'role', header: 'Role', render: (u: { role: string }) => <StatusBadge status={u.role} /> },
          {
            key: 'inst',
            header: 'Institution',
            render: (u: { institutionId?: { name?: string } }) => u.institutionId?.name || 'Global Platform',
          },
          { key: 'status', header: 'Status', render: (u: { status: string }) => <StatusBadge status={u.status} /> },
        ]}
      />
    </div>
  );
};

export const RolesPermissionsPage: React.FC = () => {
  const { data } = useQuery({
    queryKey: ['roles-meta'],
    queryFn: async () => (await api.get('/users/meta/roles')).data.data,
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold">Roles & Permissions</h2>
        <p className="text-sm text-slate-400">Centralized RBAC permission matrix</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {(data?.roles || []).map((r: { _id: string; displayName: string; name: string; permissions: string[] }) => (
          <SpotlightCard key={r._id} className="p-5">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-display text-base font-semibold">{r.displayName}</h3>
              <span className="rounded-lg bg-blue-500/15 px-2.5 py-1 text-xs font-mono text-blue-400">{r.name}</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {r.permissions.map((p) => (
                <span key={p} className="rounded-md border border-slate-700/30 bg-slate-800/30 px-2 py-0.5 text-[11px] text-slate-300">
                  {p}
                </span>
              ))}
            </div>
          </SpotlightCard>
        ))}
      </div>
    </div>
  );
};

export const AuditLogsPage: React.FC = () => {
  const { data, isLoading } = useQuery({
    queryKey: ['audit-logs'],
    queryFn: async () => (await api.get('/reports/audit-logs')).data.data,
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold">System Audit Logs</h2>
        <p className="text-sm text-slate-400">Immutable record of security and administrative actions</p>
      </div>
      <DataTable
        isLoading={isLoading}
        data={data || []}
        columns={[
          { key: 'time', header: 'Timestamp', render: (l: { createdAt: string }) => new Date(l.createdAt).toLocaleString() },
          { key: 'module', header: 'Module', render: (l: { module: string }) => <StatusBadge status={l.module} /> },
          { key: 'action', header: 'Action', render: (l: { action: string }) => <span className="font-mono text-xs">{l.action}</span> },
          { key: 'actor', header: 'Actor', render: (l: { userEmail?: string; role?: string }) => l.userEmail || l.role || 'System' },
        ]}
      />
    </div>
  );
};
