'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Users, Clock, DollarSign, CalendarDays } from 'lucide-react';
import { Header } from '@/components/layout/header';

const HR_TABS = [
  { label: 'Employees',        href: '/hr',            icon: Users },
  { label: 'Attendance',       href: '/hr/attendance', icon: Clock },
  { label: 'Payroll',          href: '/hr/payroll',    icon: DollarSign },
  { label: 'Leave Management', href: '/hr/leave',      icon: CalendarDays },
];

export default function HRLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  // Determine active tab: exact match for /hr, prefix match for sub-routes
  const getIsActive = (href: string) => {
    if (href === '/hr') return pathname === '/hr' || pathname === '/hr/';
    return pathname.startsWith(href);
  };

  return (
    <div>
      <Header title="Human Resources" subtitle="Employees, Attendance, Payroll & Leave" />
      <div className="p-6 space-y-6">
        {/* Tab bar — identical pill style to Finance module */}
        <div className="flex gap-1 bg-gray-100 p-1 rounded-lg overflow-x-auto w-fit">
          {HR_TABS.map(({ label, href, icon: Icon }) => {
            const active = getIsActive(href);
            return (
              <Link
                key={href}
                href={href}
                className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors flex items-center gap-2 whitespace-nowrap ${
                  active
                    ? 'bg-white text-gray-900 shadow-sm'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                <Icon className="w-4 h-4" />
                {label}
              </Link>
            );
          })}
        </div>

        {/* Page content */}
        {children}
      </div>
    </div>
  );
}
