'use client';

import { Search, X } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface FilterOption {
  value: string;
  label: string;
}

export interface FilterConfig {
  key: string;
  placeholder: string;
  options: FilterOption[];
}

interface SearchFilterBarProps {
  search: string;
  onSearchChange: (v: string) => void;
  searchPlaceholder?: string;
  filters?: FilterConfig[];
  filterValues?: Record<string, string>;
  onFilterChange?: (key: string, value: string) => void;
  resultCount?: number;
  totalCount?: number;
  className?: string;
}

export function SearchFilterBar({
  search,
  onSearchChange,
  searchPlaceholder = 'Search…',
  filters = [],
  filterValues = {},
  onFilterChange,
  resultCount,
  totalCount,
  className,
}: SearchFilterBarProps) {
  const hasActiveFilters = search.length > 0 || Object.values(filterValues).some((v) => v !== '');

  const clearAll = () => {
    onSearchChange('');
    filters.forEach((f) => onFilterChange?.(f.key, ''));
  };

  return (
    <div className={cn('flex flex-wrap items-center gap-2', className)}>
      {/* Search input */}
      <div className="relative flex-1 min-w-48">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400 pointer-events-none" />
        <input
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={searchPlaceholder}
          className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white"
        />
        {search && (
          <button onClick={() => onSearchChange('')}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-300 hover:text-gray-500">
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Filter dropdowns */}
      {filters.map((f) => (
        <select
          key={f.key}
          value={filterValues[f.key] ?? ''}
          onChange={(e) => onFilterChange?.(f.key, e.target.value)}
          className={cn(
            'px-3 py-2 text-sm border rounded-lg outline-none bg-white focus:ring-2 focus:ring-blue-500 transition-colors',
            filterValues[f.key] ? 'border-blue-400 text-blue-700 font-medium' : 'border-gray-200 text-gray-600',
          )}
        >
          <option value="">{f.placeholder}</option>
          {f.options.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
      ))}

      {/* Clear all */}
      {hasActiveFilters && (
        <button onClick={clearAll}
          className="flex items-center gap-1 px-2.5 py-2 text-xs text-gray-500 hover:text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
          <X className="w-3 h-3" /> Clear
        </button>
      )}

      {/* Result count */}
      {resultCount !== undefined && totalCount !== undefined && (
        <span className="ml-auto text-xs text-gray-400 whitespace-nowrap">
          {resultCount === totalCount
            ? `${totalCount} result${totalCount !== 1 ? 's' : ''}`
            : `${resultCount} of ${totalCount}`}
        </span>
      )}
    </div>
  );
}
