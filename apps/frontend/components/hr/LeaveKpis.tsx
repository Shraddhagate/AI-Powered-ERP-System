"use client";
import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { leaveApi } from '@/lib/api';

function KpiCard({ title, value }: { title: string; value: React.ReactNode }) {
  return (
    <div className="p-3 bg-white dark:bg-slate-800 rounded-md shadow-sm">
      <div className="text-xs text-slate-500 dark:text-slate-300">{title}</div>
      <div className="text-xl font-semibold mt-1">{value}</div>
    </div>
  );
}

export default function LeaveKpis({ employeeId }: { employeeId?: string }) {
  const { data: raw = [], isLoading } = useQuery({
    queryKey: ['leave', 'requests', 'kpis', employeeId || 'all'],
    queryFn: () => leaveApi.listRequests(employeeId),
    enabled: employeeId !== undefined,
  });
  const data = Array.isArray(raw) ? raw : ((raw as any)?.data ?? []);

  const totals = React.useMemo(() => {
    const t = { total: 0, pending: 0, approved: 0, rejected: 0, days: 0 };
    for (const r of data || []) {
      t.total += 1;
      if (r.status === 'PENDING') t.pending += 1;
      if (r.status === 'APPROVED') t.approved += 1;
      if (r.status === 'REJECTED') t.rejected += 1;
      t.days += r.days || 0;
    }
    return t;
  }, [data]);

  if (isLoading) return <div className="grid grid-cols-4 gap-3"><div className="animate-pulse h-16 bg-slate-100 dark:bg-slate-700 rounded" /></div>;

  return (
    <div className="grid grid-cols-4 gap-3">
      <KpiCard title="Total Requests" value={totals.total} />
      <KpiCard title="Pending" value={totals.pending} />
      <KpiCard title="Approved" value={totals.approved} />
      <KpiCard title="Rejected" value={totals.rejected} />
    </div>
  );
}
