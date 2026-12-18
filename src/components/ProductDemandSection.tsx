import React from 'react';
import {
  TrendingUp,
  TrendingDown,
  Minus,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react';
import { ProductDemandItem } from '../types/dashboard';

interface ProductDemandSectionProps {
  products: ProductDemandItem[];
}

export const ProductDemandSection: React.FC<ProductDemandSectionProps> = ({ products }) => {
  const sortedByUnits = [...products].sort((a, b) => b.unitsSold - a.unitsSold);
  const mostDemanded = sortedByUnits[0];

  const sortedByGrowth = [...products].sort((a, b) => b.trendDeltaPct - a.trendDeltaPct);
  const topIncreasing = sortedByGrowth.find((p) => p.trendDeltaPct > 0);

  const sortedByDrop = [...products].sort((a, b) => a.trendDeltaPct - b.trendDeltaPct);
  const topDeclining = sortedByDrop.find((p) => p.trendDeltaPct < 0);

  const consistentlyLow = products.filter((p) => p.demandLevel === 'Low');

  const renderTrendIcon = (trend: ProductDemandItem['demandTrend'], delta: number) => {
    if (trend === 'Increasing') {
      return (
        <span className="inline-flex items-center text-emerald-600 font-mono text-xs font-semibold">
          <ArrowUpRight className="w-3.5 h-3.5 mr-0.5" />
          +{delta}%
        </span>
      );
    }
    if (trend === 'Declining') {
      return (
        <span className="inline-flex items-center text-rose-600 font-mono text-xs font-semibold">
          <ArrowDownRight className="w-3.5 h-3.5 mr-0.5" />
          {delta}%
        </span>
      );
    }
    return (
      <span className="inline-flex items-center text-slate-400 font-mono text-xs font-medium">
        <Minus className="w-3 h-3 mr-0.5" />
        Stable
      </span>
    );
  };

  const renderDemandBadge = (level: ProductDemandItem['demandLevel']) => {
    if (level === 'High') {
      return (
        <span className="text-[11px] font-mono font-medium text-emerald-700 bg-emerald-50 border border-emerald-200/80 rounded px-2 py-0.5">
          High Demand
        </span>
      );
    }
    if (level === 'Medium') {
      return (
        <span className="text-[11px] font-mono font-medium text-slate-700 bg-slate-100 border border-slate-200/80 rounded px-2 py-0.5">
          Medium Demand
        </span>
      );
    }
    return (
      <span className="text-[11px] font-mono font-medium text-slate-500 bg-slate-50 border border-slate-200/60 rounded px-2 py-0.5">
        Low Demand
      </span>
    );
  };

  return (
    <div className="space-y-4">
      {/* 4 Spotlight Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-xs">
          <div className="text-xs font-medium text-slate-500">Most Demanded SKU</div>
          <div className="my-1.5 text-base font-bold text-slate-900 truncate">
            {mostDemanded?.product || 'N/A'}
          </div>
          <div className="text-xs text-slate-500 font-mono pt-1 border-t border-slate-100 flex items-center justify-between">
            <span>{mostDemanded?.unitsSold || 0} units total</span>
            <span className="font-semibold text-slate-800">~{mostDemanded?.avgDailyUnits || 0}/day</span>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-xs">
          <div className="text-xs font-medium text-slate-500">Fastest Accelerating</div>
          <div className="my-1.5 text-base font-bold text-slate-900 truncate">
            {topIncreasing?.product || 'Stable Baseline'}
          </div>
          <div className="text-xs text-slate-500 font-mono pt-1 border-t border-slate-100 flex items-center justify-between">
            <span>Velocity shift</span>
            {topIncreasing && renderTrendIcon(topIncreasing.demandTrend, topIncreasing.trendDeltaPct)}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-xs">
          <div className="text-xs font-medium text-slate-500">Sharpest Decline</div>
          <div className="my-1.5 text-base font-bold text-slate-900 truncate">
            {topDeclining?.product || 'None flagged'}
          </div>
          <div className="text-xs text-slate-500 font-mono pt-1 border-t border-slate-100 flex items-center justify-between">
            <span>Velocity drop</span>
            {topDeclining && renderTrendIcon(topDeclining.demandTrend, topDeclining.trendDeltaPct)}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-xs">
          <div className="text-xs font-medium text-slate-500">Low Velocity Items</div>
          <div className="my-1.5 text-base font-bold text-slate-900">
            {consistentlyLow.length} Products
          </div>
          <div className="text-xs text-slate-500 truncate pt-1 border-t border-slate-100">
            {consistentlyLow.map((p) => p.product).join(', ')}
          </div>
        </div>
      </div>

      {/* Demand Table */}
      <div className="bg-white border border-slate-200 rounded-lg p-4 sm:p-5 shadow-xs">
        <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-100">
          <div>
            <h2 className="text-sm font-bold text-slate-900 tracking-tight">
              Product Demand &amp; Velocity Classification
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Empirical demand tiers based on daily units dispensed across the fleet.
            </p>
          </div>
          <div className="text-xs font-mono text-slate-500">
            8 Catalog Products
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 font-mono uppercase text-[11px]">
                <th className="py-2.5 px-3">Product Name</th>
                <th className="py-2.5 px-3">Category</th>
                <th className="py-2.5 px-3 text-right">Units Sold</th>
                <th className="py-2.5 px-3 text-right">Daily Velocity</th>
                <th className="py-2.5 px-3">Demand Tier</th>
                <th className="py-2.5 px-3 text-right">Demand Trend</th>
                <th className="py-2.5 px-3 text-right">Gross Receipts</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-sans">
              {products.map((item) => (
                <tr key={item.product} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-2.5 px-3 font-semibold text-slate-900">
                    {item.product}
                  </td>
                  <td className="py-2.5 px-3 text-slate-500">
                    {item.category}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono font-medium text-slate-800 tabular-nums">
                    {item.unitsSold}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono text-slate-600 tabular-nums">
                    ~{item.avgDailyUnits}/day
                  </td>
                  <td className="py-2.5 px-3">
                    {renderDemandBadge(item.demandLevel)}
                  </td>
                  <td className="py-2.5 px-3 text-right">
                    {renderTrendIcon(item.demandTrend, item.trendDeltaPct)}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-900 tabular-nums">
                    ₹{Math.round(item.salesAmount).toLocaleString('en-IN')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
