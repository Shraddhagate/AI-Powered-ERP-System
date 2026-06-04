"use client";
import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { hrApi } from '../../lib/api';

type Employee = {
  id: string;
  employeeCode: string;
  firstName: string;
  lastName: string;
  email: string;
  position: string;
  salary: number;
  isActive: boolean;
  department?: { id: string; name: string };
};

export default function EmployeeTable({ search = '' }: { search?: string }) {
  const { data, isLoading } = useQuery({
    queryKey: ['hr', 'employees'],
    queryFn: () => hrApi.getEmployees(1),
  });

  if (isLoading) return <div className="p-4">Loading employees…</div>;

  const employees: Employee[] = data?.data?.data || data?.data || data || [];

  const filtered = employees.filter((e) => {
    const q = search.toLowerCase();
    return (
      e.employeeCode.toLowerCase().includes(q) ||
      e.firstName.toLowerCase().includes(q) ||
      e.lastName.toLowerCase().includes(q) ||
      e.email.toLowerCase().includes(q) ||
      (e.department?.name || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-4 py-2 text-left text-sm font-medium text-gray-500">Code</th>
            <th className="px-4 py-2 text-left text-sm font-medium text-gray-500">Name</th>
            <th className="px-4 py-2 text-left text-sm font-medium text-gray-500">Email</th>
            <th className="px-4 py-2 text-left text-sm font-medium text-gray-500">Position</th>
            <th className="px-4 py-2 text-right text-sm font-medium text-gray-500">Salary</th>
            <th className="px-4 py-2 text-center text-sm font-medium text-gray-500">Status</th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {filtered.map((e) => (
            <tr key={e.id} className="hover:bg-gray-50">
              <td className="px-4 py-3 text-sm text-gray-700">{e.employeeCode}</td>
              <td className="px-4 py-3 text-sm text-gray-700">{e.firstName} {e.lastName}</td>
              <td className="px-4 py-3 text-sm text-gray-700">{e.email}</td>
              <td className="px-4 py-3 text-sm text-gray-700">{e.position}</td>
              <td className="px-4 py-3 text-sm text-gray-700 text-right">${e.salary?.toFixed?.(2) ?? e.salary}</td>
              <td className="px-4 py-3 text-center text-sm">
                {e.isActive ? <span className="text-green-600">Active</span> : <span className="text-yellow-600">Inactive</span>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {filtered.length === 0 && <div className="p-4 text-sm text-gray-500">No employees found.</div>}
    </div>
  );
}
