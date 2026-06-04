import React from 'react';
import { formatCurrency } from '@/lib/utils';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';

type Metric = {
  id?: string;
  label: string;
  value: number;
  delta?: number; // percent change
  icon?: React.ComponentType<any>;
  positiveGood?: boolean;
};

export default function FinanceKPICards({ metrics }: { metrics: Metric[] }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {metrics.map((m) => {
        const positive = (m.delta ?? 0) >= 0;
        const trendColor = m.positiveGood === false ? (positive ? 'text-red-600' : 'text-green-700') : (positive ? 'text-green-700' : 'text-red-600');
        return (
          <div key={m.label} className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm hover:shadow md:hover:translate-y-0.5 transition-all">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-semibold text-gray-500">{m.label}</p>
                <p className="text-2xl font-bold mt-1">{formatCurrency(m.value ?? 0)}</p>
              </div>
              <div className="flex flex-col items-end">
                {m.icon ? <m.icon className="w-6 h-6 text-gray-400" /> : null}
                <div className="flex items-center text-xs mt-2">
                  {m.delta !== undefined ? (
                    <>
                      {positive ? <ArrowUpRight className={`w-4 h-4 ${trendColor}`} /> : <ArrowDownRight className={`w-4 h-4 ${trendColor}`} />}
                      <span className={`${trendColor} ml-1`}>{Math.abs(Number(m.delta)).toFixed(1)}%</span>
                      <span className="ml-2 text-gray-400">vs last month</span>
                    </>
                  ) : (
                    <span className="text-gray-400">—</span>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
