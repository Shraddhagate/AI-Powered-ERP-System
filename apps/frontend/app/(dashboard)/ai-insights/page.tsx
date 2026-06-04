'use client';

import { useQuery } from '@tanstack/react-query';
import { aiApi } from '@/lib/api';
import { Header } from '@/components/layout/header';
import { formatCurrency, formatPercent } from '@/lib/utils';
import {
  ComposedChart,
  Line,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  ReferenceLine,
} from 'recharts';
import { Brain, TrendingUp, TrendingDown, Minus, AlertTriangle } from 'lucide-react';

export default function AiInsightsPage() {
  const { data: forecast, isLoading: loadingForecast } = useQuery({
    queryKey: ['forecast'],
    queryFn: () => aiApi.getForecast(6),
  });

  const { data: insights } = useQuery({
    queryKey: ['insights'],
    queryFn: aiApi.getInsights,
  });

  const { data: inventoryForecast } = useQuery({
    queryKey: ['inventory-forecast'],
    queryFn: aiApi.getInventoryForecast,
  });

  const forecastData = Array.isArray(forecast) ? forecast : [];
  const insight = insights as any;
  const invForecast = Array.isArray(inventoryForecast) ? inventoryForecast : [];

  const TrendIcon = insight?.trend === 'GROWING'
    ? TrendingUp
    : insight?.trend === 'DECLINING'
    ? TrendingDown
    : Minus;

  const trendColor = insight?.trend === 'GROWING'
    ? 'text-green-600'
    : insight?.trend === 'DECLINING'
    ? 'text-red-500'
    : 'text-gray-500';

  return (
    <div>
      <Header title="AI Insights" subtitle="Forecasting & Business Intelligence" />
      <div className="p-6 space-y-6">

        {/* Revenue Insights Banner */}
        {insight && (
          <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-xl p-6 text-white">
            <div className="flex items-center gap-3 mb-4">
              <Brain className="w-6 h-6" />
              <h2 className="font-semibold text-lg">Revenue Intelligence</h2>
            </div>
            <div className="grid grid-cols-3 gap-6">
              <div>
                <p className="text-blue-200 text-sm mb-1">This Month</p>
                <p className="text-2xl font-bold">{formatCurrency(insight.currentMonthRevenue)}</p>
              </div>
              <div>
                <p className="text-blue-200 text-sm mb-1">Last Month</p>
                <p className="text-2xl font-bold">{formatCurrency(insight.previousMonthRevenue)}</p>
              </div>
              <div>
                <p className="text-blue-200 text-sm mb-1">Growth</p>
                <div className={`flex items-center gap-2 ${trendColor}`}>
                  <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
                    <TrendIcon className="w-4 h-4 text-white" />
                  </div>
                  <p className="text-2xl font-bold text-white">{formatPercent(insight.growthRate)}</p>
                </div>
              </div>
            </div>
            {insight.insights?.length > 0 && (
              <div className="mt-4 pt-4 border-t border-blue-500 space-y-1">
                {insight.insights.map((ins: string, i: number) => (
                  <p key={i} className="text-blue-100 text-sm flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-blue-300 rounded-full" /> {ins}
                  </p>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Demand Forecast Chart */}
        <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-2">
            <Brain className="w-4 h-4 text-blue-600" />
            <h2 className="font-semibold text-gray-900">Revenue Demand Forecast</h2>
            <span className="ml-auto text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">
              Moving Average + Trend Analysis
            </span>
          </div>
          <p className="text-xs text-gray-400 mb-4">Shaded bars = forecast. Solid bars = historical actuals.</p>

          {loadingForecast ? (
            <div className="h-64 flex items-center justify-center text-gray-400">Loading forecast...</div>
          ) : (
            <ResponsiveContainer width="100%" height={320}>
              <ComposedChart data={forecastData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="period" tick={{ fontSize: 11 }} />
                <YAxis tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} tick={{ fontSize: 11 }} />
                <Tooltip
                  formatter={(v: any, name: string) => [formatCurrency(v), name]}
                  labelFormatter={(l) => `Period: ${l}`}
                />
                <Legend />
                <ReferenceLine x={forecastData.findIndex((d: any) => !d.actual) > 0
                  ? forecastData[forecastData.findIndex((d: any) => !d.actual)]?.period
                  : undefined}
                  stroke="#94a3b8" strokeDasharray="4 4" label={{ value: 'Forecast →', fontSize: 11 }} />
                <Bar dataKey="actual" fill="#3b82f6" name="Actual" radius={[3, 3, 0, 0]} />
                <Bar dataKey="forecast" fill="#93c5fd" name="Forecast" radius={[3, 3, 0, 0]} opacity={0.7} />
                <Line type="monotone" dataKey="forecast" stroke="#1d4ed8" dot={false} strokeWidth={2} name="Trend" />
              </ComposedChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Inventory Forecast */}
        <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <AlertTriangle className="w-4 h-4 text-orange-500" />
            <h2 className="font-semibold text-gray-900">Inventory Stockout Forecast</h2>
          </div>

          {invForecast.length === 0 ? (
            <div className="py-8 text-center text-gray-400 text-sm">No inventory data available</div>
          ) : (
            <div className="space-y-3">
              {invForecast.map((item: any) => (
                <div key={item.productId}
                  className={`flex items-center justify-between p-4 rounded-lg border ${
                    item.status === 'REORDER_NEEDED' ? 'bg-red-50 border-red-200' : 'bg-green-50 border-green-200'
                  }`}>
                  <div>
                    <p className="font-medium text-gray-900 text-sm">{item.productName}</p>
                    <p className="text-xs text-gray-500 mt-0.5">
                      Stock: <strong>{item.currentStock}</strong> · Reorder at: <strong>{item.reorderPoint}</strong> ·
                      Est. stockout in <strong className="text-orange-600">{item.estimatedDaysUntilStockout} days</strong>
                    </p>
                  </div>
                  <div className="text-right">
                    <span className={`text-xs font-semibold px-2 py-1 rounded-full ${
                      item.status === 'REORDER_NEEDED'
                        ? 'bg-red-100 text-red-700'
                        : 'bg-green-100 text-green-700'
                    }`}>
                      {item.status === 'REORDER_NEEDED' ? '⚠ Reorder' : '✓ OK'}
                    </span>
                    {item.status === 'REORDER_NEEDED' && (
                      <p className="text-xs text-gray-400 mt-1">Suggest: order {item.recommendedOrderQty} units</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
