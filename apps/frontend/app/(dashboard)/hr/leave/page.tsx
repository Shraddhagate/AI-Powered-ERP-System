"use client";
import React, { useEffect, useState } from 'react';
import LeaveTable from '@/components/hr/LeaveTable';
import ApplyLeaveModal from '@/components/hr/ApplyLeaveModal';
import { useQuery } from '@tanstack/react-query';
import { hrApi } from '@/lib/api';
import LeaveTrendChart from '@/components/hr/charts/LeaveTrendChart';
import LeaveDeptPie from '@/components/hr/charts/LeaveDeptPie';
import LeaveBalanceBar from '@/components/hr/charts/LeaveBalanceBar';
import LeaveKpis from '@/components/hr/LeaveKpis';
import { useAuthStore } from '@/stores/auth.store';

export default function LeavePage() {
  // Prevent hydration mismatch: Zustand persist reads localStorage on the client only
  const [isMounted, setIsMounted] = useState(false);
  useEffect(() => { setIsMounted(true); }, []);

  const user = useAuthStore((s) => s.user);

  // Fetch all employees for the tenant – response is paginated: { data: Employee[], total, page, limit }
  const { data: employeesPage, isLoading: empLoading } = useQuery({
    queryKey: ['employees', 'all'],
    queryFn: () => hrApi.getEmployees(1, 100),   // fetch up to 100 to find current user
    enabled: isMounted && !!user?.email,
  });

  // Unwrap the paginated wrapper – backend returns { data: [...] }
  const employeesList: any[] = employeesPage?.data ?? (Array.isArray(employeesPage) ? employeesPage : []);
  const currentEmployee = employeesList.find((e: any) => e.email === user?.email);
  const employeeId = currentEmployee?.id ?? '';

  if (!isMounted || empLoading) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-48 bg-slate-200 dark:bg-slate-700 rounded animate-pulse" />
        <div className="grid grid-cols-4 gap-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-16 bg-slate-100 dark:bg-slate-700 rounded animate-pulse" />
          ))}
        </div>
        <div className="h-48 bg-slate-100 dark:bg-slate-700 rounded animate-pulse" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Action bar */}
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-800">Leave Requests</h2>
        <ApplyLeaveModal employeeId={employeeId} employees={employeesList} />
      </div>

      <LeaveKpis employeeId={employeeId} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        <div className="lg:col-span-2">
          <LeaveTrendChart employeeId={employeeId} />
        </div>
        <div>
          <LeaveDeptPie employeeId={employeeId} />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2">
          <LeaveTable employeeId={employeeId} />
        </div>
        <div>
          <LeaveBalanceBar employeeId={employeeId} />
        </div>
      </div>
    </div>
  );
}
