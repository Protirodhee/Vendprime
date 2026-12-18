export type DemandTier = 'High' | 'Medium' | 'Low';
export type StockStatus = 'In Stock' | 'Low Stock' | 'Out of Stock';
export type TrendDirection = 'Increasing' | 'Stable' | 'Declining';

export interface ProductCatalogItem {
  id: string;
  name: string;
  category: 'Beverage' | 'Snacks' | 'Confectionery';
  unitPrice: number;
  reorderLevel: number;
  targetMaxStock: number;
}

export interface MachineMetadata {
  id: string;
  location: string;
  areaType: string;
  status: 'Active' | 'Maintenance';
}

export interface VendingRecord {
  id: string;
  date: string; // YYYY-MM-DD
  machineId: string;
  location: string;
  product: string;
  unitsSold: number;
  unitPrice: number;
  salesAmount: number;
  openingStock: number;
  restockedUnits: number;
  closingStock: number;
  reorderLevel: number;
  demandLevel: DemandTier;
  stockStatus: StockStatus;
}

export interface FilterState {
  dateRange: 'all' | '7d' | '14d' | '30d' | 'custom';
  startDate: string;
  endDate: string;
  product: string;
  machineId: string;
  location: string;
  demandLevel: string;
  stockStatus: string;
  searchQuery: string;
}

export interface AggregatedKPIs {
  totalSales: number;
  totalUnitsSold: number;
  avgDailySales: number;
  totalProducts: number;
  lowStockProducts: number;
  outOfStockProducts: number;
  topSellingProduct: {
    name: string;
    sales: number;
    units: number;
  };
  previousPeriodSales: number;
  salesGrowthPct: number;
  previousPeriodUnits: number;
  unitsGrowthPct: number;
}

export interface ProductDemandItem {
  product: string;
  category: string;
  unitsSold: number;
  salesAmount: number;
  unitPrice: number;
  avgDailyUnits: number;
  demandLevel: DemandTier;
  demandTrend: TrendDirection;
  trendDeltaPct: number;
  currentStock: number;
  reorderLevel: number;
  stockStatus: StockStatus;
  restockSuggested: number;
}

export interface MachinePerformanceItem {
  machineId: string;
  location: string;
  totalSales: number;
  unitsSold: number;
  currentInventory: number;
  topProduct: string;
  revenueSharePct: number;
  activeStatus: string;
}

export interface BusinessInsight {
  id: string;
  title: string;
  category: 'Sales' | 'Inventory' | 'Demand' | 'Location' | 'Operations';
  description: string;
  type: 'positive' | 'warning' | 'urgent' | 'info';
  metricText?: string;
  actionText?: string;
}

export interface TimeSeriesPoint {
  date: string;
  label: string;
  sales: number;
  units: number;
  transactions?: number;
}
