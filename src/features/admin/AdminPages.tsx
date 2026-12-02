import React, { useEffect, useRef, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Users,
  CheckCircle2,
  XCircle,
  Clock,
  FileCheck2,
  QrCode,
  Download,
  Award,
  Send,
  Radio,
  Play,
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { Html5Qrcode } from 'html5-qrcode';
import { api } from '@/lib/api';
import { StatCard } from '@/components/cards/StatCard';
import { SpotlightCard } from '@/components/spotlight/SpotlightCard';
import { DataTable } from '@/components/tables/DataTable';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { useToast } from '@/app/providers/ToastProvider';

export const AdminDashboard: React.FC = () => {
  const { data } = useQuery({
    queryKey: ['attendance-analytics'],
    queryFn: async () => (await api.get('/reports/analytics')).data.data,
  });

  const today = data?.today || { PRESENT: 0, LATE: 0, ABSENT: 0, EXCUSED: 0 };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold">Attendance Operations Dashboard</h2>
        <p className="text-sm text-slate-400">Real-time institutional attendance monitoring and daily operations</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard title="Total Students" value={data?.totalStudents ?? '—'} icon={Users} accent="blue" />
        <StatCard title="Present Today" value={today.PRESENT} icon={CheckCircle2} accent="emerald" />
        <StatCard title="Late Today" value={today.LATE} icon={Clock} accent="amber" />
        <StatCard title="Absent Today" value={today.ABSENT} icon={XCircle} accent="rose" />
        <StatCard title="Excused Today" value={today.EXCUSED} icon={FileCheck2} accent="violet" />
      </div>

      <SpotlightCard className="p-6">
        <h3 className="mb-4 font-display text-base font-semibold">Attendance Trend (Recent Sessions)</h3>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data?.trend || []}>
              <XAxis dataKey="date" stroke="#94a3b8" fontSize={12} />
              <YAxis stroke="#94a3b8" fontSize={12} allowDecimals={false} />
              <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px' }} />
              <Area type="monotone" dataKey="present" stroke="#10B981" fill="#10B98133" name="Present" />
              <Area type="monotone" dataKey="late" stroke="#F59E0B" fill="#F59E0B33" name="Late" />
              <Area type="monotone" dataKey="absent" stroke="#F43F5E" fill="#F43F5E33" name="Absent" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </SpotlightCard>
    </div>
  );
};

export const DailyAttendancePage: React.FC = () => {
  const [statusFilter, setStatusFilter] = useState('');
  const [dateFilter, setDateFilter] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['attendance-records', statusFilter, dateFilter],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (statusFilter) params.set('status', statusFilter);
      if (dateFilter) params.set('date', dateFilter);
      return (await api.get(`/attendance/records?${params.toString()}`)).data.data;
    },
  });

  const handleExport = (format: 'CSV' | 'XLSX') => {
    const baseUrl = import.meta.env.VITE_API_URL || '/api/v1';
    window.open(`${baseUrl}/reports/export?format=${format}`, '_blank');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold">Daily Attendance Records</h2>
          <p className="text-sm text-slate-400">Filter, inspect, and export student attendance logs</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="glass-input rounded-xl px-3 py-2 text-sm"
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="glass-input rounded-xl px-3 py-2 text-sm"
          >
            <option value="">All Statuses</option>
            <option value="PRESENT">PRESENT</option>
            <option value="LATE">LATE</option>
            <option value="ABSENT">ABSENT</option>
            <option value="EXCUSED">EXCUSED</option>
          </select>
          <button
            onClick={() => handleExport('CSV')}
            className="flex items-center gap-1.5 rounded-xl border border-slate-700/40 px-3.5 py-2 text-sm font-medium hover:border-blue-500/40"
          >
            <Download className="h-4 w-4" /> CSV
          </button>
          <button
            onClick={() => handleExport('XLSX')}
            className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-sm font-semibold text-white hover:bg-blue-500"
          >
            <Download className="h-4 w-4" /> Excel
          </button>
        </div>
      </div>

      <DataTable
        isLoading={isLoading}
        data={data || []}
        columns={[
          { key: 'date', header: 'Date', render: (r: { date: string }) => r.date },
          {
            key: 'student',
            header: 'Student',
            render: (r: { studentId?: { studentNumber?: string; userId?: { firstName?: string; lastName?: string } } }) =>
              `${r.studentId?.userId?.firstName || ''} ${r.studentId?.userId?.lastName || ''} (${r.studentId?.studentNumber || ''})`,
          },
          { key: 'sec', header: 'Section', render: (r: { sectionId?: { code?: string } }) => r.sectionId?.code || '—' },
          { key: 'sub', header: 'Subject', render: (r: { subjectId?: { code?: string } }) => r.subjectId?.code || '—' },
          {
            key: 'in',
            header: 'Time In',
            render: (r: { timeIn?: string }) => (r.timeIn ? new Date(r.timeIn).toLocaleTimeString() : '—'),
          },
          {
            key: 'out',
            header: 'Time Out',
            render: (r: { timeOut?: string }) => (r.timeOut ? new Date(r.timeOut).toLocaleTimeString() : '—'),
          },
          {
            key: 'status',
            header: 'Status',
            render: (r: { status: string; effectiveStatus?: string }) => (
              <StatusBadge status={r.effectiveStatus || r.status} />
            ),
          },
          { key: 'method', header: 'Method', render: (r: { method: string }) => <span className="text-xs font-mono text-slate-400">{r.method}</span> },
        ]}
      />
    </div>
  );
};

export const AttendanceSessionsPage: React.FC = () => {
  const { showToast } = useToast();
  const queryClient = useQueryClient();

  const { data: sessions, isLoading } = useQuery({
    queryKey: ['attendance-sessions'],
    queryFn: async () => (await api.get('/attendance/sessions')).data.data,
  });

  const absenceMutation = useMutation({
    mutationFn: async (sessionId: string) => api.post(`/attendance/sessions/${sessionId}/process-absences`),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['attendance-sessions'] });
      showToast(`Processed absences: ${res.data.data.markedAbsentCount} marked absent`, 'success');
    },
    onError: () => showToast('Failed to process absences', 'error'),
  });

  const statusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) =>
      api.patch(`/attendance/sessions/${id}/status`, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['attendance-sessions'] });
      showToast('Session status updated', 'success');
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold">Attendance Sessions</h2>
        <p className="text-sm text-slate-400">Manage active class sessions and trigger idempotent absence detection</p>
      </div>

      <DataTable
        isLoading={isLoading}
        data={sessions || []}
        columns={[
          { key: 'date', header: 'Date', render: (s: { date: string }) => s.date },
          { key: 'sub', header: 'Subject', render: (s: { subjectId?: { code?: string; name?: string } }) => `${s.subjectId?.code} · ${s.subjectId?.name}` },
          { key: 'sec', header: 'Section', render: (s: { sectionId?: { code?: string } }) => s.sectionId?.code || '—' },
          { key: 'teacher', header: 'Teacher', render: (s: { teacherId?: { userId?: { firstName?: string; lastName?: string } } }) => `${s.teacherId?.userId?.firstName || ''} ${s.teacherId?.userId?.lastName || ''}` },
          { key: 'status', header: 'Status', render: (s: { status: string }) => <StatusBadge status={s.status} /> },
          {
            key: 'actions',
            header: 'Actions',
            render: (s: { _id: string; status: string }) => (
              <div className="flex items-center gap-2">
                {s.status === 'OPEN' ? (
                  <button
                    onClick={() => statusMutation.mutate({ id: s._id, status: 'CLOSED' })}
                    className="rounded-lg border border-slate-700/40 px-2.5 py-1 text-xs hover:border-amber-500/40"
                  >
                    Close
                  </button>
                ) : (
                  <button
                    onClick={() => statusMutation.mutate({ id: s._id, status: 'OPEN' })}
                    className="rounded-lg border border-slate-700/40 px-2.5 py-1 text-xs hover:border-emerald-500/40"
                  >
                    Reopen
                  </button>
                )}
                <button
                  onClick={() => absenceMutation.mutate(s._id)}
                  className="flex items-center gap-1 rounded-lg bg-rose-500/15 px-2.5 py-1 text-xs font-medium text-rose-400 hover:bg-rose-500/25"
                >
                  <Play className="h-3 w-3" /> Run Absence Cutoff
                </button>
              </div>
            ),
          },
        ]}
      />
    </div>
  );
};

export const QrRfidScannerPage: React.FC = () => {
  const { showToast } = useToast();
  const queryClient = useQueryClient();
  const [selectedSession, setSelectedSession] = useState('');
  const [direction, setDirection] = useState<'TIME_IN' | 'TIME_OUT'>('TIME_IN');
  const [qrInput, setQrInput] = useState('');
  const [cameraActive, setCameraActive] = useState(false);
  const [lastScanResult, setLastScanResult] = useState<{ ok: boolean; message: string } | null>(null);
  const scannerRef = useRef<Html5Qrcode | null>(null);

  const { data: sessions } = useQuery({
    queryKey: ['open-sessions'],
    queryFn: async () => (await api.get('/attendance/sessions?status=OPEN')).data.data,
  });

  const { data: deviceData } = useQuery({
    queryKey: ['scanning-devices'],
    queryFn: async () => (await api.get('/attendance/scanning/devices')).data.data,
  });

  useEffect(() => {
    if (sessions?.length && !selectedSession) {
      setSelectedSession(sessions[0]._id);
    }
  }, [sessions, selectedSession]);

  const scanMutation = useMutation({
    mutationFn: async (identifier: string) =>
      api.post('/attendance/scanning/qr', {
        sessionId: selectedSession,
        identifier,
        direction,
      }),
    onSuccess: (res) => {
      const msg = res.data.message || 'Scan recorded';
      setLastScanResult({ ok: true, message: msg });
      setQrInput('');
      queryClient.invalidateQueries({ queryKey: ['scanning-devices'] });
      showToast(msg, 'success');
    },
    onError: (err: unknown) => {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Scan rejected';
      setLastScanResult({ ok: false, message: msg });
      showToast(msg, 'error');
    },
  });

  const toggleCamera = async () => {
    if (cameraActive) {
      await scannerRef.current?.stop().catch(() => {});
      setCameraActive(false);
      return;
    }
    try {
      const qr = new Html5Qrcode('qr-reader-region');
      scannerRef.current = qr;
      await qr.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 220, height: 220 } },
        (decodedText) => {
          if (selectedSession && !scanMutation.isPending) {
            scanMutation.mutate(decodedText);
          }
        },
        () => {}
      );
      setCameraActive(true);
    } catch {
      showToast('Camera unavailable or permission denied. Use manual QR token input below.', 'error');
    }
  };

  useEffect(() => {
    return () => {
      scannerRef.current?.stop().catch(() => {});
    };
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold">QR & RFID Attendance Scanner</h2>
        <p className="text-sm text-slate-400">Live browser QR scanning and hardware-ready RFID adapter status</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <SpotlightCard className="p-6 space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs text-slate-400">Active Session</label>
              <select
                value={selectedSession}
                onChange={(e) => setSelectedSession(e.target.value)}
                className="glass-input w-full rounded-xl px-3 py-2 text-sm"
              >
                {(sessions || []).map((s: { _id: string; subjectId?: { code?: string }; sectionId?: { code?: string } }) => (
                  <option key={s._id} value={s._id}>
                    {s.subjectId?.code} · {s.sectionId?.code}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-400">Scan Direction</label>
              <select
                value={direction}
                onChange={(e) => setDirection(e.target.value as 'TIME_IN' | 'TIME_OUT')}
                className="glass-input w-full rounded-xl px-3 py-2 text-sm"
              >
                <option value="TIME_IN">TIME IN</option>
                <option value="TIME_OUT">TIME OUT</option>
              </select>
            </div>
          </div>

          <div
            id="qr-reader-region"
            className="flex min-h-[220px] items-center justify-center rounded-2xl border border-dashed border-slate-700/50 bg-slate-950/40"
          >
            {!cameraActive && (
              <div className="text-center text-xs text-slate-400">
                <QrCode className="mx-auto mb-2 h-10 w-10 text-blue-400 opacity-70" />
                <p>Camera preview inactive</p>
              </div>
            )}
          </div>

          <button
            onClick={toggleCamera}
            className="w-full rounded-xl border border-blue-500/40 bg-blue-500/15 py-2.5 text-sm font-semibold text-blue-400 hover:bg-blue-500/25"
          >
            {cameraActive ? 'Stop Camera Scanner' : 'Activate Camera QR Scanner'}
          </button>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (qrInput.trim() && selectedSession) scanMutation.mutate(qrInput.trim());
            }}
            className="flex gap-2 pt-2"
          >
            <input
              value={qrInput}
              onChange={(e) => setQrInput(e.target.value)}
              placeholder="Or enter Student QR Token (e.g. BCP-QR-2026-0003)"
              className="glass-input flex-1 rounded-xl px-3.5 py-2 text-sm"
            />
            <button
              type="submit"
              disabled={!selectedSession || scanMutation.isPending}
              className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
            >
              Submit
            </button>
          </form>

          {lastScanResult && (
            <div
              className={`rounded-xl border p-3 text-sm ${
                lastScanResult.ok
                  ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                  : 'border-rose-500/30 bg-rose-500/10 text-rose-300'
              }`}
            >
              {lastScanResult.message}
            </div>
          )}
        </SpotlightCard>

        <div className="space-y-6">
          <SpotlightCard className="p-6 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-semibold">RFID Hardware Adapter Status</h3>
              <Radio className="h-4 w-4 text-slate-400" />
            </div>
            {(deviceData?.rfidStatus || []).map((r: { deviceCode: string; name: string; status: string; message: string }) => (
              <div key={r.deviceCode} className="rounded-xl border border-slate-700/25 p-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold">{r.name}</span>
                  <StatusBadge status={r.status} />
                </div>
                <p className="mt-1 text-xs text-slate-400">{r.message}</p>
              </div>
            ))}
          </SpotlightCard>

          <SpotlightCard className="p-6">
            <h3 className="mb-3 font-display text-base font-semibold">Recent Scanner Activity</h3>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {(deviceData?.recentEvents || []).map((ev: { _id: string; eventType: string; resultStatus: string; message?: string; occurredAt: string }) => (
                <div key={ev._id} className="flex items-center justify-between rounded-xl border border-slate-700/20 px-3 py-2 text-xs">
                  <div>
                    <span className="font-semibold">{ev.eventType}</span> ·{' '}
                    <span className="text-slate-400">{ev.message}</span>
                  </div>
                  <StatusBadge status={ev.resultStatus} />
                </div>
              ))}
            </div>
          </SpotlightCard>
        </div>
      </div>
    </div>
  );
};

export const ManualAttendancePage: React.FC = () => {
  const { showToast } = useToast();
  const queryClient = useQueryClient();
  const [sessionId, setSessionId] = useState('');
  const [studentId, setStudentId] = useState('');
  const [status, setStatus] = useState<'PRESENT' | 'LATE' | 'ABSENT' | 'EXCUSED'>('PRESENT');
  const [reason, setReason] = useState('');

  const { data: sessions } = useQuery({
    queryKey: ['attendance-sessions'],
    queryFn: async () => (await api.get('/attendance/sessions')).data.data,
  });

  const { data: students } = useQuery({
    queryKey: ['students'],
    queryFn: async () => (await api.get('/people/students')).data.data,
  });

  const { data: corrections } = useQuery({
    queryKey: ['attendance-corrections'],
    queryFn: async () => (await api.get('/attendance/corrections')).data.data,
  });

  const saveMutation = useMutation({
    mutationFn: async () =>
      api.post('/attendance/manual', { sessionId, studentId, status, reason }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['attendance-corrections'] });
      showToast('Manual attendance recorded with audit log', 'success');
      setReason('');
    },
    onError: (err: unknown) => {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Error saving';
      showToast(msg, 'error');
    },
  });

  return (
    <div className="space-y-6">
      <h2 className="font-display text-2xl font-bold">Manual Attendance & Corrections</h2>

      <SpotlightCard className="p-6">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            saveMutation.mutate();
          }}
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
        >
          <select
            required
            value={sessionId}
            onChange={(e) => setSessionId(e.target.value)}
            className="glass-input rounded-xl px-3 py-2 text-sm"
          >
            <option value="">Select Session</option>
            {(sessions || []).map((s: { _id: string; date: string; subjectId?: { code?: string } }) => (
              <option key={s._id} value={s._id}>
                {s.date} · {s.subjectId?.code}
              </option>
            ))}
          </select>

          <select
            required
            value={studentId}
            onChange={(e) => setStudentId(e.target.value)}
            className="glass-input rounded-xl px-3 py-2 text-sm"
          >
            <option value="">Select Student</option>
            {(students || []).map((st: { _id: string; studentNumber: string; userId?: { firstName?: string; lastName?: string } }) => (
              <option key={st._id} value={st._id}>
                {st.userId?.firstName} {st.userId?.lastName} ({st.studentNumber})
              </option>
            ))}
          </select>

          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as 'PRESENT' | 'LATE' | 'ABSENT' | 'EXCUSED')}
            className="glass-input rounded-xl px-3 py-2 text-sm"
          >
            <option value="PRESENT">PRESENT</option>
            <option value="LATE">LATE</option>
            <option value="ABSENT">ABSENT</option>
            <option value="EXCUSED">EXCUSED</option>
          </select>

          <input
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Reason (required for updates)"
            className="glass-input rounded-xl px-3 py-2 text-sm"
          />

          <button
            type="submit"
            disabled={saveMutation.isPending}
            className="sm:col-span-2 lg:col-span-4 rounded-xl bg-blue-600 py-2.5 text-sm font-semibold text-white hover:bg-blue-500"
          >
            Save Manual Attendance
          </button>
        </form>
      </SpotlightCard>

      <div>
        <h3 className="mb-3 font-display text-base font-semibold">Correction History (Preserved Audit Trail)</h3>
        <DataTable
          data={corrections || []}
          columns={[
            { key: 'time', header: 'Corrected At', render: (c: { correctedAt: string }) => new Date(c.correctedAt).toLocaleString() },
            { key: 'stu', header: 'Student', render: (c: { studentId?: { userId?: { firstName?: string; lastName?: string } } }) => `${c.studentId?.userId?.firstName || ''} ${c.studentId?.userId?.lastName || ''}` },
            { key: 'prev', header: 'Previous', render: (c: { previousStatus: string }) => <StatusBadge status={c.previousStatus} /> },
            { key: 'new', header: 'Updated', render: (c: { newStatus: string }) => <StatusBadge status={c.newStatus} /> },
            { key: 'reason', header: 'Reason', render: (c: { reason: string }) => c.reason },
          ]}
        />
      </div>
    </div>
  );
};

export const TeacherAttendancePage: React.FC = () => {
  const { data, isLoading } = useQuery({
    queryKey: ['teacher-attendance'],
    queryFn: async () => (await api.get('/attendance/teacher-attendance')).data.data,
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold">Teacher Attendance</h2>
        <p className="text-sm text-slate-400">Tracked separately from student attendance records</p>
      </div>
      <DataTable
        isLoading={isLoading}
        data={data || []}
        columns={[
          { key: 'date', header: 'Date', render: (r: { date: string }) => r.date },
          { key: 'teacher', header: 'Instructor', render: (r: { teacherId?: { userId?: { firstName?: string; lastName?: string } } }) => `${r.teacherId?.userId?.firstName || ''} ${r.teacherId?.userId?.lastName || ''}` },
          { key: 'dept', header: 'Department', render: (r: { teacherId?: { departmentId?: { code?: string } } }) => r.teacherId?.departmentId?.code || '—' },
          { key: 'status', header: 'Status', render: (r: { status: string }) => <StatusBadge status={r.status} /> },
        ]}
      />
    </div>
  );
};

export const ExcuseSlipsReviewPage: React.FC = () => {
  const { showToast } = useToast();
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['excuse-slips'],
    queryFn: async () => (await api.get('/excuses')).data.data,
  });

  const reviewMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: 'APPROVED' | 'REJECTED' }) =>
      api.patch(`/excuses/${id}/review`, { status, reviewRemarks: `Reviewed as ${status}` }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['excuse-slips'] });
      showToast('Excuse slip updated', 'success');
    },
  });

  return (
    <div className="space-y-6">
      <h2 className="font-display text-2xl font-bold">Excuse Slips Review</h2>
      <DataTable
        isLoading={isLoading}
        data={data || []}
        columns={[
          { key: 'date', header: 'Date', render: (e: { date: string }) => e.date },
          { key: 'student', header: 'Student', render: (e: { studentId?: { userId?: { firstName?: string; lastName?: string } } }) => `${e.studentId?.userId?.firstName || ''} ${e.studentId?.userId?.lastName || ''}` },
          { key: 'sub', header: 'Subject', render: (e: { subjectId?: { code?: string } }) => e.subjectId?.code || '—' },
          { key: 'reason', header: 'Reason', render: (e: { reason: string }) => e.reason },
          { key: 'status', header: 'Status', render: (e: { status: string }) => <StatusBadge status={e.status} /> },
          {
            key: 'actions',
            header: 'Actions',
            render: (e: { _id: string; status: string }) =>
              e.status === 'PENDING' ? (
                <div className="flex gap-2">
                  <button
                    onClick={() => reviewMutation.mutate({ id: e._id, status: 'APPROVED' })}
                    className="rounded-lg bg-emerald-500/15 px-2.5 py-1 text-xs font-semibold text-emerald-400 hover:bg-emerald-500/25"
                  >
                    Approve
                  </button>
                  <button
                    onClick={() => reviewMutation.mutate({ id: e._id, status: 'REJECTED' })}
                    className="rounded-lg bg-rose-500/15 px-2.5 py-1 text-xs font-semibold text-rose-400 hover:bg-rose-500/25"
                  >
                    Reject
                  </button>
                </div>
              ) : (
                <span className="text-xs text-slate-400">Reviewed</span>
              ),
          },
        ]}
      />
    </div>
  );
};

export const ParentNotificationsPage: React.FC = () => {
  const { showToast } = useToast();
  const queryClient = useQueryClient();

  const { data: guardians } = useQuery({
    queryKey: ['guardians'],
    queryFn: async () => (await api.get('/notifications/guardians')).data.data,
  });

  const { data: deliveries } = useQuery({
    queryKey: ['deliveries'],
    queryFn: async () => (await api.get('/notifications/deliveries')).data.data,
  });

  const sendMutation = useMutation({
    mutationFn: async (payload: { guardianId: string; studentId: string; channel: 'EMAIL' | 'SMS' }) =>
      api.post('/notifications/parent-dispatch', {
        ...payload,
        subject: 'ATTENDIFY Attendance Alert',
        body: 'This is an automated attendance notice from Bestlink College of the Philippines.',
      }),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['deliveries'] });
      showToast(res.data.message, 'info');
    },
  });

  return (
    <div className="space-y-6">
      <h2 className="font-display text-2xl font-bold">Parent & Guardian Notifications</h2>
      <DataTable
        data={guardians || []}
        columns={[
          { key: 'stu', header: 'Student', render: (g: { studentId?: { userId?: { firstName?: string; lastName?: string } } }) => `${g.studentId?.userId?.firstName || ''} ${g.studentId?.userId?.lastName || ''}` },
          { key: 'guard', header: 'Guardian', render: (g: { guardianId?: { fullName?: string } }) => g.guardianId?.fullName || '—' },
          { key: 'email', header: 'Email', render: (g: { guardianId?: { email?: string } }) => g.guardianId?.email || '—' },
          {
            key: 'send',
            header: 'Dispatch',
            render: (g: { guardianId?: { _id: string }; studentId?: { _id: string } }) => (
              <button
                onClick={() =>
                  g.guardianId &&
                  g.studentId &&
                  sendMutation.mutate({ guardianId: g.guardianId._id, studentId: g.studentId._id, channel: 'EMAIL' })
                }
                className="flex items-center gap-1 rounded-lg bg-blue-500/15 px-3 py-1 text-xs font-medium text-blue-400 hover:bg-blue-500/25"
              >
                <Send className="h-3 w-3" /> Send Email
              </button>
            ),
          },
        ]}
      />

      <div>
        <h3 className="mb-3 font-display text-base font-semibold">Delivery History</h3>
        <DataTable
          data={deliveries || []}
          columns={[
            { key: 'channel', header: 'Channel', render: (d: { channel: string }) => d.channel },
            { key: 'to', header: 'Recipient', render: (d: { recipientAddress: string }) => d.recipientAddress },
            { key: 'status', header: 'Status', render: (d: { status: string }) => <StatusBadge status={d.status} /> },
            { key: 'resp', header: 'Provider Note', render: (d: { providerResponse?: string }) => <span className="text-xs text-slate-400">{d.providerResponse || '—'}</span> },
          ]}
        />
      </div>
    </div>
  );
};

export const ReportsAndAwardsPage: React.FC = () => {
  const { showToast } = useToast();
  const queryClient = useQueryClient();

  const { data } = useQuery({
    queryKey: ['awards'],
    queryFn: async () => (await api.get('/reports/awards')).data.data,
  });

  const evalMutation = useMutation({
    mutationFn: async (awardTypeId: string) => api.post('/reports/awards/evaluate', { awardTypeId }),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['awards'] });
      showToast(`Evaluated awards: ${res.data.data.issuedCount} issued`, 'success');
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold">Reports & Perfect Attendance Awards</h2>
          <p className="text-sm text-slate-400">Evaluate institutional award eligibility and export attendance data</p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {(data?.awardTypes || []).map((at: { _id: string; name: string; description: string; minAttendanceRate: number }) => (
          <SpotlightCard key={at._id} className="p-5 flex items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <Award className="h-5 w-5 text-amber-400" />
                <h3 className="font-display text-base font-semibold">{at.name}</h3>
              </div>
              <p className="mt-1 text-xs text-slate-400">{at.description} (Min: {at.minAttendanceRate}%)</p>
            </div>
            <button
              onClick={() => evalMutation.mutate(at._id)}
              className="shrink-0 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-500"
            >
              Evaluate & Issue
            </button>
          </SpotlightCard>
        ))}
      </div>

      <DataTable
        data={data?.awards || []}
        columns={[
          { key: 'student', header: 'Student', render: (a: { studentId?: { userId?: { firstName?: string; lastName?: string } } }) => `${a.studentId?.userId?.firstName || ''} ${a.studentId?.userId?.lastName || ''}` },
          { key: 'award', header: 'Award', render: (a: { awardTypeId?: { name?: string } }) => a.awardTypeId?.name || '—' },
          { key: 'period', header: 'Period', render: (a: { periodKey: string }) => a.periodKey },
          { key: 'rate', header: 'Attendance Rate', render: (a: { attendanceRate: number }) => `${a.attendanceRate}%` },
        ]}
      />
    </div>
  );
};
