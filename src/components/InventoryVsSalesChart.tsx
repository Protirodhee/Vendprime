import React, { useState } from 'react';
import {
  ResponsiveContainer,
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  ZAxis,
  Tooltip,
  CartesianGrid,
  Cell,
  BarChart,
  Bar,
  Legend,
} from 'recharts';
import { Layers, AlertCircle, CheckCircle2, TrendingUp, BarChart2 } from 'lucide-react';
import { ProductDemandItem } from '../types/dashboard';

interface InventoryVsSalesChartProps {
  products: ProductDemandItem[];
}

export const InventoryVsSalesChart: React.FC<InventoryVsSalesChartProps> = ({ products }) => {
  const [viewMode, setViewMode] = useState<'matrix' | 'bars'>('matrix');

  // Calculate averages for quadrant classification
  const avgUnits = products.reduce((acc, p) => acc + p.unitsSold, 0) / (products.length || 1);
  const avgInventory = products.reduce((acc, p) => acc + p.currentStock, 0) / (products.length || 1);

  // Group products into actionable operational buckets
  const urgentRestock = products.filter(
    (p) => p.currentStock <= p.reorderLevel && p.unitsSold >= avgUnits * 0.8
  );
  const overstocked = products.filter(
    (p) => p.currentStock > avgInventory * 1.2 && p.unitsSold < avgUnits * 0.9
  );
  const healthyFlow = products.filter(
    (p) => p.currentStock > p.reorderLevel && p.unitsSold >= avgUnits * 0.8
  );

  const CustomScatterTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload as ProductDemandItem;
      const isUrgent = data.currentStock <= data.reorderLevel;
      const isOverstocked = data.currentStock > avgInventory * 1.2 && data.unitsSold < avgUnits * 0.9;

      return (
        <div className="bg-white border border-slate-200 rounded-lg p-3 shadow-lg font-sans">
          <div className="text-xs font-bold text-slate-900 pb-1 border-b border-slate-100 flex items-center justify-between gap-4">
            <span>{data.product}</span>
            <span className="font-mono text-indigo-700 text-[11px] font-semibold">₹{data.unitPrice}/unit</span>
          </div>
          <div className="space-y-1 pt-1.5 text-xs">
            <div className="flex items-center justify-between gap-4">
              <span className="text-slate-600">Total Units Sold:</span>
              <span className="font-mono font-bold text-slate-900 tabular-nums">{data.unitsSold} units</span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className="text-slate-600">Current Stock:</span>
              <span className={`font-mono font-bold tabular-nums ${isUrgent ? 'text-amber-700' : 'text-slate-900'}`}>
                {data.currentStock} units
              </span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className="text-slate-600">Reorder Threshold:</span>
              <span className="font-mono text-slate-500 tabular-nums">{data.reorderLevel} units</span>
            </div>
            <div className="pt-1.5 border-t border-slate-100 text-[11px] font-mono">
              {isUrgent ? (
                <span className="text-amber-700 font-semibold flex items-center gap-1">
                  &bull; Approaching/Below Reorder - Restock Urgency
                </span>
              ) : isOverstocked ? (
                <span className="text-blue-700 font-semibold flex items-center gap-1">
                  &bull; High Inventory / Slow Turnover (Stagnant Capital)
                </span>
              ) : (
                <span className="text-emerald-700 font-semibold flex items-center gap-1">
                  &bull; Balanced Velocity & Supply
                </span>
              )}
            </div>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-white border border-slate-200/90 rounded-xl p-4 sm:p-5 flex flex-col justify-between shadow-2xs">
      {/* Header and Mode Selector */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4 pb-3 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-bold text-slate-900 tracking-wide">
              Inventory vs. Sales Turnover Matrix
            </h2>
            <span className="text-xs text-slate-500 font-sans hidden md:inline">
              · Stockout Risk &amp; Dead Stock Audit
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Compare SKU sales velocity against remaining shelf stock to identify restocking needs vs slow movers.
          </p>
        </div>

        {/* View mode toggle */}
        <div className="flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-200">
          <button
            onClick={() => setViewMode('matrix')}
            className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer flex items-center gap-1 ${
              viewMode === 'matrix' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Layers className="w-3 h-3" />
            <span>Scatter Matrix</span>
          </button>
          <button
            onClick={() => setViewMode('bars')}
            className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer flex items-center gap-1 ${
              viewMode === 'bars' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <BarChart2 className="w-3 h-3" />
            <span>Grouped Bars</span>
          </button>
        </div>
      </div>

      {/* 3 Strategic Classification Chips */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mb-4">
        <div className="bg-amber-50/60 border border-amber-200 rounded-lg p-2.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
            <div>
              <div className="text-xs font-bold text-amber-900">Restock Urgency</div>
              <div className="text-[11px] text-amber-700">High Velocity &amp; Low Stock</div>
            </div>
          </div>
          <span className="text-xs font-mono font-bold text-amber-800 tabular-nums">
            {urgentRestock.length} SKUs
          </span>
        </div>

        <div className="bg-emerald-50/60 border border-emerald-200 rounded-lg p-2.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <div>
              <div className="text-xs font-bold text-emerald-900">Optimal Turnover</div>
              <div className="text-[11px] text-emerald-700">Healthy Sales &amp; Stock Buffer</div>
            </div>
          </div>
          <span className="text-xs font-mono font-bold text-emerald-800 tabular-nums">
            {healthyFlow.length} SKUs
          </span>
        </div>

        <div className="bg-blue-50/60 border border-blue-200 rounded-lg p-2.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-blue-600 shrink-0" />
            <div>
              <div className="text-xs font-bold text-blue-900">Overstock / Slow Moving</div>
              <div className="text-[11px] text-blue-700">Low Sales &amp; High Stock</div>
            </div>
          </div>
          <span className="text-xs font-mono font-bold text-blue-800 tabular-nums">
            {overstocked.length} SKUs
          </span>
        </div>
      </div>

      {/* Chart Canvas */}
      <div className="w-full h-72 sm:h-80">
        {products.length === 0 ? (
          <div className="w-full h-full flex items-center justify-center text-slate-400 text-xs">
            No products available for comparison.
          </div>
        ) : viewMode === 'matrix' ? (
          <ResponsiveContainer width="100%" height="100%">
            <ScatterChart margin={{ top: 15, right: 20, bottom: 20, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis
                type="number"
                dataKey="unitsSold"
                name="Units Sold"
                stroke="#94a3b8"
                tick={{ fontSize: 11, fill: '#64748b' }}
                tickLine={false}
                axisLine={{ stroke: '#e2e8f0' }}
                label={{
                  value: 'Sales Velocity (Units Sold) →',
                  position: 'insideBottom',
                  offset: -12,
                  fill: '#64748b',
                  fontSize: 11,
                }}
              />
              <YAxis
                type="number"
                dataKey="currentStock"
                name="Current Stock"
                stroke="#94a3b8"
                tick={{ fontSize: 11, fill: '#64748b' }}
                tickLine={false}
                axisLine={{ stroke: '#e2e8f0' }}
                label={{
                  value: 'Current Inventory (Units) →',
                  angle: -90,
                  position: 'insideLeft',
                  offset: 15,
                  fill: '#64748b',
                  fontSize: 11,
                }}
              />
              <ZAxis range={[70, 70]} />
              <Tooltip content={<CustomScatterTooltip />} />
              <Scatter name="Products" data={products}>
                {products.map((entry, index) => {
                  let fill = '#4f46e5'; // default indigo
                  if (entry.currentStock <= entry.reorderLevel) {
                    fill = '#d97706'; // amber warning
                  } else if (entry.currentStock > avgInventory * 1.2 && entry.unitsSold < avgUnits * 0.9) {
                    fill = '#2563eb'; // blue overstocked
                  } else if (entry.unitsSold >= avgUnits) {
                    fill = '#059669'; // emerald healthy
                  }
                  return <Cell key={`scatter-${index}`} fill={fill} stroke="#ffffff" strokeWidth={1.5} />;
                })}
              </Scatter>
            </ScatterChart>
          </ResponsiveContainer>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={products}
              margin={{ top: 15, right: 10, left: 0, bottom: 25 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
              <XAxis
                dataKey="product"
                stroke="#94a3b8"
                tick={{ fontSize: 10, fill: '#64748b' }}
                angle={-30}
                textAnchor="end"
                interval={0}
              />
              <YAxis
                stroke="#94a3b8"
                tick={{ fontSize: 11, fill: '#64748b' }}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip content={<CustomScatterTooltip />} />
              <Legend verticalAlign="top" align="right" height={28} wrapperStyle={{ fontSize: '11px', color: '#64748b' }} />
              <Bar dataKey="unitsSold" name="Units Sold" fill="#4f46e5" radius={[3, 3, 0, 0]} />
              <Bar dataKey="currentStock" name="Current Stock" fill="#94a3b8" radius={[3, 3, 0, 0]} />
              <Bar dataKey="reorderLevel" name="Reorder Trigger" fill="#d97706" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
};
