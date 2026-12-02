import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { BookOpen, Calendar, Clock, Users, Download } from 'lucide-react';
import { api } from '@/lib/api';
import { StatCard } from '@/components/cards/StatCard';
import { SpotlightCard } from '@/components/spotlight/SpotlightCard';
import { DataTable } from '@/components/tables/DataTable';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { useToast } from '@/app/providers/ToastProvider';

export const TeacherDashboard: React.FC = () => {
  const { data: schedules } = useQuery({
    queryKey: ['teacher-schedules'],
    queryFn: async () => (await api.get('/people/schedules')).data.data,
  });

  const { data: sessions } = useQuery({
    queryKey: ['teacher-sessions'],
    queryFn: async () => (await api.get('/attendance/sessions')).data.data,
  });

  const { data: students } = useQuery({
    queryKey: ['teacher-students'],
    queryFn: async () => (await api.get('/people/students')).data.data,
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold">Teacher Classroom Dashboard</h2>
        <p className="text-sm text-slate-400">Assigned subjects, class schedules, and attendance sessions</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Assigned Classes" value={schedules?.length ?? '—'} icon={BookOpen} accent="blue" />
        <StatCard title="Assigned Students" value={students?.length ?? '—'} icon={Users} accent="violet" />
        <StatCard title="Total Sessions" value={sessions?.length ?? '—'} icon={Clock} accent="emerald" />
        <StatCard
          title="Open Sessions"
          value={(sessions || []).filter((s: { status: string }) => s.status === 'OPEN').length}
          icon={Calendar}
          accent="amber"
        />
      </div>

      <SpotlightCard className="p-6">
        <h3 className="mb-4 font-display text-base font-semibold">My Assigned Class Schedule</h3>
        <div className="grid gap-3 md:grid-cols-2">
          {(schedules || []).map((sc: { _id: string; dayOfWeek: string; startTime: string; endTime: string; subjectId?: { code?: string; name?: string }; sectionId?: { code?: string }; roomId?: { code?: string } }) => (
            <div key={sc._id} className="rounded-xl border border-slate-700/25 p-4 flex items-center justify-between">
              <div>
                <p className="font-semibold text-sm">
                  {sc.subjectId?.code} · {sc.subjectId?.name}
                </p>
                <p className="text-xs text-slate-400 mt-1">
                  Section {sc.sectionId?.code} · Room {sc.roomId?.code}
                </p>
              </div>
              <div className="text-right">
                <StatusBadge status={sc.dayOfWeek} />
                <p className="mt-1 text-xs text-slate-400">
                  {sc.startTime} - {sc.endTime}
                </p>
              </div>
            </div>
          ))}
        </div>
      </SpotlightCard>
    </div>
  );
};

export const TeacherClassAttendancePage: React.FC = () => {
  const { showToast } = useToast();
  const queryClient = useQueryClient();
  const [selectedSession, setSelectedSession] = useState('');

  const { data: sessions } = useQuery({
    queryKey: ['teacher-sessions'],
    queryFn: async () => (await api.get('/attendance/sessions')).data.data,
  });

  const activeSessionId = selectedSession || sessions?.[0]?._id || '';

  const { data: rosterData, isLoading } = useQuery({
    queryKey: ['session-roster', activeSessionId],
    queryFn: async () => (await api.get(`/attendance/sessions/${activeSessionId}/roster`)).data.data,
    enabled: Boolean(activeSessionId),
  });

  const markMutation = useMutation({
    mutationFn: async (payload: { studentId: string; status: string; hasRecord: boolean }) =>
      api.post('/attendance/manual', {
        sessionId: activeSessionId,
        studentId: payload.studentId,
        status: payload.status,
        ...(payload.hasRecord ? { reason: 'Teacher class roster update' } : {}),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['session-roster', activeSessionId] });
      showToast('Attendance updated', 'success');
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold">Class Attendance Roster</h2>
          <p className="text-sm text-slate-400">Mark or update attendance for your assigned class sessions</p>
        </div>
        <select
          value={activeSessionId}
          onChange={(e) => setSelectedSession(e.target.value)}
          className="glass-input rounded-xl px-3.5 py-2 text-sm"
        >
          {(sessions || []).map((s: { _id: string; date: string; subjectId?: { code?: string }; sectionId?: { code?: string } }) => (
            <option key={s._id} value={s._id}>
              {s.date} · {s.subjectId?.code} ({s.sectionId?.code})
            </option>
          ))}
        </select>
      </div>

      <DataTable
        isLoading={isLoading}
        data={rosterData?.roster || []}
        columns={[
          { key: 'no', header: 'Student No.', render: (r: { student: { studentNumber: string } }) => <span className="font-mono">{r.student.studentNumber}</span> },
          {
            key: 'name',
            header: 'Student Name',
            render: (r: { student: { userId?: { firstName?: string; lastName?: string } } }) =>
              `${r.student.userId?.firstName || ''} ${r.student.userId?.lastName || ''}`,
          },
          {
            key: 'status',
            header: 'Current Status',
            render: (r: { record: { status: string; effectiveStatus?: string } | null }) =>
              r.record ? <StatusBadge status={r.record.effectiveStatus || r.record.status} /> : <StatusBadge status="PENDING" />,
          },
          {
            key: 'mark',
            header: 'Quick Mark',
            render: (r: { student: { _id: string }; record: unknown }) => (
              <div className="flex gap-1.5">
                {(['PRESENT', 'LATE', 'ABSENT'] as const).map((st) => (
                  <button
                    key={st}
                    onClick={() =>
                      markMutation.mutate({ studentId: r.student._id, status: st, hasRecord: Boolean(r.record) })
                    }
                    className="rounded-lg border border-slate-700/40 px-2.5 py-1 text-xs font-medium hover:border-blue-500/40"
                  >
                    {st}
                  </button>
                ))}
              </div>
            ),
          },
        ]}
      />
    </div>
  );
};

export const TeacherReportsPage: React.FC = () => {
  const handleExport = (format: 'CSV' | 'XLSX') => {
    const baseUrl = import.meta.env.VITE_API_URL || '/api/v1';
    window.open(`${baseUrl}/reports/export?format=${format}`, '_blank');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold">Subject Attendance Reports</h2>
          <p className="text-sm text-slate-400">Export attendance reports for your assigned subjects</p>
        </div>
        <button
          onClick={() => handleExport('CSV')}
          className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500"
        >
          <Download className="h-4 w-4" /> Export Subject CSV
        </button>
      </div>
    </div>
  );
};
