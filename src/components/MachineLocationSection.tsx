import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Cell,
  PieChart,
  Pie,
} from 'recharts';
import { MapPin, Cpu, IndianRupee, ShoppingBag, Boxes, Award, CheckCircle } from 'lucide-react';
import { MachinePerformanceItem } from '../types/dashboard';

interface MachineLocationSectionProps {
  machines: MachinePerformanceItem[];
  onSelectMachine?: (machineId: string) => void;
  onSelectLocation?: (location: string) => void;
}

export const MachineLocationSection: React.FC<MachineLocationSectionProps> = ({
  machines,
  onSelectMachine,
}) => {
  const COLORS = ['#4f46e5', '#059669', '#0284c7', '#d97706', '#7c3aed'];

  const CustomBarTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload as MachinePerformanceItem;
      return (
        <div className="bg-white border border-slate-200 rounded-lg p-3 shadow-lg font-sans">
          <div className="text-xs font-bold text-slate-900 pb-1.5 border-b border-slate-100 flex items-center justify-between gap-4">
            <span className="font-mono text-indigo-700">{data.machineId}</span>
            <span className="text-slate-600">{data.location}</span>
          </div>
          <div className="space-y-1 pt-1.5 text-xs">
            <div className="flex items-center justify-between gap-4">
              <span className="text-slate-600">Total Gross Sales:</span>
              <span className="font-mono font-bold text-slate-900 tabular-nums">
                ₹{Math.round(data.totalSales).toLocaleString('en-IN')}
              </span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className="text-slate-600">Units Dispensed:</span>
              <span className="font-mono font-bold text-emerald-700 tabular-nums">
                {data.unitsSold.toLocaleString('en-IN')}
              </span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className="text-slate-600">Current Stock:</span>
              <span className="font-mono text-slate-800 tabular-nums">
                {data.currentInventory} units
              </span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className="text-slate-600">Top SKU:</span>
              <span className="font-mono text-amber-700 font-semibold">{data.topProduct}</span>
            </div>
            <div className="flex items-center justify-between gap-4 pt-1 border-t border-slate-100 text-[11px]">
              <span className="text-slate-500">Revenue Contribution:</span>
              <span className="font-mono text-indigo-700 font-bold">{data.revenueSharePct}%</span>
            </div>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-4">
      {/* Visual Comparison Grid: Bar comparison & Fleet Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Left 2 Cols: Location / Machine Sales Comparison Chart */}
        <div className="lg:col-span-2 bg-white border border-slate-200/90 rounded-xl p-4 sm:p-5 flex flex-col justify-between shadow-2xs">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
            <div>
              <h2 className="text-sm font-bold text-slate-900 tracking-wide">
                Machine &amp; Location Revenue Benchmark
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Gross sales volume across Jaipur vending terminals (2-year startup operations).
              </p>
            </div>
            <span className="text-xs font-mono text-slate-500">
              5 Terminals Active
            </span>
          </div>

          <div className="w-full h-64 sm:h-72">
            {machines.length === 0 ? (
              <div className="w-full h-full flex items-center justify-center text-slate-400 text-xs">
                No machine performance data for active filters.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={machines} margin={{ top: 10, right: 10, left: 10, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                  <XAxis
                    dataKey="location"
                    stroke="#94a3b8"
                    tick={{ fontSize: 11, fill: '#64748b' }}
                    tickLine={false}
                    axisLine={{ stroke: '#e2e8f0' }}
                  />
                  <YAxis
                    stroke="#94a3b8"
                    tick={{ fontSize: 11, fill: '#64748b' }}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(val) => `₹${val}`}
                  />
                  <Tooltip content={<CustomBarTooltip />} />
                  <Bar dataKey="totalSales" name="Sales (₹)" radius={[4, 4, 0, 0]}>
                    {machines.map((_, index) => (
                      <Cell key={`bar-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Right 1 Col: Market Revenue Share Donut */}
        <div className="bg-white border border-slate-200/90 rounded-xl p-4 sm:p-5 flex flex-col justify-between shadow-2xs">
          <div className="mb-2 pb-2 border-b border-slate-100">
            <h2 className="text-sm font-bold text-slate-900 tracking-wide">
              Revenue Contribution Share
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Terminal volume proportionality.
            </p>
          </div>

          <div className="w-full h-48">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={machines}
                  dataKey="totalSales"
                  nameKey="location"
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={75}
                  paddingAngle={3}
                >
                  {machines.map((_, index) => (
                    <Cell key={`slice-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip content={<CustomBarTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-1.5 pt-2 border-t border-slate-100 text-xs">
            {machines.map((m, idx) => (
              <div key={m.machineId} className="flex items-center justify-between text-slate-700">
                <span className="flex items-center gap-1.5 truncate">
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: COLORS[idx % COLORS.length] }}
                  ></span>
                  <span className="truncate">{m.location}</span>
                </span>
                <span className="font-mono text-slate-600 font-semibold tabular-nums shrink-0">
                  {m.revenueSharePct}%
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Detailed Machine Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3">
        {machines.map((m) => (
          <div
            key={m.machineId}
            className="bg-white border border-slate-200/90 hover:border-slate-300 rounded-xl p-4 flex flex-col justify-between shadow-2xs transition-all"
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-mono font-bold text-indigo-700 flex items-center gap-1">
                  <Cpu className="w-3.5 h-3.5" />
                  {m.machineId}
                </span>
                <span className="text-[10px] font-mono text-emerald-700 font-semibold flex items-center gap-1 bg-emerald-50 border border-emerald-200 rounded px-1.5 py-0.2">
                  <CheckCircle className="w-2.5 h-2.5" /> Online
                </span>
              </div>

              <h3 className="text-sm font-bold text-slate-900 mb-2 flex items-center gap-1 truncate" title={m.location}>
                <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span>{m.location}</span>
              </h3>

              <div className="space-y-2 pt-2 border-t border-slate-100 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-slate-600 flex items-center gap-1">
                    <IndianRupee className="w-3.5 h-3.5 text-indigo-600" /> Sales:
                  </span>
                  <span className="font-mono font-bold text-slate-900 tabular-nums">
                    ₹{Math.round(m.totalSales).toLocaleString('en-IN')}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-slate-600 flex items-center gap-1">
                    <ShoppingBag className="w-3.5 h-3.5 text-emerald-600" /> Units Sold:
                  </span>
                  <span className="font-mono text-slate-800 font-medium tabular-nums">
                    {m.unitsSold.toLocaleString('en-IN')}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-slate-600 flex items-center gap-1">
                    <Boxes className="w-3.5 h-3.5 text-blue-600" /> Inventory:
                  </span>
                  <span className="font-mono text-slate-800 font-medium tabular-nums">
                    {m.currentInventory} units
                  </span>
                </div>

                <div className="flex items-center justify-between pt-1 border-t border-slate-100 text-[11px]">
                  <span className="text-slate-500 flex items-center gap-1">
                    <Award className="w-3 h-3 text-amber-600" /> Best Seller:
                  </span>
                  <span className="font-mono text-amber-800 font-semibold truncate max-w-[110px]" title={m.topProduct}>
                    {m.topProduct}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between">
              <span className="text-[11px] text-slate-500 font-mono">
                Share: {m.revenueSharePct}%
              </span>
              <button
                onClick={() => onSelectMachine && onSelectMachine(m.machineId)}
                className="text-[11px] font-semibold text-indigo-600 hover:text-indigo-800 cursor-pointer"
              >
                Filter Terminal &rarr;
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
