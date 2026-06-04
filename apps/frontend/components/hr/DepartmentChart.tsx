"use client";
import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { hrApi } from '../../lib/api';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';

const COLORS = ['#4F46E5', '#06B6D4', '#F59E0B', '#EF4444', '#10B981'];

export default function DepartmentChart() {
  const { data, isLoading } = useQuery({
    queryKey: ['hr', 'departments'],
    queryFn: () => hrApi.getDepartments(),
  });
  const departments = data?.data || data || [];

  const chartData = (departments || []).map((d: any, i: number) => ({ name: d.name, value: d._count?.employees || 0 }));

  if (isLoading) return <div>Loading chart…</div>;
  return (
    <div style={{ width: '100%', height: 240 }}>
      <ResponsiveContainer>
        <PieChart>
          <Pie data={chartData} dataKey="value" nameKey="name" innerRadius={40} outerRadius={80} paddingAngle={4}>
            {chartData.map((_: { name: string; value: number }, idx: number) => (
              <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
