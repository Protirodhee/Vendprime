import React, { useState } from 'react';
import {
  Boxes,
  CheckCircle,
  AlertTriangle,
  XCircle,
  Search,
  ArrowUpDown,
  RefreshCw,
} from 'lucide-react';
import { ProductDemandItem, StockStatus } from '../types/dashboard';

interface InventoryOverviewSectionProps {
  products: ProductDemandItem[];
  onRestockItem?: (product: string) => void;
}

export const InventoryOverviewSection: React.FC<InventoryOverviewSectionProps> = ({
  products,
  onRestockItem,
}) => {
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [sortField, setSortField] = useState<'currentStock' | 'reorderLevel' | 'unitsSold'>('currentStock');
  const [sortAsc, setSortAsc] = useState<boolean>(true);

  // Summary counts
  const totalStock = products.reduce((acc, p) => acc + p.currentStock, 0);
  const inStockCount = products.filter((p) => p.stockStatus === 'In Stock').length;
  const lowStockCount = products.filter((p) => p.stockStatus === 'Low Stock').length;
  const outOfStockCount = products.filter((p) => p.stockStatus === 'Out of Stock').length;

  const filteredProducts = products.filter((p) => {
    if (statusFilter !== 'all' && p.stockStatus !== statusFilter) return false;
    if (searchTerm && !p.product.toLowerCase().includes(searchTerm.toLowerCase())) return false;
    return true;
  }).sort((a, b) => {
    const valA = a[sortField];
    const valB = b[sortField];
    return sortAsc ? valA - valB : valB - valA;
  });

  const toggleSort = (field: 'currentStock' | 'reorderLevel' | 'unitsSold') => {
    if (sortField === field) {
      setSortAsc(!sortAsc);
    } else {
      setSortField(field);
      setSortAsc(true);
    }
  };

  const renderStockStatus = (status: StockStatus, current: number, reorder: number) => {
    if (status === 'Out of Stock') {
      return (
        <span className="text-[11px] font-mono font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded px-2 py-0.5 inline-flex items-center gap-1">
          <XCircle className="w-3.5 h-3.5 text-rose-600" />
          <span>Out of Stock</span>
        </span>
      );
    }
    if (status === 'Low Stock') {
      return (
        <span className="text-[11px] font-mono font-semibold text-amber-800 bg-amber-50 border border-amber-200 rounded px-2 py-0.5 inline-flex items-center gap-1">
          <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
          <span>Low Stock ({current}&le;{reorder})</span>
        </span>
      );
    }
    return (
      <span className="text-[11px] font-mono font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 rounded px-2 py-0.5 inline-flex items-center gap-1">
        <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
        <span>In Stock</span>
      </span>
    );
  };

  return (
    <div className="space-y-4">
      {/* 4 Inventory Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Total Stock */}
        <div className="bg-white border border-slate-200/90 rounded-xl p-4 flex flex-col justify-between shadow-2xs hover:border-slate-300 transition-colors">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Fleet Inventory</span>
            <div className="w-7 h-7 rounded-md bg-blue-50 flex items-center justify-center text-blue-600">
              <Boxes className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-2xl font-bold font-mono text-slate-900 tabular-nums">
              {totalStock.toLocaleString('en-IN')}
            </div>
            <div className="text-xs text-slate-500 mt-1">
              Total items in 5 vending machines
            </div>
          </div>
        </div>

        {/* Available Products */}
        <div className="bg-white border border-slate-200/90 rounded-xl p-4 flex flex-col justify-between shadow-2xs hover:border-slate-300 transition-colors">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Sufficiently Stocked</span>
            <div className="w-7 h-7 rounded-md bg-emerald-50 flex items-center justify-center text-emerald-600">
              <CheckCircle className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-2xl font-bold font-mono text-emerald-700 tabular-nums">
              {inStockCount} <span className="text-sm font-normal text-slate-400">/ {products.length}</span>
            </div>
            <div className="text-xs text-slate-500 mt-1">
              Optimal buffer above reorder
            </div>
          </div>
        </div>

        {/* Low Stock Items */}
        <div className="bg-white border border-slate-200/90 rounded-xl p-4 flex flex-col justify-between shadow-2xs hover:border-slate-300 transition-colors">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-amber-700">Low Stock SKUs</span>
            <div className="w-7 h-7 rounded-md bg-amber-50 flex items-center justify-center text-amber-600">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-2xl font-bold font-mono text-amber-700 tabular-nums">
              {lowStockCount}
            </div>
            <div className="text-xs text-amber-700 mt-1">
              At or below coil reorder point
            </div>
          </div>
        </div>

        {/* Out of Stock Items */}
        <div className="bg-white border border-slate-200/90 rounded-xl p-4 flex flex-col justify-between shadow-2xs hover:border-slate-300 transition-colors">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-rose-700">Depleted Coils</span>
            <div className="w-7 h-7 rounded-md bg-rose-50 flex items-center justify-center text-rose-600">
              <XCircle className="w-4 h-4" />
            </div>
          </div>
          <div>
            <div className="text-2xl font-bold font-mono text-rose-700 tabular-nums">
              {outOfStockCount}
            </div>
            <div className="text-xs text-rose-700 mt-1">
              Zero units on machine shelves
            </div>
          </div>
        </div>
      </div>

      {/* Main Inventory Table Section */}
      <div className="bg-white border border-slate-200/90 rounded-xl p-4 sm:p-5 shadow-2xs">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3 mb-4 pb-3 border-b border-slate-100">
          <div>
            <h2 className="text-sm font-bold text-slate-900 tracking-wide">
              Inventory Ledger &amp; Stock Health
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Live coil inventory levels, reorder thresholds, and restocking triggers.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
            {/* Search */}
            <div className="relative flex-1 md:w-48">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Filter SKU..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-8 pr-2.5 py-1 text-xs bg-slate-50 border border-slate-300 text-slate-900 rounded-lg focus:outline-none focus:border-indigo-500 focus:bg-white"
              />
            </div>

            {/* Status tabs */}
            <div className="flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-200 text-xs">
              <button
                onClick={() => setStatusFilter('all')}
                className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer font-medium ${
                  statusFilter === 'all' ? 'bg-white text-slate-900 shadow-2xs font-semibold' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                All ({products.length})
              </button>
              <button
                onClick={() => setStatusFilter('In Stock')}
                className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer font-medium ${
                  statusFilter === 'In Stock' ? 'bg-white text-emerald-700 shadow-2xs font-semibold' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                In Stock ({inStockCount})
              </button>
              <button
                onClick={() => setStatusFilter('Low Stock')}
                className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer font-medium ${
                  statusFilter === 'Low Stock' ? 'bg-white text-amber-700 shadow-2xs font-semibold' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Low ({lowStockCount})
              </button>
              <button
                onClick={() => setStatusFilter('Out of Stock')}
                className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer font-medium ${
                  statusFilter === 'Out of Stock' ? 'bg-white text-rose-700 shadow-2xs font-semibold' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Depleted ({outOfStockCount})
              </button>
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 font-mono uppercase text-[11px]">
                <th className="py-2.5 px-3">Product Name</th>
                <th 
                  onClick={() => toggleSort('currentStock')}
                  className="py-2.5 px-3 text-right cursor-pointer hover:text-slate-900 transition-colors"
                >
                  <span className="inline-flex items-center gap-1">
                    Current Stock
                    <ArrowUpDown className="w-3 h-3" />
                  </span>
                </th>
                <th 
                  onClick={() => toggleSort('reorderLevel')}
                  className="py-2.5 px-3 text-right cursor-pointer hover:text-slate-900 transition-colors"
                >
                  <span className="inline-flex items-center gap-1">
                    Reorder Trigger
                    <ArrowUpDown className="w-3 h-3" />
                  </span>
                </th>
                <th 
                  onClick={() => toggleSort('unitsSold')}
                  className="py-2.5 px-3 text-right cursor-pointer hover:text-slate-900 transition-colors"
                >
                  <span className="inline-flex items-center gap-1">
                    Units Dispensed
                    <ArrowUpDown className="w-3 h-3" />
                  </span>
                </th>
                <th className="py-2.5 px-3">Demand Tier</th>
                <th className="py-2.5 px-3">Stock Status</th>
                <th className="py-2.5 px-3 text-right">Route Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-sans">
              {filteredProducts.map((p) => {
                return (
                  <tr key={p.product} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-3 font-semibold text-slate-900">
                      <div>{p.product}</div>
                      <div className="text-[11px] text-slate-500 font-normal font-mono">
                        ₹{p.unitPrice} · {p.category}
                      </div>
                    </td>
                    <td className="py-3 px-3 text-right font-mono font-bold tabular-nums">
                      <span className={p.currentStock <= p.reorderLevel ? 'text-amber-700' : 'text-slate-900'}>
                        {p.currentStock} units
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-slate-500 tabular-nums">
                      {p.reorderLevel} units
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-slate-700 tabular-nums font-medium">
                      {p.unitsSold.toLocaleString('en-IN')}
                    </td>
                    <td className="py-3 px-3 font-mono text-xs">
                      <span className={
                        p.demandLevel === 'High' ? 'text-emerald-700 font-semibold' : p.demandLevel === 'Medium' ? 'text-indigo-700 font-medium' : 'text-slate-500'
                      }>
                        {p.demandLevel}
                      </span>
                    </td>
                    <td className="py-3 px-3">
                      {renderStockStatus(p.stockStatus, p.currentStock, p.reorderLevel)}
                    </td>
                    <td className="py-3 px-3 text-right">
                      {p.currentStock <= p.reorderLevel ? (
                        <button
                          onClick={() => onRestockItem && onRestockItem(p.product)}
                          className="px-2.5 py-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded hover:bg-emerald-100 transition-colors cursor-pointer inline-flex items-center gap-1"
                        >
                          <RefreshCw className="w-3 h-3" />
                          <span>Restock +{p.restockSuggested}</span>
                        </button>
                      ) : (
                        <span className="text-[11px] text-slate-400 font-mono">Optimal</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
