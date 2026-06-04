"use client";
import React from 'react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend } from 'recharts';
import { useQueries, useQuery } from '@tanstack/react-query';
import { leaveApi, hrApi } from '@/lib/api';
import ChartCard from './ChartCard';

const COLORS = ['#60a5fa', '#34d399', '#f59e0b', '#f97316', '#ef4444'];

export default function LeaveDeptPie({ employeeId }: { employeeId?: string }) {
  const { data: rawRequests = [], isLoading: reqLoading } = useQuery({
    queryKey: ['leave', 'requests', 'pie', employeeId || 'all'],
    queryFn: () => leaveApi.listRequests(employeeId),
    enabled: employeeId !== undefined,
  });
  const { data: rawDepts = [] } = useQuery({
    queryKey: ['hr', 'departments'],
    queryFn: () => hrApi.getDepartments(),
  });
  const requests = Array.isArray(rawRequests) ? rawRequests : ((rawRequests as any)?.data ?? []);
  const depts = Array.isArray(rawDepts) ? rawDepts : ((rawDepts as any)?.data ?? []);

  const data = React.useMemo(() => {
    if (!requests || !depts) return [];
    const map: Record<string, number> = {};
    for (const r of requests) {
      const emp = r.employee || {};
      const deptId = emp.departmentId || 'unknown';
      map[deptId] = (map[deptId] || 0) + 1;
    }
    return Object.keys(map).map((id) => ({ name: depts.find((d: any) => d.id === id)?.name || 'Unknown', value: map[id] }));
  }, [requests, depts]);

  return (
    <ChartCard title="Leaves by Department">
      {reqLoading ? (
        <div className="animate-pulse h-full w-full bg-slate-100 dark:bg-slate-700" />
      ) : data.length === 0 ? (
        <div className="text-sm text-center text-slate-500 mt-8">No leave data</div>
      ) : (
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={data} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={60} fill="#8884d8">
              {data.map((entry: any, idx: number) => (
                <Cell key={`cell-${idx}`} fill={COLORS[idx % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      )}
    </ChartCard>
  );
}
