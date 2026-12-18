import React from 'react';
import { RotateCcw, Search } from 'lucide-react';
import { FilterState } from '../types/dashboard';
import { MACHINES, PRODUCT_CATALOG } from '../data/mockData';

interface FilterBarProps {
  filters: FilterState;
  onFilterChange: (filters: FilterState) => void;
  onResetFilters: () => void;
  activeFilterCount: number;
}

export const FilterBar: React.FC<FilterBarProps> = ({
  filters,
  onFilterChange,
  onResetFilters,
  activeFilterCount,
}) => {
  const handleTextChange = (key: keyof FilterState, value: string) => {
    onFilterChange({
      ...filters,
      [key]: value,
    });
  };

  const locations = Array.from(new Set(MACHINES.map((m) => m.location)));

  return (
    <div className="bg-white border border-slate-200 rounded-lg p-3.5 shadow-xs">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-3">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-slate-900 tracking-wide uppercase font-mono">
            Filters
          </span>
          {activeFilterCount > 0 && (
            <span className="text-[11px] font-mono font-medium text-slate-700 bg-slate-100 border border-slate-200 rounded px-1.5 py-0.2">
              {activeFilterCount} active
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <div className="relative flex-1 sm:w-60">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search product, machine, location..."
              value={filters.searchQuery}
              onChange={(e) => handleTextChange('searchQuery', e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-md text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-slate-400 transition-colors"
            />
          </div>

          {activeFilterCount > 0 && (
            <button
              onClick={onResetFilters}
              className="px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-md transition-colors flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3 text-slate-500" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2 pt-2.5 border-t border-slate-100 text-xs">
        <div>
          <label className="block text-[11px] font-medium text-slate-500 mb-1">Time Horizon</label>
          <select
            value={filters.dateRange}
            onChange={(e) => handleTextChange('dateRange', e.target.value as any)}
            className="w-full text-xs bg-white border border-slate-200 text-slate-800 rounded-md px-2 py-1.5 focus:outline-none focus:border-slate-400"
          >
            <option value="all">All 30 Days</option>
            <option value="7d">Last 7 Days</option>
            <option value="14d">Last 14 Days</option>
            <option value="30d">Last 30 Days</option>
            <option value="custom">Custom Range</option>
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-medium text-slate-500 mb-1">Product</label>
          <select
            value={filters.product}
            onChange={(e) => handleTextChange('product', e.target.value)}
            className="w-full text-xs bg-white border border-slate-200 text-slate-800 rounded-md px-2 py-1.5 focus:outline-none focus:border-slate-400 truncate"
          >
            <option value="all">All Products (8)</option>
            {PRODUCT_CATALOG.map((p) => (
              <option key={p.id} value={p.name}>
                {p.name} (₹{p.unitPrice})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-medium text-slate-500 mb-1">Machine</label>
          <select
            value={filters.machineId}
            onChange={(e) => handleTextChange('machineId', e.target.value)}
            className="w-full text-xs bg-white border border-slate-200 text-slate-800 rounded-md px-2 py-1.5 focus:outline-none focus:border-slate-400"
          >
            <option value="all">All Machines (5)</option>
            {MACHINES.map((m) => (
              <option key={m.id} value={m.id}>
                {m.id} - {m.location}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-medium text-slate-500 mb-1">Location</label>
          <select
            value={filters.location}
            onChange={(e) => handleTextChange('location', e.target.value)}
            className="w-full text-xs bg-white border border-slate-200 text-slate-800 rounded-md px-2 py-1.5 focus:outline-none focus:border-slate-400"
          >
            <option value="all">All Locations</option>
            {locations.map((loc) => (
              <option key={loc} value={loc}>
                {loc}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-medium text-slate-500 mb-1">Demand Level</label>
          <select
            value={filters.demandLevel}
            onChange={(e) => handleTextChange('demandLevel', e.target.value)}
            className="w-full text-xs bg-white border border-slate-200 text-slate-800 rounded-md px-2 py-1.5 focus:outline-none focus:border-slate-400"
          >
            <option value="all">All Levels</option>
            <option value="High">High Demand</option>
            <option value="Medium">Medium Demand</option>
            <option value="Low">Low Demand</option>
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-medium text-slate-500 mb-1">Stock Status</label>
          <select
            value={filters.stockStatus}
            onChange={(e) => handleTextChange('stockStatus', e.target.value)}
            className="w-full text-xs bg-white border border-slate-200 text-slate-800 rounded-md px-2 py-1.5 focus:outline-none focus:border-slate-400"
          >
            <option value="all">All Statuses</option>
            <option value="In Stock">In Stock</option>
            <option value="Low Stock">Low Stock</option>
            <option value="Out of Stock">Out of Stock</option>
          </select>
        </div>
      </div>

      {filters.dateRange === 'custom' && (
        <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center gap-3 text-xs">
          <span className="text-slate-500">Date Range:</span>
          <input
            type="date"
            value={filters.startDate}
            onChange={(e) => handleTextChange('startDate', e.target.value)}
            className="bg-white border border-slate-200 text-slate-800 rounded px-2 py-1 font-mono text-xs"
          />
          <span className="text-slate-400">to</span>
          <input
            type="date"
            value={filters.endDate}
            onChange={(e) => handleTextChange('endDate', e.target.value)}
            className="bg-white border border-slate-200 text-slate-800 rounded px-2 py-1 font-mono text-xs"
          />
        </div>
      )}
    </div>
  );
};
