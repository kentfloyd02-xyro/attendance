import React, { useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useAuth } from '@/app/providers/AuthProvider';
import { useToast } from '@/app/providers/ToastProvider';
import { SpotlightCard } from '@/components/spotlight/SpotlightCard';
import { DataTable } from '@/components/tables/DataTable';
import { StatusBadge } from '@/components/shared/StatusBadge';

export const ProfilePage: React.FC = () => {
  const { user, refreshUser } = useAuth();
  const { showToast } = useToast();
  const [firstName, setFirstName] = useState(user?.firstName || '');
  const [lastName, setLastName] = useState(user?.lastName || '');
  const [phone, setPhone] = useState(user?.phone || '');

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const { data: loginHistory } = useQuery({
    queryKey: ['login-history'],
    queryFn: async () => (await api.get('/auth/login-history')).data.data,
  });

  const profileMutation = useMutation({
    mutationFn: async () => api.patch('/auth/profile', { firstName, lastName, phone }),
    onSuccess: async () => {
      await refreshUser();
      showToast('Profile updated', 'success');
    },
  });

  const passwordMutation = useMutation({
    mutationFn: async () => api.post('/auth/change-password', { currentPassword, newPassword }),
    onSuccess: () => {
      setCurrentPassword('');
      setNewPassword('');
      showToast('Password changed successfully', 'success');
    },
    onError: (err: unknown) => {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Failed';
      showToast(msg, 'error');
    },
  });

  return (
    <div className="space-y-6">
      <h2 className="font-display text-2xl font-bold">Profile & Security</h2>
      <div className="grid gap-6 lg:grid-cols-2">
        <SpotlightCard className="p-6 space-y-4">
          <h3 className="font-display text-base font-semibold">Personal Information</h3>
          <div className="grid gap-3 sm:grid-cols-2">
            <input
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              placeholder="First Name"
              className="glass-input rounded-xl px-3.5 py-2 text-sm"
            />
            <input
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              placeholder="Last Name"
              className="glass-input rounded-xl px-3.5 py-2 text-sm"
            />
          </div>
          <input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Phone Number"
            className="glass-input w-full rounded-xl px-3.5 py-2 text-sm"
          />
          <button
            onClick={() => profileMutation.mutate()}
            className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500"
          >
            Save Profile
          </button>
        </SpotlightCard>

        <SpotlightCard className="p-6 space-y-4">
          <h3 className="font-display text-base font-semibold">Change Password</h3>
          <input
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            placeholder="Current Password"
            className="glass-input w-full rounded-xl px-3.5 py-2 text-sm"
          />
          <input
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="New Password (min 8 chars)"
            className="glass-input w-full rounded-xl px-3.5 py-2 text-sm"
          />
          <button
            onClick={() => passwordMutation.mutate()}
            className="rounded-xl bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-500"
          >
            Update Password
          </button>
        </SpotlightCard>
      </div>

      <div>
        <h3 className="mb-3 font-display text-base font-semibold">Recent Login History</h3>
        <DataTable
          data={loginHistory || []}
          columns={[
            { key: 'time', header: 'Time', render: (l: { createdAt: string }) => new Date(l.createdAt).toLocaleString() },
            { key: 'status', header: 'Status', render: (l: { status: string }) => <StatusBadge status={l.status} /> },
            { key: 'ip', header: 'IP Address', render: (l: { ipAddress?: string }) => l.ipAddress || '—' },
          ]}
        />
      </div>
    </div>
  );
};
