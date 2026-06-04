import React from 'react';
import { formatCurrency } from '@/lib/utils';

export default function AssetsTable({ assets }: { assets: Array<any> }) {
  return (
    <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
      <h3 className="text-sm font-semibold text-gray-900 mb-3">Assets</h3>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="text-xs text-gray-500 bg-gray-50">
            <tr>
              <th className="px-3 py-2 text-left">Asset Name</th>
              <th className="px-3 py-2 text-left">Category</th>
              <th className="px-3 py-2 text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {assets.map((a) => (
              <tr key={a.id} className="hover:bg-gray-50">
                <td className="px-3 py-2">{a.name}</td>
                <td className="px-3 py-2 text-sm text-gray-500">{a.category}</td>
                <td className="px-3 py-2 text-right font-semibold">{formatCurrency(a.amount)}</td>
              </tr>
            ))}
            {assets.length === 0 && (
              <tr><td colSpan={3} className="px-3 py-6 text-center text-gray-400">No assets available</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
