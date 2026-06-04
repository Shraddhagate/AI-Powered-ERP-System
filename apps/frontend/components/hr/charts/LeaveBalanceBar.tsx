"use client";
import React from 'react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { useQuery } from '@tanstack/react-query';
import { leaveApi } from '@/lib/api';
import ChartCard from './ChartCard';

export default function LeaveBalanceBar({ employeeId }: { employeeId?: string }) {
  const { data: raw = [], isLoading } = useQuery({
    queryKey: ['leave', 'balances', 'bar', employeeId || 'all'],
    queryFn: () => leaveApi.getBalances(employeeId),
    enabled: employeeId !== undefined,
  });
  const data = Array.isArray(raw) ? raw : ((raw as any)?.data ?? []);

  const aggregated = React.useMemo(() => {
    const map: Record<string, number> = {};
    for (const b of data || []) {
      const key = b.leaveType?.name || 'Unknown';
      map[key] = (map[key] || 0) + (b.balance || 0);
    }
    return Object.keys(map).map((k) => ({ name: k, value: map[k] }));
  }, [data]);

  return (
    <ChartCard title="Leave Balances">
      {isLoading ? (
        <div className="animate-pulse h-full w-full bg-slate-100 dark:bg-slate-700" />
      ) : aggregated.length === 0 ? (
        <div className="text-sm text-center text-slate-500 mt-8">No balances available</div>
      ) : (
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={aggregated}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" stroke="#94a3b8" />
            <YAxis stroke="#94a3b8" />
            <Tooltip />
            <Bar dataKey="value" fill="#10b981" />
          </BarChart>
        </ResponsiveContainer>
      )}
    </ChartCard>
  );
}
