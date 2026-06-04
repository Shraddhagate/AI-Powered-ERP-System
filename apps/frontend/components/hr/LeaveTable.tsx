"use client";
import React from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { leaveApi } from '@/lib/api';

export default function LeaveTable({ employeeId }: { employeeId?: string }) {
  const qc = useQueryClient();
  const { data: raw = [], isLoading } = useQuery({
    queryKey: ['leave', 'requests', employeeId || 'all'],
    queryFn: () => leaveApi.listRequests(employeeId),
    // Don't fire until the parent page has resolved the employee
    enabled: employeeId !== undefined,
  });
  const data = Array.isArray(raw) ? raw : ((raw as any)?.data ?? []);

  if (isLoading) return <div>Loading leave requests...</div>;
  if (!data.length) return <div className="p-4 text-sm text-muted-foreground">No leave requests</div>;

  return (
    <table className="w-full table-auto">
      <thead>
        <tr className="text-left">
          <th>Employee</th>
          <th>Type</th>
          <th>Period</th>
          <th>Days</th>
          <th>Status</th>
        </tr>
      </thead>
      <tbody>
        {data.map((r: any) => (
          <tr key={r.id} className="border-t">
            <td>{r.employee?.firstName} {r.employee?.lastName}</td>
            <td>{r.leaveType?.name}</td>
            <td>{new Date(r.startDate).toLocaleDateString()} - {new Date(r.endDate).toLocaleDateString()}</td>
            <td>{r.days}</td>
            <td>{r.status}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
