import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, Clock, XCircle, FileCheck2, Award, Upload, QrCode } from 'lucide-react';
import { api } from '@/lib/api';
import { StatCard } from '@/components/cards/StatCard';
import { SpotlightCard } from '@/components/spotlight/SpotlightCard';
import { DataTable } from '@/components/tables/DataTable';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { useToast } from '@/app/providers/ToastProvider';

export const StudentDashboard: React.FC = () => {
  const { data: studentProfile } = useQuery({
    queryKey: ['student-me'],
    queryFn: async () => (await api.get('/people/students/me')).data.data,
  });

  const { data: attendance } = useQuery({
    queryKey: ['student-my-records'],
    queryFn: async () => (await api.get('/attendance/my-records')).data.data,
  });

  const stats = attendance?.stats || { present: 0, late: 0, absent: 0, excused: 0, overallPercentage: 100 };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold">My Attendance Overview</h2>
          <p className="text-sm text-slate-400">
            {studentProfile?.programId?.code} · Section {studentProfile?.sectionId?.code} · Student No.{' '}
            {studentProfile?.studentNumber}
          </p>
        </div>
        {studentProfile?.qrCodeToken && (
          <div className="glass-panel flex items-center gap-2 rounded-xl px-4 py-2 text-xs">
            <QrCode className="h-4 w-4 text-blue-400" />
            <span>QR ID:</span>
            <span className="font-mono font-semibold text-blue-400">{studentProfile.qrCodeToken}</span>
          </div>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard title="Attendance Rate" value={`${stats.overallPercentage}%`} icon={Award} accent="blue" />
        <StatCard title="Present" value={stats.present} icon={CheckCircle2} accent="emerald" />
        <StatCard title="Late" value={stats.late} icon={Clock} accent="amber" />
        <StatCard title="Absent" value={stats.absent} icon={XCircle} accent="rose" />
        <StatCard title="Excused" value={stats.excused} icon={FileCheck2} accent="violet" />
      </div>

      <SpotlightCard className="p-6">
        <h3 className="mb-3 font-display text-base font-semibold">Today’s Session Breakdown</h3>
        <div className="grid gap-4 sm:grid-cols-4 text-sm">
          <div className="rounded-xl border border-slate-700/25 p-3">
            <p className="text-xs text-slate-400">Total Sessions Today</p>
            <p className="mt-1 text-xl font-bold">{attendance?.dailySummary?.totalSessions ?? 0}</p>
          </div>
          <div className="rounded-xl border border-slate-700/25 p-3">
            <p className="text-xs text-slate-400">Completed</p>
            <p className="mt-1 text-xl font-bold text-emerald-400">
              {attendance?.dailySummary?.completedSessions ?? 0}
            </p>
          </div>
          <div className="rounded-xl border border-slate-700/25 p-3">
            <p className="text-xs text-slate-400">Pending</p>
            <p className="mt-1 text-xl font-bold text-amber-400">
              {attendance?.dailySummary?.pendingSessions ?? 0}
            </p>
          </div>
          <div className="rounded-xl border border-slate-700/25 p-3">
            <p className="text-xs text-slate-400">Upcoming (Not Absent)</p>
            <p className="mt-1 text-xl font-bold text-blue-400">
              {attendance?.dailySummary?.upcomingSessions ?? 0}
            </p>
          </div>
        </div>
      </SpotlightCard>
    </div>
  );
};

export const StudentHistoryPage: React.FC = () => {
  const { data, isLoading } = useQuery({
    queryKey: ['student-my-records'],
    queryFn: async () => (await api.get('/attendance/my-records')).data.data,
  });

  return (
    <div className="space-y-6">
      <h2 className="font-display text-2xl font-bold">My Attendance History</h2>
      <DataTable
        isLoading={isLoading}
        data={data?.records || []}
        columns={[
          { key: 'date', header: 'Date', render: (r: { date: string }) => r.date },
          { key: 'sub', header: 'Subject', render: (r: { subjectId?: { code?: string; name?: string } }) => `${r.subjectId?.code} · ${r.subjectId?.name}` },
          { key: 'teacher', header: 'Instructor', render: (r: { teacherId?: { userId?: { firstName?: string; lastName?: string } } }) => `${r.teacherId?.userId?.firstName || ''} ${r.teacherId?.userId?.lastName || ''}` },
          { key: 'in', header: 'Time In', render: (r: { timeIn?: string }) => (r.timeIn ? new Date(r.timeIn).toLocaleTimeString() : '—') },
          { key: 'out', header: 'Time Out', render: (r: { timeOut?: string }) => (r.timeOut ? new Date(r.timeOut).toLocaleTimeString() : '—') },
          { key: 'status', header: 'Status', render: (r: { status: string; effectiveStatus?: string }) => <StatusBadge status={r.effectiveStatus || r.status} /> },
          { key: 'remarks', header: 'Remarks', render: (r: { remarks?: string }) => r.remarks || '—' },
        ]}
      />
    </div>
  );
};

export const StudentCalendarPage: React.FC = () => {
  const { data } = useQuery({
    queryKey: ['student-my-records'],
    queryFn: async () => (await api.get('/attendance/my-records')).data.data,
  });

  const recordsByDate = new Map<string, string>();
  for (const r of data?.records || []) {
    recordsByDate.set(r.date, r.effectiveStatus || r.status);
  }

  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const days = Array.from({ length: daysInMonth }, (_, i) => {
    const dayNum = i + 1;
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
    return { dayNum, dateStr, status: recordsByDate.get(dateStr) };
  });

  return (
    <div className="space-y-6">
      <h2 className="font-display text-2xl font-bold">Attendance Calendar</h2>
      <SpotlightCard className="p-6">
        <div className="grid grid-cols-7 gap-2 text-center text-xs">
          {days.map((d) => (
            <div
              key={d.dateStr}
              className={`rounded-xl border p-3 ${
                d.status === 'PRESENT'
                  ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                  : d.status === 'LATE'
                    ? 'border-amber-500/40 bg-amber-500/15 text-amber-300'
                    : d.status === 'ABSENT'
                      ? 'border-rose-500/40 bg-rose-500/15 text-rose-300'
                      : d.status === 'EXCUSED'
                        ? 'border-violet-500/40 bg-violet-500/15 text-violet-300'
                        : 'border-slate-700/25 text-slate-400'
              }`}
            >
              <div className="font-bold">{d.dayNum}</div>
              <div className="mt-1 text-[10px]">{d.status || '—'}</div>
            </div>
          ))}
        </div>
      </SpotlightCard>
    </div>
  );
};

export const StudentExcusesPage: React.FC = () => {
  const { showToast } = useToast();
  const queryClient = useQueryClient();
  const [subjectId, setSubjectId] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [reason, setReason] = useState('');
  const [description, setDescription] = useState('');
  const [file, setFile] = useState<File | null>(null);

  const { data: enrollments } = useQuery({
    queryKey: ['my-enrollments'],
    queryFn: async () => (await api.get('/people/enrollments')).data.data,
  });

  const { data: excuses } = useQuery({
    queryKey: ['my-excuses'],
    queryFn: async () => (await api.get('/excuses')).data.data,
  });

  const submitMutation = useMutation({
    mutationFn: async () => {
      const formData = new FormData();
      formData.append('subjectId', subjectId);
      formData.append('date', date);
      formData.append('reason', reason);
      formData.append('description', description);
      if (file) formData.append('document', file);
      return api.post('/excuses', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-excuses'] });
      setReason('');
      setDescription('');
      setFile(null);
      showToast('Excuse slip submitted for review', 'success');
    },
    onError: () => showToast('Failed to submit excuse slip', 'error'),
  });

  return (
    <div className="space-y-6">
      <h2 className="font-display text-2xl font-bold">Submit & Track Excuse Slips</h2>

      <SpotlightCard className="p-6">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submitMutation.mutate();
          }}
          className="grid gap-4 sm:grid-cols-2"
        >
          <select
            required
            value={subjectId}
            onChange={(e) => setSubjectId(e.target.value)}
            className="glass-input rounded-xl px-3.5 py-2 text-sm"
          >
            <option value="">Select Enrolled Subject</option>
            {(enrollments || []).map((en: { _id: string; subjectId: { _id: string; code: string; name: string } }) => (
              <option key={en._id} value={en.subjectId._id}>
                {en.subjectId.code} · {en.subjectId.name}
              </option>
            ))}
          </select>

          <input
            type="date"
            required
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="glass-input rounded-xl px-3.5 py-2 text-sm"
          />

          <input
            required
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Reason (e.g. Medical Appointment)"
            className="glass-input rounded-xl px-3.5 py-2 text-sm sm:col-span-2"
          />

          <textarea
            required
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Detailed explanation..."
            className="glass-input rounded-xl px-3.5 py-2 text-sm sm:col-span-2"
          />

          <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-slate-700/50 px-4 py-3 text-xs text-slate-400 sm:col-span-2">
            <Upload className="h-4 w-4 text-blue-400" />
            <span>{file ? file.name : 'Upload supporting document (PDF, JPG, PNG — max 5MB)'}</span>
            <input
              type="file"
              accept=".pdf,.jpg,.jpeg,.png,.webp"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="hidden"
            />
          </label>

          <button
            type="submit"
            disabled={submitMutation.isPending}
            className="sm:col-span-2 rounded-xl bg-blue-600 py-2.5 text-sm font-semibold text-white hover:bg-blue-500"
          >
            {submitMutation.isPending ? 'Submitting...' : 'Submit Excuse Slip'}
          </button>
        </form>
      </SpotlightCard>

      <DataTable
        data={excuses || []}
        columns={[
          { key: 'date', header: 'Date', render: (e: { date: string }) => e.date },
          { key: 'sub', header: 'Subject', render: (e: { subjectId?: { code?: string } }) => e.subjectId?.code || '—' },
          { key: 'reason', header: 'Reason', render: (e: { reason: string }) => e.reason },
          { key: 'status', header: 'Status', render: (e: { status: string }) => <StatusBadge status={e.status} /> },
          { key: 'remarks', header: 'Reviewer Remarks', render: (e: { reviewRemarks?: string }) => e.reviewRemarks || '—' },
        ]}
      />
    </div>
  );
};

export const StudentAwardsPage: React.FC = () => {
  const { data } = useQuery({
    queryKey: ['my-awards'],
    queryFn: async () => (await api.get('/reports/awards')).data.data,
  });

  return (
    <div className="space-y-6">
      <h2 className="font-display text-2xl font-bold">Perfect Attendance Progress & Awards</h2>
      <DataTable
        data={data?.awards || []}
        emptyMessage="No awards earned yet. Maintain 100% attendance to qualify!"
        columns={[
          { key: 'award', header: 'Award Title', render: (a: { awardTypeId?: { name?: string } }) => a.awardTypeId?.name || '—' },
          { key: 'period', header: 'Period', render: (a: { periodKey: string }) => a.periodKey },
          { key: 'rate', header: 'Rate', render: (a: { attendanceRate: number }) => `${a.attendanceRate}%` },
        ]}
      />
    </div>
  );
};
