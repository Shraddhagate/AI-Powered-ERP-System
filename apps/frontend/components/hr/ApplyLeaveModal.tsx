"use client";
import React, { useState } from 'react';
import { useQueryClient, useMutation, useQuery } from '@tanstack/react-query';
import { leaveApi } from '@/lib/api';
import { toast } from 'sonner';
import { CalendarDays } from 'lucide-react';

interface Props {
  /** The logged-in user's own employee ID — empty string if user has no employee record (e.g. admin). */
  employeeId: string;
  /** All employees in the tenant, used to show a picker when employeeId is empty. */
  employees?: any[];
}

export default function ApplyLeaveModal({ employeeId, employees = [] }: Props) {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);

  // When the logged-in user has no employee record, they pick one from the list
  const isAdminMode = !employeeId;
  const [selectedEmployeeId, setSelectedEmployeeId] = useState('');

  const [leaveTypeId, setLeaveTypeId] = useState('');
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const [days, setDays] = useState(1);
  const [reason, setReason] = useState('');

  // Load leave types only when the modal is open
  const { data: rawTypes } = useQuery({
    queryKey: ['leave', 'types'],
    queryFn: () => leaveApi.getTypes(),
    enabled: open,
  });
  const leaveTypes: any[] = Array.isArray(rawTypes)
    ? rawTypes
    : (rawTypes as any)?.data ?? [];

  const resolvedEmployeeId = isAdminMode ? selectedEmployeeId : employeeId;

  const mutation = useMutation({
    mutationFn: (data: any) => leaveApi.applyLeave(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['leave'] });
      toast.success('Leave request submitted successfully');
      handleClose();
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message ?? err?.message ?? 'Failed to submit leave request');
    },
  });

  const handleClose = () => {
    setOpen(false);
    setSelectedEmployeeId('');
    setLeaveTypeId('');
    setStart('');
    setEnd('');
    setDays(1);
    setReason('');
  };

  const handleSubmit = () => {
    if (!resolvedEmployeeId) {
      toast.error('Please select an employee');
      return;
    }
    if (!leaveTypeId) { toast.error('Please select a leave type'); return; }
    if (!start || !end)  { toast.error('Please fill in start and end dates'); return; }
    if (days < 1)        { toast.error('Days must be at least 1'); return; }
    mutation.mutate({
      employeeId: resolvedEmployeeId,
      leaveTypeId,
      startDate: start,
      endDate: end,
      days,
      reason,
    });
  };

  // Auto-calculate days when dates change
  const handleDateChange = (newStart: string, newEnd: string) => {
    if (newStart && newEnd) {
      const diff = Math.ceil(
        (new Date(newEnd).getTime() - new Date(newStart).getTime()) / 86400000
      ) + 1;
      if (diff > 0) setDays(diff);
    }
  };

  return (
    <>
      {/* Trigger button — always clickable */}
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 active:bg-blue-800 transition-colors shadow-sm"
      >
        <CalendarDays className="w-4 h-4" />
        Apply Leave
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
          onClick={(e) => { if (e.target === e.currentTarget) handleClose(); }}
        >
          <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl p-6 space-y-5 mx-4">
            {/* Header */}
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Apply for Leave</h3>
                <p className="text-xs text-gray-500 mt-0.5">Fill in the details below and submit</p>
              </div>
              <button
                onClick={handleClose}
                className="text-gray-400 hover:text-gray-600 transition-colors text-xl leading-none"
              >
                ×
              </button>
            </div>

            <div className="space-y-4">
              {/* Employee picker — shown only for admin / users without an employee record */}
              {isAdminMode && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Employee <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={selectedEmployeeId}
                    onChange={(e) => setSelectedEmployeeId(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white focus:ring-2 focus:ring-blue-500 outline-none"
                  >
                    <option value="">Select employee…</option>
                    {employees.map((emp: any) => (
                      <option key={emp.id} value={emp.id}>
                        {emp.firstName} {emp.lastName} — {emp.position}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Leave type */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Leave Type <span className="text-red-500">*</span>
                </label>
                <select
                  value={leaveTypeId}
                  onChange={(e) => setLeaveTypeId(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white focus:ring-2 focus:ring-blue-500 outline-none"
                >
                  <option value="">Select type…</option>
                  {leaveTypes.map((lt: any) => (
                    <option key={lt.id} value={lt.id}>{lt.name} ({lt.defaultDays} days)</option>
                  ))}
                </select>
              </div>

              {/* Date range */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Start Date <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    value={start}
                    onChange={(e) => {
                      setStart(e.target.value);
                      handleDateChange(e.target.value, end);
                    }}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    End Date <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    value={end}
                    min={start}
                    onChange={(e) => {
                      setEnd(e.target.value);
                      handleDateChange(start, e.target.value);
                    }}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
              </div>

              {/* Days (auto-calculated, but editable) */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Number of Days</label>
                <input
                  type="number"
                  min={1}
                  value={days}
                  onChange={(e) => setDays(Math.max(1, Number(e.target.value)))}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                />
                <p className="text-xs text-gray-400 mt-1">Auto-calculated from dates — adjust if needed</p>
              </div>

              {/* Reason */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Reason (optional)</label>
                <textarea
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  rows={3}
                  placeholder="Brief reason for leave…"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 outline-none resize-none"
                />
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3 justify-end pt-1">
              <button
                onClick={handleClose}
                className="px-4 py-2 rounded-lg border border-gray-300 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmit}
                disabled={mutation.isPending}
                className="px-5 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors"
              >
                {mutation.isPending ? 'Submitting…' : 'Submit Request'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
