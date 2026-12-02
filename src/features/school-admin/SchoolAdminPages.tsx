import React, { useEffect, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { GraduationCap, Users, Building2, BookOpen, Layers, Calendar } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { api } from '@/lib/api';
import { StatCard } from '@/components/cards/StatCard';
import { SpotlightCard } from '@/components/spotlight/SpotlightCard';
import { DataTable } from '@/components/tables/DataTable';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { useToast } from '@/app/providers/ToastProvider';

export const SchoolAdminDashboard: React.FC = () => {
  const { data } = useQuery({
    queryKey: ['school-overview'],
    queryFn: async () => (await api.get('/academics/overview')).data.data,
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold">Institutional Dashboard</h2>
        <p className="text-sm text-slate-400">
          {data?.currentAcademicYear?.name || '2026-2027'} · {data?.currentSemester?.name || 'First Semester'}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard title="Total Students" value={data?.totalStudents ?? '—'} icon={GraduationCap} accent="blue" />
        <StatCard title="Total Teachers" value={data?.totalTeachers ?? '—'} icon={Users} accent="violet" />
        <StatCard title="Departments" value={data?.totalDepartments ?? '—'} icon={Building2} accent="emerald" />
        <StatCard title="Programs" value={data?.totalPrograms ?? '—'} icon={BookOpen} accent="amber" />
        <StatCard title="Sections" value={data?.totalSections ?? '—'} icon={Layers} accent="blue" />
        <StatCard title="Active Subjects" value={data?.activeSubjects ?? '—'} icon={Calendar} accent="emerald" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <SpotlightCard className="p-6">
          <h3 className="mb-4 font-display text-base font-semibold">Student Population by Program</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.studentsByProgram || []}>
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} allowDecimals={false} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px' }} />
                <Bar dataKey="count" fill="#3B82F6" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </SpotlightCard>

        <SpotlightCard className="p-6">
          <h3 className="mb-4 font-display text-base font-semibold">Student Population by Department</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.studentsByDepartment || []}>
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} allowDecimals={false} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px' }} />
                <Bar dataKey="count" fill="#8B5CF6" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </SpotlightCard>
      </div>
    </div>
  );
};

export const SchoolAcademicsPage: React.FC = () => {
  const { data: departments } = useQuery({
    queryKey: ['departments'],
    queryFn: async () => (await api.get('/academics/departments')).data.data,
  });
  const { data: programs } = useQuery({
    queryKey: ['programs'],
    queryFn: async () => (await api.get('/academics/programs')).data.data,
  });

  return (
    <div className="space-y-6">
      <h2 className="font-display text-2xl font-bold">Departments & Programs</h2>
      <div className="grid gap-6 lg:grid-cols-2">
        <div>
          <h3 className="mb-3 font-display text-base font-semibold">Departments</h3>
          <DataTable
            data={departments || []}
            columns={[
              { key: 'code', header: 'Code', render: (d: { code: string }) => <span className="font-mono">{d.code}</span> },
              { key: 'name', header: 'Name', render: (d: { name: string }) => d.name },
              { key: 'head', header: 'Head', render: (d: { headName?: string }) => d.headName || '—' },
            ]}
          />
        </div>
        <div>
          <h3 className="mb-3 font-display text-base font-semibold">Degree Programs</h3>
          <DataTable
            data={programs || []}
            columns={[
              { key: 'code', header: 'Code', render: (p: { code: string }) => <span className="font-mono">{p.code}</span> },
              { key: 'name', header: 'Program', render: (p: { name: string }) => p.name },
              { key: 'dept', header: 'Dept', render: (p: { departmentId?: { code?: string } }) => p.departmentId?.code || '—' },
            ]}
          />
        </div>
      </div>
    </div>
  );
};

export const SchoolCurriculumPage: React.FC = () => {
  const { data: sections } = useQuery({
    queryKey: ['sections'],
    queryFn: async () => (await api.get('/academics/sections')).data.data,
  });
  const { data: subjects } = useQuery({
    queryKey: ['subjects'],
    queryFn: async () => (await api.get('/academics/subjects')).data.data,
  });

  return (
    <div className="space-y-6">
      <h2 className="font-display text-2xl font-bold">Sections & Subjects</h2>
      <div className="grid gap-6 lg:grid-cols-2">
        <div>
          <h3 className="mb-3 font-display text-base font-semibold">Class Sections</h3>
          <DataTable
            data={sections || []}
            columns={[
              { key: 'code', header: 'Section Code', render: (s: { code: string }) => <span className="font-mono font-semibold">{s.code}</span> },
              { key: 'prog', header: 'Program', render: (s: { programId?: { code?: string } }) => s.programId?.code || '—' },
              { key: 'yl', header: 'Year Level', render: (s: { yearLevelId?: { name?: string } }) => s.yearLevelId?.name || '—' },
              { key: 'cap', header: 'Capacity', render: (s: { capacity: number }) => s.capacity },
            ]}
          />
        </div>
        <div>
          <h3 className="mb-3 font-display text-base font-semibold">Subjects</h3>
          <DataTable
            data={subjects || []}
            columns={[
              { key: 'code', header: 'Code', render: (s: { code: string }) => <span className="font-mono font-semibold">{s.code}</span> },
              { key: 'name', header: 'Subject Title', render: (s: { name: string }) => s.name },
              { key: 'units', header: 'Units', render: (s: { units: number }) => s.units },
            ]}
          />
        </div>
      </div>
    </div>
  );
};

export const SchoolPeoplePage: React.FC = () => {
  const { data: students } = useQuery({
    queryKey: ['students'],
    queryFn: async () => (await api.get('/people/students')).data.data,
  });
  const { data: teachers } = useQuery({
    queryKey: ['teachers'],
    queryFn: async () => (await api.get('/people/teachers')).data.data,
  });

  return (
    <div className="space-y-6">
      <h2 className="font-display text-2xl font-bold">Students & Teachers</h2>
      <div>
        <h3 className="mb-3 font-display text-base font-semibold">Enrolled Students</h3>
        <DataTable
          data={students || []}
          columns={[
            { key: 'no', header: 'Student No.', render: (s: { studentNumber: string }) => <span className="font-mono">{s.studentNumber}</span> },
            { key: 'name', header: 'Name', render: (s: { userId?: { firstName?: string; lastName?: string } }) => `${s.userId?.firstName || ''} ${s.userId?.lastName || ''}` },
            { key: 'prog', header: 'Program', render: (s: { programId?: { code?: string } }) => s.programId?.code || '—' },
            { key: 'sec', header: 'Section', render: (s: { sectionId?: { code?: string } }) => s.sectionId?.code || '—' },
            { key: 'qr', header: 'QR Token', render: (s: { qrCodeToken: string }) => <span className="font-mono text-xs text-blue-400">{s.qrCodeToken}</span> },
            { key: 'status', header: 'Status', render: (s: { status: string }) => <StatusBadge status={s.status} /> },
          ]}
        />
      </div>
      <div>
        <h3 className="mb-3 font-display text-base font-semibold">Faculty / Teachers</h3>
        <DataTable
          data={teachers || []}
          columns={[
            { key: 'no', header: 'Employee No.', render: (t: { employeeNumber: string }) => <span className="font-mono">{t.employeeNumber}</span> },
            { key: 'name', header: 'Name', render: (t: { userId?: { firstName?: string; lastName?: string } }) => `${t.userId?.firstName || ''} ${t.userId?.lastName || ''}` },
            { key: 'dept', header: 'Department', render: (t: { departmentId?: { code?: string } }) => t.departmentId?.code || '—' },
            { key: 'spec', header: 'Specialization', render: (t: { specialization?: string }) => t.specialization || '—' },
            { key: 'status', header: 'Status', render: (t: { status: string }) => <StatusBadge status={t.status} /> },
          ]}
        />
      </div>
    </div>
  );
};

export const SchoolSchedulesPage: React.FC = () => {
  const { data: schedules, isLoading } = useQuery({
    queryKey: ['schedules'],
    queryFn: async () => (await api.get('/people/schedules')).data.data,
  });

  return (
    <div className="space-y-6">
      <h2 className="font-display text-2xl font-bold">Class Schedules</h2>
      <DataTable
        isLoading={isLoading}
        data={schedules || []}
        columns={[
          { key: 'day', header: 'Day', render: (s: { dayOfWeek: string }) => <StatusBadge status={s.dayOfWeek} /> },
          { key: 'time', header: 'Time', render: (s: { startTime: string; endTime: string }) => `${s.startTime} - ${s.endTime}` },
          { key: 'sub', header: 'Subject', render: (s: { subjectId?: { code?: string; name?: string } }) => `${s.subjectId?.code} · ${s.subjectId?.name}` },
          { key: 'sec', header: 'Section', render: (s: { sectionId?: { code?: string } }) => s.sectionId?.code || '—' },
          { key: 'room', header: 'Room', render: (s: { roomId?: { code?: string } }) => s.roomId?.code || '—' },
          { key: 'teacher', header: 'Instructor', render: (s: { teacherId?: { userId?: { firstName?: string; lastName?: string } } }) => `${s.teacherId?.userId?.firstName || ''} ${s.teacherId?.userId?.lastName || ''}` },
        ]}
      />
    </div>
  );
};

export const AttendanceSettingsPage: React.FC = () => {
  const { showToast } = useToast();
  const queryClient = useQueryClient();
  const { data } = useQuery({
    queryKey: ['attendance-settings'],
    queryFn: async () => (await api.get('/academics/attendance-settings')).data.data,
  });

  const [form, setForm] = useState({
    gracePeriodMinutes: 10,
    lateThresholdMinutes: 15,
    absenceCutoffMinutes: 45,
    allowTimeOut: true,
    allowTeacherSessionCreation: true,
    allowTeacherExcuseReview: true,
    excusedCountsAsPresentForAwards: false,
  });

  useEffect(() => {
    if (data) setForm((prev) => ({ ...prev, ...data }));
  }, [data]);

  const saveMutation = useMutation({
    mutationFn: async () => api.patch('/academics/attendance-settings', form),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['attendance-settings'] });
      showToast('Attendance settings saved', 'success');
    },
  });

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold">Attendance Policy Settings</h2>
        <p className="text-sm text-slate-400">Configure dynamic thresholds used by the centralized attendance engine</p>
      </div>
      <SpotlightCard className="p-6 space-y-4">
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs text-slate-400">Grace Period (mins)</label>
            <input
              type="number"
              value={form.gracePeriodMinutes}
              onChange={(e) => setForm({ ...form, gracePeriodMinutes: Number(e.target.value) })}
              className="glass-input w-full rounded-xl px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-slate-400">Late Threshold (mins)</label>
            <input
              type="number"
              value={form.lateThresholdMinutes}
              onChange={(e) => setForm({ ...form, lateThresholdMinutes: Number(e.target.value) })}
              className="glass-input w-full rounded-xl px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-slate-400">Absence Cutoff (mins)</label>
            <input
              type="number"
              value={form.absenceCutoffMinutes}
              onChange={(e) => setForm({ ...form, absenceCutoffMinutes: Number(e.target.value) })}
              className="glass-input w-full rounded-xl px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="space-y-2.5 pt-2 text-sm">
          {[
            { key: 'allowTimeOut', label: 'Enable Time-Out scanning' },
            { key: 'allowTeacherSessionCreation', label: 'Allow Teachers to create attendance sessions' },
            { key: 'allowTeacherExcuseReview', label: 'Allow Teachers to review excuse slips' },
            { key: 'excusedCountsAsPresentForAwards', label: 'Count Excused absences toward Perfect Attendance Awards' },
          ].map((item) => (
            <label key={item.key} className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(form[item.key as keyof typeof form])}
                onChange={(e) => setForm({ ...form, [item.key]: e.target.checked })}
                className="h-4 w-4 rounded accent-blue-600"
              />
              <span>{item.label}</span>
            </label>
          ))}
        </div>

        <button
          onClick={() => saveMutation.mutate()}
          disabled={saveMutation.isPending}
          className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-500"
        >
          {saveMutation.isPending ? 'Saving...' : 'Save Institutional Policy'}
        </button>
      </SpotlightCard>
    </div>
  );
};
