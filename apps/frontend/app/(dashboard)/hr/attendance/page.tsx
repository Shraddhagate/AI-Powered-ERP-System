"use client";
import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { hrApi } from '@/lib/api';
import { Clock, LogIn, LogOut } from 'lucide-react';

export default function AttendancePage() {
  const { data: raw, isLoading } = useQuery({
    queryKey: ['attendance'],
    queryFn: () => hrApi.getAttendance(),
  });

  const attendance: any[] = raw?.data?.data ?? raw?.data ?? (Array.isArray(raw) ? raw : []);

  // Today's records
  const todayStr = new Date().toDateString();
  const todayRecords = attendance.filter((a) => new Date(a.date).toDateString() === todayStr);

  const fmt = (dt: string | null) =>
    dt ? new Date(dt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—';

  return (
    <div className="space-y-6">
      {/* KPI strip */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {[
          { label: 'Present Today', value: todayRecords.length, icon: Clock, color: 'bg-green-50 text-green-700' },
          { label: 'Checked Out', value: todayRecords.filter((a) => a.checkOut).length, icon: LogOut, color: 'bg-blue-50 text-blue-700' },
          { label: 'Total Records', value: attendance.length, icon: LogIn, color: 'bg-purple-50 text-purple-700' },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className={`rounded-xl border p-4 shadow-sm flex items-center gap-4 ${color}`}>
            <Icon className="w-8 h-8 opacity-40" />
            <div>
              <p className="text-xs font-medium opacity-75">{label}</p>
              <p className="text-2xl font-bold">{value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Attendance table */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
          <h2 className="font-semibold text-gray-900">Attendance History</h2>
          <span className="text-xs text-gray-400">{attendance.length} records</span>
        </div>

        {isLoading ? (
          <div className="p-10 text-center">
            <div className="inline-block w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                {['Employee', 'Date', 'Check In', 'Check Out', 'Duration'].map((h) => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {attendance.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-gray-400 text-sm">
                    No attendance records yet
                  </td>
                </tr>
              ) : (
                attendance.map((a) => {
                  const mins = a.checkIn && a.checkOut
                    ? Math.round((new Date(a.checkOut).getTime() - new Date(a.checkIn).getTime()) / 60000)
                    : null;
                  const duration = mins != null ? `${Math.floor(mins / 60)}h ${mins % 60}m` : '—';
                  return (
                    <tr key={a.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3 font-medium text-gray-900">
                        {a.employee?.firstName} {a.employee?.lastName}
                      </td>
                      <td className="px-4 py-3 text-gray-500 text-xs">
                        {new Date(a.date).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3 text-green-600 font-mono text-xs">{fmt(a.checkIn)}</td>
                      <td className="px-4 py-3 text-red-500 font-mono text-xs">{fmt(a.checkOut)}</td>
                      <td className="px-4 py-3 text-gray-600 text-xs">{duration}</td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
