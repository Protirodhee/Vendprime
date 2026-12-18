import React from 'react';
import { ArrowUpRight, ArrowDownRight, Minus } from 'lucide-react';
import { AggregatedKPIs } from '../types/dashboard';

interface KpiGridProps {
  kpis: AggregatedKPIs;
}

export const KpiGrid: React.FC<KpiGridProps> = ({ kpis }) => {
  const formatINR = (val: number) => {
    return `₹${Math.round(val).toLocaleString('en-IN')}`;
  };

  const renderTrend = (pct: number) => {
    if (pct > 0) {
      return (
        <span className="inline-flex items-center text-xs font-mono font-semibold text-emerald-600">
          <ArrowUpRight className="w-3.5 h-3.5 mr-0.5" />
          +{pct}%
        </span>
      );
    }
    if (pct < 0) {
      return (
        <span className="inline-flex items-center text-xs font-mono font-semibold text-rose-600">
          <ArrowDownRight className="w-3.5 h-3.5 mr-0.5" />
          {pct}%
        </span>
      );
    }
    return (
      <span className="inline-flex items-center text-xs font-mono font-medium text-slate-400">
        <Minus className="w-3 h-3 mr-0.5" />
        0.0%
      </span>
    );
  };

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
      {/* 1. Total Gross Sales */}
      <div className="bg-white border border-slate-200 rounded-lg p-4 flex flex-col justify-between shadow-xs">
        <div className="text-xs font-medium text-slate-500">Total Gross Revenue</div>
        <div className="my-2">
          <div className="text-2xl font-bold tracking-tight text-slate-900 font-mono tabular-nums">
            {formatINR(kpis.totalSales)}
          </div>
        </div>
        <div className="flex items-center justify-between text-xs text-slate-500 pt-1.5 border-t border-slate-100">
          <span>Period performance</span>
          {renderTrend(kpis.salesGrowthPct)}
        </div>
      </div>

      {/* 2. Total Units Dispensed */}
      <div className="bg-white border border-slate-200 rounded-lg p-4 flex flex-col justify-between shadow-xs">
        <div className="text-xs font-medium text-slate-500">Total Units Dispensed</div>
        <div className="my-2">
          <div className="text-2xl font-bold tracking-tight text-slate-900 font-mono tabular-nums">
            {kpis.totalUnitsSold.toLocaleString('en-IN')}
          </div>
        </div>
        <div className="flex items-center justify-between text-xs text-slate-500 pt-1.5 border-t border-slate-100">
          <span>Total volume</span>
          {renderTrend(kpis.unitsGrowthPct)}
        </div>
      </div>

      {/* 3. Daily Average Realization */}
      <div className="bg-white border border-slate-200 rounded-lg p-4 flex flex-col justify-between shadow-xs">
        <div className="text-xs font-medium text-slate-500">Average Daily Sales</div>
        <div className="my-2">
          <div className="text-2xl font-bold tracking-tight text-slate-900 font-mono tabular-nums">
            {formatINR(kpis.avgDailySales)}
          </div>
        </div>
        <div className="flex items-center justify-between text-xs text-slate-500 pt-1.5 border-t border-slate-100">
          <span>Run-rate per day</span>
          <span className="font-mono text-slate-700">5 Machines</span>
        </div>
      </div>

      {/* 4. Top Performing SKU */}
      <div className="bg-white border border-slate-200 rounded-lg p-4 flex flex-col justify-between shadow-xs">
        <div className="text-xs font-medium text-slate-500">Top Revenue Driver</div>
        <div className="my-2">
          <div className="text-lg font-bold text-slate-900 truncate" title={kpis.topSellingProduct.name}>
            {kpis.topSellingProduct.name}
          </div>
        </div>
        <div className="flex items-center justify-between text-xs text-slate-500 pt-1.5 border-t border-slate-100 font-mono">
          <span className="font-semibold text-slate-900 tabular-nums">
            {formatINR(kpis.topSellingProduct.sales)}
          </span>
          <span className="text-slate-600 tabular-nums">
            {kpis.topSellingProduct.units} units
          </span>
        </div>
      </div>
    </div>
  );
};
