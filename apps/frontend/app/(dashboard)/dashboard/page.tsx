'use client';

import { useQuery } from '@tanstack/react-query';
import { dashboardApi } from '@/lib/api';
import { Header } from '@/components/layout/header';
import { KpiCard } from '@/components/dashboard/kpi-card';
import {
  DollarSign,
  Users,
  Package,
  TrendingUp,
  AlertCircle,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { formatCurrency } from '@/lib/utils';

export default function DashboardPage() {
  const { data: summary, isLoading: loadingSummary } = useQuery({
    queryKey: ['dashboard-summary'],
    queryFn: dashboardApi.getSummary,
  });

  const { data: chartData } = useQuery({
    queryKey: ['revenue-chart'],
    queryFn: () => dashboardApi.getRevenueChart(12),
  });

  const kpis = (summary as any)?.kpis;

  return (
    <div>
      <Header title="Dashboard" subtitle="Business overview" />

      <div className="p-6 space-y-6">
        {loadingSummary ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-32 bg-gray-200 animate-pulse rounded-xl" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
            <KpiCard
              title="Revenue (MTD)"
              value={kpis?.revenue?.value ?? 0}
              growth={kpis?.revenue?.growth}
              icon={DollarSign}
              iconColor="bg-green-100 text-green-600"
              isCurrency
            />
            <KpiCard
              title="Expenses (MTD)"
              value={kpis?.expenses?.value ?? 0}
              icon={TrendingUp}
              iconColor="bg-red-100 text-red-600"
              isCurrency
            />
            <KpiCard
              title="Net Profit"
              value={kpis?.netProfit?.value ?? 0}
              icon={DollarSign}
              iconColor="bg-blue-100 text-blue-600"
              isCurrency
            />
            <KpiCard
              title="Total Assets"
              value={kpis?.totalAssets?.value ?? 0}
              icon={DollarSign}
              iconColor="bg-purple-100 text-purple-600"
              isCurrency
            />
            <KpiCard
              title="Employees"
              value={kpis?.employees?.value ?? 0}
              icon={Users}
              iconColor="bg-yellow-100 text-yellow-600"
            />
            <KpiCard
              title="Products"
              value={kpis?.products?.value ?? 0}
              icon={Package}
              iconColor="bg-indigo-100 text-indigo-600"
            />
          </div>
        )}

        {/* Revenue Chart */}
        <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
          <h2 className="text-base font-semibold text-gray-900 mb-4">Revenue vs Expenses</h2>
          {chartData && Array.isArray(chartData) && chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={chartData as any[]}>
                <defs>
                  <linearGradient id="income" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="expense" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} tick={{ fontSize: 12 }} />
                <Tooltip formatter={(v: any) => formatCurrency(v)} />
                <Legend />
                <Area type="monotone" dataKey="income" stroke="#3b82f6" fill="url(#income)" name="Revenue" />
                <Area type="monotone" dataKey="expense" stroke="#ef4444" fill="url(#expense)" name="Expenses" />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-64 flex items-center justify-center text-gray-400">
              <div className="text-center">
                <AlertCircle className="w-10 h-10 mx-auto mb-2 opacity-40" />
                <p className="text-sm">No transaction data yet</p>
              </div>
            </div>
          )}
        </div>

        {/* Recent Transactions */}
        <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
          <h2 className="text-base font-semibold text-gray-900 mb-4">Recent Transactions</h2>
          {(summary as any)?.recentTransactions?.length > 0 ? (
            <div className="space-y-3">
              {((summary as any).recentTransactions as any[]).map((t: any) => (
                <div key={t.id} className="flex items-center justify-between py-2 border-b border-gray-50">
                  <div>
                    <p className="text-sm font-medium text-gray-900">{t.description}</p>
                    <p className="text-xs text-gray-400">{t.reference} · {new Date(t.date).toLocaleDateString()}</p>
                  </div>
                  <span className={`text-sm font-semibold ${t.type === 'INCOME' ? 'text-green-600' : 'text-red-500'}`}>
                    {t.type === 'INCOME' ? '+' : '-'}{formatCurrency(Number(t.amount))}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-400 text-center py-8">No recent transactions</p>
          )}
        </div>
      </div>
    </div>
  );
}
