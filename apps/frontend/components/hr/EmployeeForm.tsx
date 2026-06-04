"use client";
import React, { useState } from 'react';
import { hrApi } from '../../lib/api';

type Props = { onCreated?: () => void };

export default function EmployeeForm({ onCreated }: Props) {
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    employeeCode: '',
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    position: '',
    salary: 0,
    hireDate: new Date().toISOString().split('T')[0],
    departmentId: '',
  });

  const handle = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await hrApi.createEmployee(form);
      setLoading(false);
      onCreated?.();
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handle} className="space-y-3 p-4 bg-white rounded shadow">
      <div className="grid grid-cols-2 gap-2">
        <input placeholder="Employee Code" value={form.employeeCode} onChange={(e) => setForm({ ...form, employeeCode: e.target.value })} className="input" />
        <input placeholder="First Name" value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} className="input" />
        <input placeholder="Last Name" value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} className="input" />
        <input placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="input" />
        <input placeholder="Position" value={form.position} onChange={(e) => setForm({ ...form, position: e.target.value })} className="input" />
        <input placeholder="Salary" type="number" value={form.salary} onChange={(e) => setForm({ ...form, salary: Number(e.target.value) })} className="input" />
        <input placeholder="Hire Date" type="date" value={form.hireDate} onChange={(e) => setForm({ ...form, hireDate: e.target.value })} className="input col-span-2" />
      </div>
      <div className="flex justify-end">
        <button type="submit" className="btn-primary" disabled={loading}>{loading ? 'Creating…' : 'Create Employee'}</button>
      </div>
    </form>
  );
}
