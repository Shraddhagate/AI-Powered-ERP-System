import React from 'react';
import { formatCurrency } from '@/lib/utils';

export default function EquityTable({ items }: { items: Array<any> }) {
  return (
    <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
      <h3 className="text-sm font-semibold text-gray-900 mb-3">Equity</h3>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="text-xs text-gray-500 bg-gray-50">
            <tr>
              <th className="px-3 py-2 text-left">Source</th>
              <th className="px-3 py-2 text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {items.map((a) => (
              <tr key={a.id} className="hover:bg-gray-50">
                <td className="px-3 py-2">{a.source}</td>
                <td className="px-3 py-2 text-right font-semibold">{formatCurrency(a.amount)}</td>
              </tr>
            ))}
            {items.length === 0 && (
              <tr><td colSpan={2} className="px-3 py-6 text-center text-gray-400">No equity entries</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
