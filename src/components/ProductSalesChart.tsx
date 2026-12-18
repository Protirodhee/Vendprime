import React, { useState, useMemo } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Cell,
} from 'recharts';
import { ArrowUpDown } from 'lucide-react';
import { ProductDemandItem } from '../types/dashboard';

interface ProductSalesChartProps {
  products: ProductDemandItem[];
}

type SortOption = 'highest_sales' | 'lowest_sales' | 'highest_units' | 'lowest_units';

export const ProductSalesChart: React.FC<ProductSalesChartProps> = ({ products }) => {
  const [sortOption, setSortOption] = useState<SortOption>('highest_sales');

  const sortedData = useMemo(() => {
    const list = [...products];
    switch (sortOption) {
      case 'highest_sales':
        return list.sort((a, b) => b.salesAmount - a.salesAmount);
      case 'lowest_sales':
        return list.sort((a, b) => a.salesAmount - b.salesAmount);
      case 'highest_units':
        return list.sort((a, b) => b.unitsSold - a.unitsSold);
      case 'lowest_units':
        return list.sort((a, b) => a.unitsSold - b.unitsSold);
      default:
        return list;
    }
  }, [products, sortOption]);

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const item = payload[0].payload as ProductDemandItem;
      return (
        <div className="bg-slate-900 text-white rounded-md p-2.5 shadow-xl text-xs font-sans">
          <div className="font-semibold text-slate-200 pb-1 border-b border-slate-800 flex items-center justify-between gap-4">
            <span>{item.product}</span>
            <span className="font-mono text-slate-400">₹{item.unitPrice}/unit</span>
          </div>
          <div className="space-y-1 pt-1.5 font-mono">
            <div className="flex items-center justify-between gap-4">
              <span className="text-slate-400 font-sans">Total Sales:</span>
              <span className="font-bold text-white tabular-nums">
                ₹{Math.round(item.salesAmount).toLocaleString('en-IN')}
              </span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className="text-slate-400 font-sans">Units Sold:</span>
              <span className="font-bold text-emerald-400 tabular-nums">
                {item.unitsSold} units
              </span>
            </div>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-white border border-slate-200 rounded-lg p-4 sm:p-5 flex flex-col justify-between shadow-xs">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4 pb-3 border-b border-slate-100">
        <div>
          <h2 className="text-sm font-bold text-slate-900 tracking-tight">
            Sales by Product SKU
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Breakdown of revenue and units across catalog.
          </p>
        </div>

        <div className="flex items-center gap-1.5 self-end sm:self-auto text-xs">
          <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
          <select
            value={sortOption}
            onChange={(e) => setSortOption(e.target.value as SortOption)}
            className="text-xs bg-white border border-slate-200 text-slate-800 rounded-md px-2 py-1 focus:outline-none focus:border-slate-400 font-medium"
          >
            <option value="highest_sales">Highest Sales (₹)</option>
            <option value="lowest_sales">Lowest Sales (₹)</option>
            <option value="highest_units">Highest Units</option>
            <option value="lowest_units">Lowest Units</option>
          </select>
        </div>
      </div>

      <div className="w-full h-72">
        {sortedData.length === 0 ? (
          <div className="w-full h-full flex items-center justify-center text-slate-400 text-xs">
            No product sales data available.
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={sortedData}
              layout="vertical"
              margin={{ top: 5, right: 25, left: 40, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
              <XAxis
                type="number"
                stroke="#94a3b8"
                tick={{ fontSize: 11, fill: '#64748b' }}
                tickFormatter={(val) =>
                  sortOption.includes('units') ? `${val}` : `₹${val}`
                }
                axisLine={{ stroke: '#e2e8f0' }}
              />
              <YAxis
                type="category"
                dataKey="product"
                stroke="#94a3b8"
                tick={{ fontSize: 11, fill: '#0f172a' }}
                tickLine={false}
                axisLine={false}
                width={85}
              />
              <Tooltip content={<CustomTooltip />} />
              <Bar
                dataKey={sortOption.includes('units') ? 'unitsSold' : 'salesAmount'}
                radius={[0, 3, 3, 0]}
              >
                {sortedData.map((_, index) => {
                  let fill = '#334155'; // slate-700
                  if (index === 0) fill = '#0f172a'; // top = slate-900
                  if (index >= sortedData.length - 2) fill = '#94a3b8'; // bottom = slate-400
                  return <Cell key={`cell-${index}`} fill={fill} />;
                })}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
};
