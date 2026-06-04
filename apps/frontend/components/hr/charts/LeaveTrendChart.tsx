"use client";
import React from 'react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { useQuery } from '@tanstack/react-query';
import { leaveApi } from '@/lib/api';
import ChartCard from './ChartCard';

function mapMonthlyCounts(requests: any[]) {
  const now = new Date();
  const months: { label: string; count: number }[] = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const label = d.toLocaleString(undefined, { month: 'short' });
    months.push({ label, count: 0 });
  }
  for (const r of requests) {
    const sd = new Date(r.startDate);
    const idx = months.findIndex((m) => sd.toLocaleString(undefined, { month: 'short' }) === m.label);
    if (idx >= 0) months[idx].count += 1;
  }
  return months;
}

export default function LeaveTrendChart({ employeeId }: { employeeId?: string }) {
  const { data: raw = [], isLoading } = useQuery({
    queryKey: ['leave', 'requests', 'trend', employeeId || 'all'],
    queryFn: () => leaveApi.listRequests(employeeId),
    enabled: employeeId !== undefined,
  });
  const data = Array.isArray(raw) ? raw : ((raw as any)?.data ?? []);

  const chartData = React.useMemo(() => mapMonthlyCounts(data || []), [data]);

  return (
    <ChartCard title="Monthly Leave Trend">
      {isLoading ? (
        <div className="animate-pulse h-full w-full bg-slate-100 dark:bg-slate-700" />
      ) : chartData.length === 0 ? (
        <div className="text-sm text-center text-slate-500 mt-8">No leave data</div>
      ) : (
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="label" stroke="#94a3b8" />
            <YAxis stroke="#94a3b8" />
            <Tooltip />
            <Line type="monotone" dataKey="count" stroke="#2563eb" strokeWidth={2} dot={{ r: 3 }} />
          </LineChart>
        </ResponsiveContainer>
      )}
    </ChartCard>
  );
}
