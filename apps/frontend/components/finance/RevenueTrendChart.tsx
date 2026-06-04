import React from 'react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import { formatCurrency } from '@/lib/utils';

export default function RevenueTrendChart({ data }: { data: Array<any> }) {
  return (
    <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
      <h3 className="text-sm font-semibold text-gray-900 mb-3">Revenue Trend</h3>
      <div style={{ width: '100%', height: 300 }}>
        <ResponsiveContainer>
          <LineChart data={data} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#eef2f7" />
            <XAxis dataKey="month" stroke="#6b7280" />
            <YAxis tickFormatter={(v) => formatCurrency(Number(v))} stroke="#6b7280" />
            <Tooltip formatter={(v: any) => formatCurrency(Number(v))} />
            <Legend />
            <Line type="monotone" dataKey="revenue" stroke="#0ea5a6" strokeWidth={2} dot={{ r: 3 }} />
            <Line type="monotone" dataKey="profit" stroke="#3b82f6" strokeWidth={2} dot={{ r: 3 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
