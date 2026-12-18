import React, { useState } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';
import { Calendar } from 'lucide-react';
import { TimeSeriesPoint } from '../types/dashboard';

interface SalesOverviewChartProps {
  data: TimeSeriesPoint[];
  granularity: 'daily' | 'weekly' | 'monthly';
  onGranularityChange: (granularity: 'daily' | 'weekly' | 'monthly') => void;
}

export const SalesOverviewChart: React.FC<SalesOverviewChartProps> = ({
  data,
  granularity,
  onGranularityChange,
}) => {
  const [metricMode, setMetricMode] = useState<'both' | 'sales' | 'units'>('both');

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const dataPoint = payload[0].payload as TimeSeriesPoint;
      return (
        <div className="bg-slate-900 text-white rounded-md p-2.5 shadow-xl text-xs font-sans">
          <div className="font-semibold text-slate-200 pb-1 border-b border-slate-800 flex items-center justify-between gap-4">
            <span>{dataPoint.label}</span>
            <span className="font-mono text-slate-400 text-[10px]">{dataPoint.date}</span>
          </div>
          <div className="space-y-1 pt-1.5 font-mono">
            <div className="flex items-center justify-between gap-4">
              <span className="text-slate-400 font-sans">Sales Amount:</span>
              <span className="font-bold text-white tabular-nums">
                ₹{Math.round(dataPoint.sales).toLocaleString('en-IN')}
              </span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className="text-slate-400 font-sans">Units Sold:</span>
              <span className="font-bold text-emerald-400 tabular-nums">
                {dataPoint.units} units
              </span>
            </div>
          </div>
        </div>
      );
    }
    return null;
  };

  const totalPeriodSales = data.reduce((acc, curr) => acc + curr.sales, 0);
  const totalPeriodUnits = data.reduce((acc, curr) => acc + curr.units, 0);

  return (
    <div className="bg-white border border-slate-200 rounded-lg p-4 sm:p-5 flex flex-col justify-between shadow-xs">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4 pb-3 border-b border-slate-100">
        <div>
          <h2 className="text-sm font-bold text-slate-900 tracking-tight">
            Sales Overview Over Time
          </h2>
          <div className="flex items-center gap-3 text-xs text-slate-500 mt-1">
            <span>
              Total Revenue: <strong className="font-mono text-slate-900 tabular-nums">₹{Math.round(totalPeriodSales).toLocaleString('en-IN')}</strong>
            </span>
            <span aria-hidden="true" className="text-slate-300">·</span>
            <span>
              Total Units: <strong className="font-mono text-slate-900 tabular-nums">{totalPeriodUnits}</strong>
            </span>
          </div>
        </div>

        {/* View toggles */}
        <div className="flex flex-wrap items-center gap-2 self-end sm:self-auto">
          {/* Metric toggle */}
          <div className="flex items-center bg-slate-100 p-0.5 rounded-md border border-slate-200 text-xs">
            <button
              onClick={() => setMetricMode('both')}
              className={`px-2.5 py-1 rounded transition-colors cursor-pointer font-medium ${
                metricMode === 'both' ? 'bg-white text-slate-900 shadow-2xs font-semibold' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Both
            </button>
            <button
              onClick={() => setMetricMode('sales')}
              className={`px-2.5 py-1 rounded transition-colors cursor-pointer font-medium ${
                metricMode === 'sales' ? 'bg-white text-slate-900 shadow-2xs font-semibold' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Sales (₹)
            </button>
            <button
              onClick={() => setMetricMode('units')}
              className={`px-2.5 py-1 rounded transition-colors cursor-pointer font-medium ${
                metricMode === 'units' ? 'bg-white text-slate-900 shadow-2xs font-semibold' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Units
            </button>
          </div>

          {/* Granularity */}
          <div className="flex items-center bg-slate-100 p-0.5 rounded-md border border-slate-200 text-xs">
            <button
              onClick={() => onGranularityChange('daily')}
              className={`px-2.5 py-1 rounded transition-colors cursor-pointer font-medium ${
                granularity === 'daily' ? 'bg-white text-slate-900 shadow-2xs font-semibold' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Daily
            </button>
            <button
              onClick={() => onGranularityChange('weekly')}
              className={`px-2.5 py-1 rounded transition-colors cursor-pointer font-medium ${
                granularity === 'weekly' ? 'bg-white text-slate-900 shadow-2xs font-semibold' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Weekly
            </button>
            <button
              onClick={() => onGranularityChange('monthly')}
              className={`px-2.5 py-1 rounded transition-colors cursor-pointer font-medium ${
                granularity === 'monthly' ? 'bg-white text-slate-900 shadow-2xs font-semibold' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Monthly
            </button>
          </div>
        </div>
      </div>

      <div className="w-full h-72">
        {data.length === 0 ? (
          <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 text-xs">
            <Calendar className="w-8 h-8 mb-2 opacity-40 text-slate-400" />
            <p>No sales records match active filters.</p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 10, right: 10, left: 5, bottom: 0 }}>
              <defs>
                <linearGradient id="salesGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0f172a" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#0f172a" stopOpacity={0.0} />
                </linearGradient>
                <linearGradient id="unitsGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#16a34a" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#16a34a" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
              <XAxis
                dataKey="label"
                stroke="#94a3b8"
                tick={{ fontSize: 11, fill: '#64748b' }}
                tickLine={false}
                axisLine={{ stroke: '#e2e8f0' }}
              />
              <YAxis
                yAxisId="salesAxis"
                stroke="#94a3b8"
                tick={{ fontSize: 11, fill: '#64748b' }}
                tickLine={false}
                axisLine={false}
                tickFormatter={(val) => `₹${val}`}
                orientation="left"
              />
              {metricMode === 'both' && (
                <YAxis
                  yAxisId="unitsAxis"
                  stroke="#94a3b8"
                  tick={{ fontSize: 11, fill: '#64748b' }}
                  tickLine={false}
                  axisLine={false}
                  orientation="right"
                />
              )}
              <Tooltip content={<CustomTooltip />} />
              <Legend
                verticalAlign="top"
                align="right"
                height={28}
                iconType="circle"
                wrapperStyle={{ fontSize: '11px', color: '#64748b' }}
              />
              {(metricMode === 'both' || metricMode === 'sales') && (
                <Area
                  yAxisId="salesAxis"
                  type="monotone"
                  dataKey="sales"
                  name="Sales Revenue (₹)"
                  stroke="#0f172a"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#salesGrad)"
                  activeDot={{ r: 4, stroke: '#0f172a', strokeWidth: 2, fill: '#ffffff' }}
                />
              )}
              {(metricMode === 'both' || metricMode === 'units') && (
                <Area
                  yAxisId={metricMode === 'both' ? 'unitsAxis' : 'salesAxis'}
                  type="monotone"
                  dataKey="units"
                  name="Units Sold"
                  stroke="#16a34a"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#unitsGrad)"
                  activeDot={{ r: 4, stroke: '#16a34a', strokeWidth: 2, fill: '#ffffff' }}
                />
              )}
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
};
