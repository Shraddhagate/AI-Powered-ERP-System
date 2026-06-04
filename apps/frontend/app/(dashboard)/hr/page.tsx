"use client";
import React, { useState } from 'react';
import EmployeeTable from '@/components/hr/EmployeeTable';
import EmployeeForm from '@/components/hr/EmployeeForm';
import DepartmentChart from '@/components/hr/DepartmentChart';
import AttendanceTrendChart from '@/components/hr/AttendanceTrendChart';

export default function HRPage() {
  const [search, setSearch] = useState('');
  const [creating, setCreating] = useState(false);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-800">All Employees</h2>
        <div className="flex items-center gap-2">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search employees…"
            className="px-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            onClick={() => setCreating((s) => !s)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 transition-colors"
          >
            {creating ? 'Close' : 'New Employee'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 space-y-4">
          {creating && <EmployeeForm onCreated={() => setCreating(false)} />}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
            <EmployeeTable search={search} />
          </div>
        </div>
        <aside className="space-y-4">
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4">
            <DepartmentChart />
          </div>
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4">
            <AttendanceTrendChart days={7} />
          </div>
        </aside>
      </div>
    </div>
  );
}
