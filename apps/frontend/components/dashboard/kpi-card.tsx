import { cn, formatCurrency, formatPercent } from '@/lib/utils';
import { LucideIcon, TrendingUp, TrendingDown } from 'lucide-react';

interface KpiCardProps {
  title: string;
  value: string | number;
  prefix?: string;
  growth?: number;
  icon: LucideIcon;
  iconColor?: string;
  isCurrency?: boolean;
}

export function KpiCard({
  title,
  value,
  growth,
  icon: Icon,
  iconColor = 'bg-blue-100 text-blue-600',
  isCurrency = false,
}: KpiCardProps) {
  const displayValue = isCurrency
    ? formatCurrency(Number(value))
    : Number(value).toLocaleString();

  const isPositive = growth !== undefined && growth >= 0;

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between mb-4">
        <p className="text-sm font-medium text-gray-500">{title}</p>
        <div className={cn('w-10 h-10 rounded-lg flex items-center justify-center', iconColor)}>
          <Icon className="w-5 h-5" />
        </div>
      </div>

      <p className="text-2xl font-bold text-gray-900">{displayValue}</p>

      {growth !== undefined && (
        <div className={cn('flex items-center gap-1 mt-2 text-sm', isPositive ? 'text-green-600' : 'text-red-500')}>
          {isPositive ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
          <span>{formatPercent(growth)} from last month</span>
        </div>
      )}
    </div>
  );
}
