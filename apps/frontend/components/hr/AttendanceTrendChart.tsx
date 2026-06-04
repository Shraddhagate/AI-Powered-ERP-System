"use client";
import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { hrApi } from '../../lib/api';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

function lastNDays(n: number) {
  const days = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push(d.toISOString().split('T')[0]);
  }
  return days;
}

export default function AttendanceTrendChart({ days = 7 }: { days?: number }) {
  const { data, isLoading } = useQuery({
    queryKey: ['hr', 'attendance'],
    queryFn: () => hrApi.getAttendance(undefined, 1),
  });
  const records = data?.data?.data || data?.data || data || [];

  const dayKeys = lastNDays(days);
  const counts = dayKeys.map((d) => ({ date: d, count: 0 }));
  records.forEach((r: any) => {
    const key = new Date(r.date).toISOString().split('T')[0];
    const idx = counts.findIndex((c) => c.date === key);
    if (idx >= 0) counts[idx].count += 1;
  });

  if (isLoading) return <div>Loading trend…</div>;

  return (
    <div style={{ width: '100%', height: 260 }}>
      <ResponsiveContainer>
        <LineChart data={counts} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="date" />
          <YAxis />
          <Tooltip />
          <Line type="monotone" dataKey="count" stroke="#4F46E5" strokeWidth={2} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
