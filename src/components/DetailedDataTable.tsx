import React, { useState, useMemo } from 'react';
import {
  ArrowUpDown,
  Search,
  ChevronLeft,
  ChevronRight,
  Download,
  AlertTriangle,
  CheckCircle,
  XCircle,
} from 'lucide-react';
import { VendingRecord } from '../types/dashboard';

interface DetailedDataTableProps {
  records: VendingRecord[];
  onExportCsv: () => void;
}

type SortField =
  | 'date'
  | 'machineId'
  | 'location'
  | 'product'
  | 'unitsSold'
  | 'salesAmount'
  | 'openingStock'
  | 'closingStock'
  | 'reorderLevel'
  | 'demandLevel'
  | 'stockStatus';

export const DetailedDataTable: React.FC<DetailedDataTableProps> = ({
  records,
  onExportCsv,
}) => {
  const [search, setSearch] = useState('');
  const [sortField, setSortField] = useState<SortField>('date');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(25);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const filteredAndSortedRecords = useMemo(() => {
    const q = search.trim().toLowerCase();
    let result = records;

    if (q) {
      result = result.filter(
        (r) =>
          r.product.toLowerCase().includes(q) ||
          r.machineId.toLowerCase().includes(q) ||
          r.location.toLowerCase().includes(q) ||
          r.date.includes(q)
      );
    }

    return [...result].sort((a, b) => {
      let valA: any = a[sortField];
      let valB: any = b[sortField];

      if (typeof valA === 'string') {
        const comparison = valA.localeCompare(valB);
        return sortDirection === 'asc' ? comparison : -comparison;
      }

      return sortDirection === 'asc' ? valA - valB : valB - valA;
    });
  }, [records, search, sortField, sortDirection]);

  // Pagination math
  const totalPages = Math.max(1, Math.ceil(filteredAndSortedRecords.length / rowsPerPage));
  const effectivePage = Math.min(currentPage, totalPages);
  const startIndex = (effectivePage - 1) * rowsPerPage;
  const paginatedRecords = filteredAndSortedRecords.slice(startIndex, startIndex + rowsPerPage);

  const renderStockStatusBadge = (status: VendingRecord['stockStatus']) => {
    if (status === 'Out of Stock') {
      return (
        <span className="text-[11px] font-mono font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded px-1.5 py-0.5 inline-flex items-center gap-1">
          <XCircle className="w-3 h-3 text-rose-600" />
          Out of Stock
        </span>
      );
    }
    if (status === 'Low Stock') {
      return (
        <span className="text-[11px] font-mono font-semibold text-amber-800 bg-amber-50 border border-amber-200 rounded px-1.5 py-0.5 inline-flex items-center gap-1">
          <AlertTriangle className="w-3 h-3 text-amber-600" />
          Low Stock
        </span>
      );
    }
    return (
      <span className="text-[11px] font-mono font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 rounded px-1.5 py-0.5 inline-flex items-center gap-1">
        <CheckCircle className="w-3 h-3 text-emerald-600" />
        In Stock
      </span>
    );
  };

  const renderDemandBadge = (level: VendingRecord['demandLevel']) => {
    if (level === 'High') {
      return <span className="font-mono text-[11px] text-emerald-700 font-bold">High</span>;
    }
    if (level === 'Medium') {
      return <span className="font-mono text-[11px] text-indigo-700 font-semibold">Medium</span>;
    }
    return <span className="font-mono text-[11px] text-slate-500">Low</span>;
  };

  return (
    <div className="bg-white border border-slate-200/90 rounded-xl p-4 sm:p-5 shadow-2xs">
      {/* Table header bar */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3 mb-4 pb-3 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-bold text-slate-900 tracking-wide">
              Sales &amp; Inventory Operations Journal
            </h2>
            <span className="text-xs text-slate-500 font-mono">
              ({filteredAndSortedRecords.length.toLocaleString('en-IN')} ledger rows)
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Operational journal logging opening spiral inventory, units vended, sales receipts, and closing restock levels.
          </p>
        </div>

        {/* Search, Rows selector and Export */}
        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          {/* Quick Search */}
          <div className="relative flex-1 md:w-56">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search product, terminal..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full pl-8 pr-2.5 py-1 text-xs bg-slate-50 border border-slate-300 text-slate-900 rounded-lg focus:outline-none focus:border-indigo-500 focus:bg-white"
            />
          </div>

          {/* Rows per page selector */}
          <div className="flex items-center gap-1.5 text-xs text-slate-600">
            <span className="hidden sm:inline">Rows:</span>
            <select
              value={rowsPerPage}
              onChange={(e) => {
                setRowsPerPage(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="text-xs bg-white border border-slate-300 text-slate-800 rounded-lg px-2 py-1 focus:outline-none focus:border-indigo-500"
            >
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
          </div>

          {/* CSV Export */}
          <button
            onClick={onExportCsv}
            className="px-2.5 py-1 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap shadow-2xs"
          >
            <Download className="w-3.5 h-3.5 text-slate-500" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Interactive Data Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 text-slate-500 font-mono uppercase text-[11px]">
              <th
                onClick={() => handleSort('date')}
                className="py-2.5 px-3 cursor-pointer hover:text-slate-900 transition-colors whitespace-nowrap"
              >
                <span className="inline-flex items-center gap-1">
                  Date
                  <ArrowUpDown className="w-3 h-3" />
                </span>
              </th>
              <th
                onClick={() => handleSort('machineId')}
                className="py-2.5 px-3 cursor-pointer hover:text-slate-900 transition-colors whitespace-nowrap"
              >
                <span className="inline-flex items-center gap-1">
                  Machine ID
                  <ArrowUpDown className="w-3 h-3" />
                </span>
              </th>
              <th
                onClick={() => handleSort('location')}
                className="py-2.5 px-3 cursor-pointer hover:text-slate-900 transition-colors whitespace-nowrap"
              >
                <span className="inline-flex items-center gap-1">
                  Location
                  <ArrowUpDown className="w-3 h-3" />
                </span>
              </th>
              <th
                onClick={() => handleSort('product')}
                className="py-2.5 px-3 cursor-pointer hover:text-slate-900 transition-colors whitespace-nowrap"
              >
                <span className="inline-flex items-center gap-1">
                  Product SKU
                  <ArrowUpDown className="w-3 h-3" />
                </span>
              </th>
              <th
                onClick={() => handleSort('unitsSold')}
                className="py-2.5 px-3 text-right cursor-pointer hover:text-slate-900 transition-colors whitespace-nowrap"
              >
                <span className="inline-flex items-center gap-1">
                  Units Sold
                  <ArrowUpDown className="w-3 h-3" />
                </span>
              </th>
              <th
                onClick={() => handleSort('salesAmount')}
                className="py-2.5 px-3 text-right cursor-pointer hover:text-slate-900 transition-colors whitespace-nowrap"
              >
                <span className="inline-flex items-center gap-1">
                  Sales (₹)
                  <ArrowUpDown className="w-3 h-3" />
                </span>
              </th>
              <th
                onClick={() => handleSort('openingStock')}
                className="py-2.5 px-3 text-right cursor-pointer hover:text-slate-900 transition-colors whitespace-nowrap"
              >
                <span className="inline-flex items-center gap-1">
                  Opening
                  <ArrowUpDown className="w-3 h-3" />
                </span>
              </th>
              <th
                onClick={() => handleSort('closingStock')}
                className="py-2.5 px-3 text-right cursor-pointer hover:text-slate-900 transition-colors whitespace-nowrap"
              >
                <span className="inline-flex items-center gap-1">
                  Closing
                  <ArrowUpDown className="w-3 h-3" />
                </span>
              </th>
              <th
                onClick={() => handleSort('reorderLevel')}
                className="py-2.5 px-3 text-right cursor-pointer hover:text-slate-900 transition-colors whitespace-nowrap"
              >
                <span className="inline-flex items-center gap-1">
                  Reorder
                  <ArrowUpDown className="w-3 h-3" />
                </span>
              </th>
              <th className="py-2.5 px-3 whitespace-nowrap">Demand</th>
              <th className="py-2.5 px-3 whitespace-nowrap">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 font-sans">
            {paginatedRecords.length === 0 ? (
              <tr>
                <td colSpan={11} className="py-8 text-center text-slate-400 text-xs">
                  No records matching your search or filters.
                </td>
              </tr>
            ) : (
              paginatedRecords.map((r) => (
                <tr key={r.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-2.5 px-3 font-mono text-slate-600 whitespace-nowrap">
                    {r.date}
                  </td>
                  <td className="py-2.5 px-3 font-mono font-bold text-indigo-700 whitespace-nowrap">
                    {r.machineId}
                  </td>
                  <td className="py-2.5 px-3 text-slate-700 whitespace-nowrap">
                    {r.location}
                  </td>
                  <td className="py-2.5 px-3 font-semibold text-slate-900 whitespace-nowrap">
                    {r.product}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono font-medium text-slate-800 tabular-nums">
                    {r.unitsSold}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-900 tabular-nums">
                    ₹{r.salesAmount.toFixed(0)}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono text-slate-500 tabular-nums">
                    {r.openingStock}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono font-bold tabular-nums">
                    <span className={r.closingStock <= r.reorderLevel ? 'text-amber-700' : 'text-slate-900'}>
                      {r.closingStock}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono text-slate-500 tabular-nums">
                    {r.reorderLevel}
                  </td>
                  <td className="py-2.5 px-3 whitespace-nowrap">
                    {renderDemandBadge(r.demandLevel)}
                  </td>
                  <td className="py-2.5 px-3 whitespace-nowrap">
                    {renderStockStatusBadge(r.stockStatus)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination controls */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 mt-4 pt-3 border-t border-slate-100 text-xs text-slate-500">
        <div>
          Showing <span className="font-mono font-semibold text-slate-800 tabular-nums">{startIndex + 1}</span> to{' '}
          <span className="font-mono font-semibold text-slate-800 tabular-nums">
            {Math.min(startIndex + rowsPerPage, filteredAndSortedRecords.length)}
          </span>{' '}
          of <span className="font-mono font-semibold text-slate-800 tabular-nums">{filteredAndSortedRecords.length}</span> records
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            disabled={effectivePage === 1}
            className="p-1.5 rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer shadow-2xs"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <span className="font-mono text-xs text-slate-700 font-medium">
            Page {effectivePage} of {totalPages}
          </span>

          <button
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            disabled={effectivePage === totalPages}
            className="p-1.5 rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer shadow-2xs"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
