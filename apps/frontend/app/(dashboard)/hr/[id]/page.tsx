"use client";
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { hrApi } from '../../../../lib/api';

export default function EmployeeDetails({ params }: { params: { id: string } }) {
  const { id } = params;
  const [employee, setEmployee] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    let mounted = true;
    hrApi.getEmployee(id).then((res) => {
      if (mounted) setEmployee(res?.data || res);
    }).catch((err) => console.error(err)).finally(() => mounted && setLoading(false));
    return () => { mounted = false; };
  }, [id]);

  if (loading) return <div className="p-6">Loading…</div>;
  if (!employee) return <div className="p-6">Employee not found.</div>;

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold">{employee.firstName} {employee.lastName}</h2>
        <div>
          <button className="btn mr-2" onClick={() => router.back()}>Back</button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white p-4 rounded shadow">
          <h3 className="font-medium mb-2">Profile</h3>
          <p><strong>Code:</strong> {employee.employeeCode}</p>
          <p><strong>Position:</strong> {employee.position}</p>
          <p><strong>Department:</strong> {employee.department?.name}</p>
          <p><strong>Email:</strong> {employee.email}</p>
          <p><strong>Phone:</strong> {employee.phone}</p>
          <p><strong>Salary:</strong> ${Number(employee.salary).toFixed(2)}</p>
          <p><strong>Hire Date:</strong> {new Date(employee.hireDate).toLocaleDateString()}</p>
        </div>

        <div className="bg-white p-4 rounded shadow">
          <h3 className="font-medium mb-2">Attendance</h3>
          <p>Recent attendance and working hours will appear here.</p>
        </div>
      </div>
    </div>
  );
}
