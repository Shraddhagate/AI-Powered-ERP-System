"use client";
import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { hrApi } from '@/lib/api';
import { Users, DollarSign, Calendar, TrendingDown } from 'lucide-react';

const now = new Date();

export default function PayrollPage() {
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());

  const { data: raw, isLoading } = useQuery({
    queryKey: ['payroll', month, year],
    queryFn: () => hrApi.getPayroll(month, year),
  });

  const report: any[] = raw?.data ?? (Array.isArray(raw) ? raw : []);

  const totalGross = report.reduce((s, r) => s + (r.grossPay ?? 0), 0);
  const totalTax   = report.reduce((s, r) => s + (r.tax ?? 0), 0);
  const totalNet   = report.reduce((s, r) => s + (r.netPay ?? 0), 0);

  const fmt = (n: number) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n);

  const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

  return (
    <div className="space-y-6">
      {/* Period selector */}
      <div className="flex items-center gap-3">
        <select
          value={month}
          onChange={(e) => setMonth(Number(e.target.value))}
          className="border rounded-lg px-3 py-2 text-sm bg-white focus:ring-2 focus:ring-blue-500 outline-none"
        >
          {MONTHS.map((m, i) => (
            <option key={m} value={i + 1}>{m}</option>
          ))}
        </select>
        <select
          value={year}
          onChange={(e) => setYear(Number(e.target.value))}
          className="border rounded-lg px-3 py-2 text-sm bg-white focus:ring-2 focus:ring-blue-500 outline-none"
        >
          {[2024, 2025, 2026].map((y) => (
            <option key={y} value={y}>{y}</option>
          ))}
        </select>
        <span className="text-sm text-gray-400">
          Showing payroll for {MONTHS[month - 1]} {year}
        </span>
      </div>

      {/* KPI strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Employees',    value: report.length,   display: String(report.length), icon: Users,       color: 'bg-blue-50 text-blue-700' },
          { label: 'Gross Pay',    value: totalGross,      display: fmt(totalGross),        icon: DollarSign,  color: 'bg-green-50 text-green-700' },
          { label: 'Tax Withheld', value: totalTax,        display: fmt(totalTax),          icon: TrendingDown,color: 'bg-red-50 text-red-700' },
          { label: 'Net Pay',      value: totalNet,        display: fmt(totalNet),          icon: Calendar,    color: 'bg-purple-50 text-purple-700' },
        ].map(({ label, display, icon: Icon, color }) => (
          <div key={label} className={`rounded-xl border p-4 shadow-sm ${color}`}>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-medium opacity-75 mb-1">{label}</p>
                <p className="text-2xl font-bold">{display}</p>
              </div>
              <Icon className="w-5 h-5 opacity-40" />
            </div>
          </div>
        ))}
      </div>

      {/* Payroll table */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100">
          <h2 className="font-semibold text-gray-900">Payroll Details</h2>
        </div>

        {isLoading ? (
          <div className="p-10 text-center">
            <div className="inline-block w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                {['Employee', 'Code', 'Monthly Salary', 'Days Worked', 'Gross Pay', 'Tax', 'Net Pay'].map((h) => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {report.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-gray-400 text-sm">
                    No payroll data for this period
                  </td>
                </tr>
              ) : (
                report.map((r) => (
                  <tr key={r.employeeId} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 font-medium text-gray-900">{r.name}</td>
                    <td className="px-4 py-3 font-mono text-xs text-gray-500">{r.employeeCode}</td>
                    <td className="px-4 py-3 text-gray-600">{fmt(r.monthlySalary)}</td>
                    <td className="px-4 py-3 text-center">
                      <span className="px-2 py-0.5 bg-blue-50 text-blue-700 rounded text-xs font-medium">
                        {r.daysWorked}d
                      </span>
                    </td>
                    <td className="px-4 py-3 text-green-600 font-semibold">{fmt(r.grossPay)}</td>
                    <td className="px-4 py-3 text-red-500">{fmt(r.tax)}</td>
                    <td className="px-4 py-3 font-bold text-gray-900">{fmt(r.netPay)}</td>
                  </tr>
                ))
              )}
            </tbody>
            {report.length > 0 && (
              <tfoot className="bg-gray-50 border-t border-gray-200">
                <tr>
                  <td colSpan={4} className="px-4 py-3 text-sm font-semibold text-gray-700">Totals</td>
                  <td className="px-4 py-3 text-green-600 font-bold">{fmt(totalGross)}</td>
                  <td className="px-4 py-3 text-red-500 font-bold">{fmt(totalTax)}</td>
                  <td className="px-4 py-3 font-bold text-gray-900">{fmt(totalNet)}</td>
                </tr>
              </tfoot>
            )}
          </table>
        )}
      </div>
    </div>
  );
}
