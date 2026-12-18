/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useCallback } from 'react';
import {
  generateInitialDataset,
  MACHINES,
  PRODUCT_CATALOG,
} from './data/mockData';
import {
  calculateKPIs,
  calculateMachinePerformance,
  calculateProductDemandAnalysis,
  calculateSalesOverTime,
  filterRecords,
  generateKeyInsights,
} from './utils/analytics';
import { FilterState, VendingRecord } from './types/dashboard';
import { Header } from './components/Header';
import { FilterBar } from './components/FilterBar';
import { KpiGrid } from './components/KpiGrid';
import { KeyInsights } from './components/KeyInsights';
import { SalesOverviewChart } from './components/SalesOverviewChart';
import { ProductSalesChart } from './components/ProductSalesChart';
import { MachineLocationSection } from './components/MachineLocationSection';
import { DetailedDataTable } from './components/DetailedDataTable';
import { ArrowRight, BarChart3, Table as TableIcon, LayoutDashboard } from 'lucide-react';

const INITIAL_FILTERS: FilterState = {
  dateRange: 'all',
  startDate: '2026-09-04',
  endDate: '2026-10-03',
  product: 'all',
  machineId: 'all',
  location: 'all',
  demandLevel: 'all',
  stockStatus: 'all',
  searchQuery: '',
};

export default function App() {
  // Underlying dataset state
  const [records, setRecords] = useState<VendingRecord[]>(() => generateInitialDataset());
  const [filters, setFilters] = useState<FilterState>(INITIAL_FILTERS);
  const [activeTab, setActiveTab] = useState<'overview' | 'charts' | 'table'>('overview');
  const [salesGranularity, setSalesGranularity] = useState<'daily' | 'weekly' | 'monthly'>('daily');

  // Interactive UI states
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<string>('03 Oct 2026, 20:06 IST');

  // Scroll to top on tab switch
  const handleTabChange = useCallback((tabId: string) => {
    setActiveTab(tabId as any);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  // Active filter count
  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.dateRange !== 'all') count++;
    if (filters.product !== 'all') count++;
    if (filters.machineId !== 'all') count++;
    if (filters.location !== 'all') count++;
    if (filters.demandLevel !== 'all') count++;
    if (filters.stockStatus !== 'all') count++;
    if (filters.searchQuery.trim() !== '') count++;
    return count;
  }, [filters]);

  // Filtered dataset
  const filteredRecords = useMemo(() => {
    return filterRecords(records, filters);
  }, [records, filters]);

  // Derived Analytics Data (connected to the same filtered dataset)
  const kpis = useMemo(() => calculateKPIs(filteredRecords), [filteredRecords]);
  const salesOverTime = useMemo(
    () => calculateSalesOverTime(filteredRecords, salesGranularity),
    [filteredRecords, salesGranularity]
  );
  const productDemandItems = useMemo(
    () => calculateProductDemandAnalysis(filteredRecords),
    [filteredRecords]
  );
  const machinePerformanceItems = useMemo(
    () => calculateMachinePerformance(filteredRecords),
    [filteredRecords]
  );
  const keyInsights = useMemo(
    () =>
      generateKeyInsights(
        filteredRecords,
        kpis,
        productDemandItems,
        machinePerformanceItems
      ),
    [filteredRecords, kpis, productDemandItems, machinePerformanceItems]
  );

  // Reset all filters
  const handleResetFilters = useCallback(() => {
    setFilters(INITIAL_FILTERS);
  }, []);

  // Data Refresh simulation
  const handleRefreshData = useCallback(() => {
    setIsRefreshing(true);
    setTimeout(() => {
      setRecords(generateInitialDataset());
      const now = new Date();
      setLastUpdated(
        now.toLocaleDateString('en-IN', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        }) +
          ', ' +
          now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false }) +
          ' IST'
      );
      setIsRefreshing(false);
    }, 400);
  }, []);

  // Export filtered dataset to CSV with INR Rupee notation
  const handleExportCsv = useCallback(() => {
    if (filteredRecords.length === 0) return;

    const headers = [
      'Record ID',
      'Date',
      'Machine ID',
      'Location',
      'Product SKU',
      'Units Sold',
      'Unit Price (INR)',
      'Sales Amount (INR)',
      'Opening Stock',
      'Restocked Units',
      'Closing Stock',
      'Reorder Level',
      'Demand Level',
      'Stock Status',
    ];

    const rows = filteredRecords.map((r) => [
      r.id,
      r.date,
      r.machineId,
      `"${r.location.replace(/"/g, '""')}"`,
      `"${r.product.replace(/"/g, '""')}"`,
      r.unitsSold,
      r.unitPrice.toFixed(0),
      r.salesAmount.toFixed(0),
      r.openingStock,
      r.restockedUnits,
      r.closingStock,
      r.reorderLevel,
      r.demandLevel,
      r.stockStatus,
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `vendprime_internship_analytics_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }, [filteredRecords]);

  return (
    <div className="min-h-screen bg-[#f8f9fa] text-slate-900 flex flex-col font-sans">
      {/* Clean 3-Tab Header */}
      <Header
        activeTab={activeTab}
        onTabChange={handleTabChange}
        onRefreshData={handleRefreshData}
        onExportCsv={handleExportCsv}
        lastUpdated={lastUpdated}
        isRefreshing={isRefreshing}
      />

      {/* Main Content Viewport */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-5 space-y-4">
        
        {/* Project Header Title */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-2 border-b border-slate-200">
          <div>
            <div className="text-[11px] font-mono uppercase tracking-wider text-slate-500">
              3rd Year Data Analytics Internship Project
            </div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900">
              Vending Operations Analysis · Vendprime
            </h1>
          </div>
          <div className="text-xs font-mono text-slate-500 sm:text-right">
            <span>Jaipur Fleet (5 Terminals)</span>
            <span aria-hidden="true" className="mx-1.5 text-slate-300">·</span>
            <span>30-Day Period</span>
          </div>
        </div>

        {/* Unified Filter Bar */}
        <FilterBar
          filters={filters}
          onFilterChange={setFilters}
          onResetFilters={handleResetFilters}
          activeFilterCount={activeFilterCount}
        />

        {/* -------------------------------------------------------------
            TAB 1: OVERVIEW (EXECUTIVE SUMMARY)
        ------------------------------------------------------------- */}
        {activeTab === 'overview' && (
          <div className="space-y-4">
            {/* 4 Focused KPI Metrics */}
            <KpiGrid kpis={kpis} />

            {/* Key Business Insights */}
            <KeyInsights insights={keyInsights} />

            {/* Quick Summary Cards (Jump to Charts or Data Table) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
              <div
                onClick={() => handleTabChange('charts')}
                className="bg-white border border-slate-200 rounded-lg p-4 hover:border-slate-400 cursor-pointer shadow-xs transition-colors flex items-center justify-between"
              >
                <div>
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
                    <BarChart3 className="w-4 h-4 text-slate-600" />
                    <span>Visual Analysis Charts</span>
                  </div>
                  <div className="text-sm font-bold text-slate-900">
                    Revenue Curves &amp; Location Benchmarks
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Explore daily sales trends, product rankings, and terminal share.
                  </p>
                </div>
                <div className="text-slate-400 hover:text-slate-900 pl-4 shrink-0">
                  <ArrowRight className="w-5 h-5" />
                </div>
              </div>

              <div
                onClick={() => handleTabChange('table')}
                className="bg-white border border-slate-200 rounded-lg p-4 hover:border-slate-400 cursor-pointer shadow-xs transition-colors flex items-center justify-between"
              >
                <div>
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
                    <TableIcon className="w-4 h-4 text-slate-600" />
                    <span>Raw Dataset Ledger</span>
                  </div>
                  <div className="text-sm font-bold text-slate-900">
                    {filteredRecords.length.toLocaleString('en-IN')} Transaction Logs
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    View complete opening stock, units vended, and CSV export.
                  </p>
                </div>
                <div className="text-slate-400 hover:text-slate-900 pl-4 shrink-0">
                  <ArrowRight className="w-5 h-5" />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* -------------------------------------------------------------
            TAB 2: ANALYSIS CHARTS (VISUAL EXPLORATION)
        ------------------------------------------------------------- */}
        {activeTab === 'charts' && (
          <div className="space-y-4">
            {/* Sales Trends & Product Distribution */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <SalesOverviewChart
                data={salesOverTime}
                granularity={salesGranularity}
                onGranularityChange={setSalesGranularity}
              />
              <ProductSalesChart products={productDemandItems} />
            </div>

            {/* Machine Location Benchmark */}
            <MachineLocationSection
              machines={machinePerformanceItems}
              onSelectMachine={(mId) => setFilters((prev) => ({ ...prev, machineId: mId }))}
            />
          </div>
        )}

        {/* -------------------------------------------------------------
            TAB 3: DATA TABLE (RAW JOURNAL & CSV EXPORT)
        ------------------------------------------------------------- */}
        {activeTab === 'table' && (
          <div className="space-y-4">
            <DetailedDataTable
              records={filteredRecords}
              onExportCsv={handleExportCsv}
            />
          </div>
        )}
      </main>

      {/* Minimal Footer */}
      <footer className="border-t border-slate-200 bg-white py-4 mt-8 text-slate-500 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-800 font-mono">VENDPRIME</span>
            <span aria-hidden="true" className="text-slate-300">·</span>
            <span>Internship Analytics Project</span>
          </div>
          <div className="flex items-center gap-4 text-xs font-mono">
            <button
              onClick={handleExportCsv}
              className="text-slate-700 hover:text-black font-semibold cursor-pointer underline"
            >
              Export CSV Dataset
            </button>
            <span aria-hidden="true" className="text-slate-300">|</span>
            <span className="text-slate-500">Jaipur, Rajasthan</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
