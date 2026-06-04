"use client";
import React from 'react';

export default function ChartCard({ title, children }: { title?: string; children: React.ReactNode }) {
  return (
    <div className="p-4 bg-white dark:bg-slate-800 rounded-lg shadow-sm">
      {title && <h3 className="text-sm font-medium text-slate-700 dark:text-slate-200 mb-2">{title}</h3>}
      <div className="w-full h-48">{children}</div>
    </div>
  );
}
