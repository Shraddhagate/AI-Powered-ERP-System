import React from 'react';

export default function FinancialSummary({ totals, balanced, equationDiff }: { totals: any; balanced: boolean; equationDiff: number }) {
  return (
    <div className={`rounded-xl p-4 ${balanced ? 'bg-green-50 border border-green-100' : 'bg-yellow-50 border border-yellow-100'}`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-700">Accounting Equation</p>
          <p className="mt-1 text-lg font-semibold text-gray-900">Assets = Liabilities + Equity</p>
        </div>
        <div className="text-right">
          <p className="text-sm text-gray-500">Status</p>
          <p className={`mt-1 font-semibold ${balanced ? 'text-green-700' : 'text-yellow-700'}`}>{balanced ? 'Balanced' : 'Mismatch'}</p>
        </div>
      </div>
      {!balanced && (
        <div className="mt-3 text-sm text-yellow-800">Difference: {equationDiff.toFixed(2)}</div>
      )}
    </div>
  );
}
