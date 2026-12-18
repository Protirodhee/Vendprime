import {
  AggregatedKPIs,
  BusinessInsight,
  DemandTier,
  FilterState,
  MachinePerformanceItem,
  ProductDemandItem,
  StockStatus,
  TimeSeriesPoint,
  TrendDirection,
  VendingRecord,
} from '../types/dashboard';

/**
 * Filter records based on active user filters
 */
export function filterRecords(records: VendingRecord[], filters: FilterState): VendingRecord[] {
  // Determine date bounds
  let minDate = '';
  let maxDate = '';

  const allDates = Array.from(new Set(records.map((r) => r.date))).sort();
  const latestDate = allDates[allDates.length - 1] || '2026-10-03';

  if (filters.dateRange === '7d') {
    const d = new Date(latestDate);
    d.setDate(d.getDate() - 6);
    minDate = d.toISOString().split('T')[0];
    maxDate = latestDate;
  } else if (filters.dateRange === '14d') {
    const d = new Date(latestDate);
    d.setDate(d.getDate() - 13);
    minDate = d.toISOString().split('T')[0];
    maxDate = latestDate;
  } else if (filters.dateRange === '30d') {
    const d = new Date(latestDate);
    d.setDate(d.getDate() - 29);
    minDate = d.toISOString().split('T')[0];
    maxDate = latestDate;
  } else if (filters.dateRange === 'custom') {
    minDate = filters.startDate;
    maxDate = filters.endDate;
  }

  const query = filters.searchQuery.trim().toLowerCase();

  return records.filter((r) => {
    // Date filter
    if (minDate && r.date < minDate) return false;
    if (maxDate && r.date > maxDate) return false;

    // Product filter
    if (filters.product && filters.product !== 'all' && r.product !== filters.product) return false;

    // Machine filter
    if (filters.machineId && filters.machineId !== 'all' && r.machineId !== filters.machineId) return false;

    // Location filter
    if (filters.location && filters.location !== 'all' && r.location !== filters.location) return false;

    // Demand level filter
    if (filters.demandLevel && filters.demandLevel !== 'all' && r.demandLevel !== filters.demandLevel) return false;

    // Stock status filter
    if (filters.stockStatus && filters.stockStatus !== 'all' && r.stockStatus !== filters.stockStatus) return false;

    // Search query filter (matches product, machine, location)
    if (query) {
      const matchProduct = r.product.toLowerCase().includes(query);
      const matchMachine = r.machineId.toLowerCase().includes(query);
      const matchLocation = r.location.toLowerCase().includes(query);
      const matchDate = r.date.toLowerCase().includes(query);
      if (!matchProduct && !matchMachine && !matchLocation && !matchDate) return false;
    }

    return true;
  });
}

/**
 * Get latest inventory state for each machine-product combination in the filtered set
 */
export function getLatestInventoryState(records: VendingRecord[]) {
  if (records.length === 0) return new Map<string, VendingRecord>();

  // Sort by date ascending
  const map = new Map<string, VendingRecord>();
  const sorted = [...records].sort((a, b) => a.date.localeCompare(b.date));

  for (const r of sorted) {
    const key = `${r.machineId}_${r.product}`;
    map.set(key, r);
  }

  return map;
}

/**
 * Calculate dashboard high-level KPIs
 */
export function calculateKPIs(records: VendingRecord[]): AggregatedKPIs {
  if (records.length === 0) {
    return {
      totalSales: 0,
      totalUnitsSold: 0,
      avgDailySales: 0,
      totalProducts: 0,
      lowStockProducts: 0,
      outOfStockProducts: 0,
      topSellingProduct: { name: 'None', sales: 0, units: 0 },
      previousPeriodSales: 0,
      salesGrowthPct: 0,
      previousPeriodUnits: 0,
      unitsGrowthPct: 0,
    };
  }

  let totalSales = 0;
  let totalUnits = 0;
  const productSalesMap: Record<string, { sales: number; units: number }> = {};
  const dateSet = new Set<string>();

  // Partition dates into first half and second half for period-over-period trend
  const sortedDates = Array.from(new Set(records.map((r) => r.date))).sort();
  const halfPoint = Math.floor(sortedDates.length / 2);
  const firstHalfDates = new Set(sortedDates.slice(0, halfPoint));
  const secondHalfDates = new Set(sortedDates.slice(halfPoint));

  let firstHalfSales = 0;
  let firstHalfUnits = 0;
  let secondHalfSales = 0;
  let secondHalfUnits = 0;

  for (const r of records) {
    totalSales += r.salesAmount;
    totalUnits += r.unitsSold;
    dateSet.add(r.date);

    if (!productSalesMap[r.product]) {
      productSalesMap[r.product] = { sales: 0, units: 0 };
    }
    productSalesMap[r.product].sales += r.salesAmount;
    productSalesMap[r.product].units += r.unitsSold;

    if (firstHalfDates.has(r.date)) {
      firstHalfSales += r.salesAmount;
      firstHalfUnits += r.unitsSold;
    } else if (secondHalfDates.has(r.date)) {
      secondHalfSales += r.salesAmount;
      secondHalfUnits += r.unitsSold;
    }
  }

  const distinctDays = dateSet.size || 1;
  const avgDailySales = Number((totalSales / distinctDays).toFixed(2));

  // Determine top selling product
  let topSellingProduct = { name: 'N/A', sales: 0, units: 0 };
  for (const [prodName, data] of Object.entries(productSalesMap)) {
    if (data.sales > topSellingProduct.sales) {
      topSellingProduct = { name: prodName, sales: Number(data.sales.toFixed(2)), units: data.units };
    }
  }

  // Stock status counts from latest state of machine shelves
  const latestInventory = getLatestInventoryState(records);
  let lowStockProducts = 0;
  let outOfStockProducts = 0;

  for (const record of latestInventory.values()) {
    if (record.closingStock === 0) {
      outOfStockProducts++;
    } else if (record.closingStock <= record.reorderLevel) {
      lowStockProducts++;
    }
  }

  // Growth percentages comparing 2nd half to 1st half
  const salesGrowthPct =
    firstHalfSales > 0 ? Number((((secondHalfSales - firstHalfSales) / firstHalfSales) * 100).toFixed(1)) : 0;
  const unitsGrowthPct =
    firstHalfUnits > 0 ? Number((((secondHalfUnits - firstHalfUnits) / firstHalfUnits) * 100).toFixed(1)) : 0;

  return {
    totalSales: Number(totalSales.toFixed(2)),
    totalUnitsSold: totalUnits,
    avgDailySales,
    totalProducts: Object.keys(productSalesMap).length,
    lowStockProducts,
    outOfStockProducts,
    topSellingProduct,
    previousPeriodSales: Number(firstHalfSales.toFixed(2)),
    salesGrowthPct,
    previousPeriodUnits: firstHalfUnits,
    unitsGrowthPct,
  };
}

/**
 * Generate Sales Over Time data points (Daily, Weekly, Monthly)
 */
export function calculateSalesOverTime(
  records: VendingRecord[],
  granularity: 'daily' | 'weekly' | 'monthly' = 'daily'
): TimeSeriesPoint[] {
  if (records.length === 0) return [];

  if (granularity === 'daily') {
    const dailyMap: Record<string, { sales: number; units: number }> = {};
    for (const r of records) {
      if (!dailyMap[r.date]) dailyMap[r.date] = { sales: 0, units: 0 };
      dailyMap[r.date].sales += r.salesAmount;
      dailyMap[r.date].units += r.unitsSold;
    }

    const sortedDates = Object.keys(dailyMap).sort();
    return sortedDates.map((dateStr) => {
      const d = new Date(dateStr + 'T12:00:00Z');
      const label = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      return {
        date: dateStr,
        label,
        sales: Number(dailyMap[dateStr].sales.toFixed(2)),
        units: dailyMap[dateStr].units,
      };
    });
  }

  if (granularity === 'weekly') {
    const weeklyMap: Record<string, { sales: number; units: number; firstDate: string }> = {};

    for (const r of records) {
      const d = new Date(r.date + 'T12:00:00Z');
      // ISO week calculation
      const dayNr = (d.getUTCDay() + 6) % 7;
      d.setUTCDate(d.getUTCDate() - dayNr + 3);
      const firstThursday = d.getTime();
      d.setUTCMonth(0, 1);
      if (d.getUTCDay() !== 4) {
        d.setUTCMonth(0, 1 + ((4 - d.getUTCDay() + 7) % 7));
      }
      const weekNumber = 1 + Math.ceil((firstThursday - d.getTime()) / 604800000);
      const weekKey = `W${weekNumber}-${d.getUTCFullYear()}`;

      if (!weeklyMap[weekKey]) {
        weeklyMap[weekKey] = { sales: 0, units: 0, firstDate: r.date };
      }
      weeklyMap[weekKey].sales += r.salesAmount;
      weeklyMap[weekKey].units += r.unitsSold;
    }

    return Object.entries(weeklyMap)
      .sort((a, b) => a[1].firstDate.localeCompare(b[1].firstDate))
      .map(([weekKey, data]) => ({
        date: data.firstDate,
        label: weekKey.replace(/-\d{4}/, ''),
        sales: Number(data.sales.toFixed(2)),
        units: data.units,
      }));
  }

  // Monthly
  const monthlyMap: Record<string, { sales: number; units: number; firstDate: string }> = {};
  for (const r of records) {
    const monthKey = r.date.substring(0, 7); // YYYY-MM
    if (!monthlyMap[monthKey]) {
      monthlyMap[monthKey] = { sales: 0, units: 0, firstDate: r.date };
    }
    monthlyMap[monthKey].sales += r.salesAmount;
    monthlyMap[monthKey].units += r.unitsSold;
  }

  return Object.entries(monthlyMap)
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([monthKey, data]) => {
      const d = new Date(`${monthKey}-01T12:00:00Z`);
      const label = d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
      return {
        date: monthKey,
        label,
        sales: Number(data.sales.toFixed(2)),
        units: data.units,
      };
    });
}

/**
 * Product-wise sales aggregation and demand calculations
 */
export function calculateProductDemandAnalysis(records: VendingRecord[]): ProductDemandItem[] {
  if (records.length === 0) return [];

  // Group by product
  const grouped: Record<
    string,
    {
      units: number;
      sales: number;
      unitPrice: number;
      records: VendingRecord[];
    }
  > = {};

  const allDates = Array.from(new Set(records.map((r) => r.date))).sort();
  const midPoint = Math.floor(allDates.length / 2);
  const firstHalfDates = new Set(allDates.slice(0, midPoint));
  const secondHalfDates = new Set(allDates.slice(midPoint));

  for (const r of records) {
    if (!grouped[r.product]) {
      grouped[r.product] = {
        units: 0,
        sales: 0,
        unitPrice: r.unitPrice,
        records: [],
      };
    }
    grouped[r.product].units += r.unitsSold;
    grouped[r.product].sales += r.salesAmount;
    grouped[r.product].records.push(r);
  }

  const distinctDays = allDates.length || 1;
  const latestInventory = getLatestInventoryState(records);

  // Calculate current stock & reorder levels aggregated across all machines for this product
  const stockSummaryByProduct: Record<string, { currentStock: number; reorderLevel: number; category: string }> = {};

  for (const inv of latestInventory.values()) {
    if (!stockSummaryByProduct[inv.product]) {
      stockSummaryByProduct[inv.product] = {
        currentStock: 0,
        reorderLevel: 0,
        category: 'Snacks',
      };
    }
    stockSummaryByProduct[inv.product].currentStock += inv.closingStock;
    stockSummaryByProduct[inv.product].reorderLevel += inv.reorderLevel;
  }

  // Find units distribution to determine demand quantiles
  const unitsValues = Object.values(grouped)
    .map((g) => g.units)
    .sort((a, b) => a - b);
  const p33 = unitsValues[Math.floor(unitsValues.length * 0.33)] || 0;
  const p66 = unitsValues[Math.floor(unitsValues.length * 0.66)] || 0;

  const result: ProductDemandItem[] = [];

  for (const [prodName, group] of Object.entries(grouped)) {
    const avgDailyUnits = Number((group.units / distinctDays).toFixed(1));

    // Calculate trend: units in 2nd half vs 1st half
    let firstHalfUnits = 0;
    let secondHalfUnits = 0;
    for (const r of group.records) {
      if (firstHalfDates.has(r.date)) firstHalfUnits += r.unitsSold;
      if (secondHalfDates.has(r.date)) secondHalfUnits += r.unitsSold;
    }

    let trendDeltaPct = 0;
    if (firstHalfUnits > 0) {
      trendDeltaPct = Number((((secondHalfUnits - firstHalfUnits) / firstHalfUnits) * 100).toFixed(1));
    }

    let demandTrend: TrendDirection = 'Stable';
    if (trendDeltaPct >= 8) demandTrend = 'Increasing';
    else if (trendDeltaPct <= -8) demandTrend = 'Declining';

    let demandLevel: DemandTier = 'Medium';
    if (group.units >= p66) demandLevel = 'High';
    else if (group.units <= p33) demandLevel = 'Low';

    const stockInfo = stockSummaryByProduct[prodName] || {
      currentStock: 0,
      reorderLevel: 10,
      category: 'General',
    };

    let stockStatus: StockStatus = 'In Stock';
    if (stockInfo.currentStock === 0) stockStatus = 'Out of Stock';
    else if (stockInfo.currentStock <= stockInfo.reorderLevel) stockStatus = 'Low Stock';

    const restockSuggested = Math.max(0, stockInfo.reorderLevel * 2 - stockInfo.currentStock);

    result.push({
      product: prodName,
      category: stockInfo.category,
      unitsSold: group.units,
      salesAmount: Number(group.sales.toFixed(2)),
      unitPrice: group.unitPrice,
      avgDailyUnits,
      demandLevel,
      demandTrend,
      trendDeltaPct,
      currentStock: stockInfo.currentStock,
      reorderLevel: stockInfo.reorderLevel,
      stockStatus,
      restockSuggested,
    });
  }

  return result;
}

/**
 * Machine and Location performance aggregation
 */
export function calculateMachinePerformance(records: VendingRecord[]): MachinePerformanceItem[] {
  if (records.length === 0) return [];

  const grouped: Record<
    string,
    {
      machineId: string;
      location: string;
      sales: number;
      units: number;
      productUnits: Record<string, number>;
    }
  > = {};

  let overallSales = 0;

  for (const r of records) {
    overallSales += r.salesAmount;
    if (!grouped[r.machineId]) {
      grouped[r.machineId] = {
        machineId: r.machineId,
        location: r.location,
        sales: 0,
        units: 0,
        productUnits: {},
      };
    }
    grouped[r.machineId].sales += r.salesAmount;
    grouped[r.machineId].units += r.unitsSold;
    grouped[r.machineId].productUnits[r.product] = (grouped[r.machineId].productUnits[r.product] || 0) + r.unitsSold;
  }

  // Get current inventory per machine from latest inventory state
  const latestInventory = getLatestInventoryState(records);
  const machineInventoryMap: Record<string, number> = {};

  for (const inv of latestInventory.values()) {
    machineInventoryMap[inv.machineId] = (machineInventoryMap[inv.machineId] || 0) + inv.closingStock;
  }

  return Object.values(grouped).map((m) => {
    // Find top product in this machine
    let topProd = 'N/A';
    let maxProdUnits = -1;
    for (const [p, u] of Object.entries(m.productUnits)) {
      if (u > maxProdUnits) {
        maxProdUnits = u;
        topProd = p;
      }
    }

    const revenueSharePct = overallSales > 0 ? Number(((m.sales / overallSales) * 100).toFixed(1)) : 0;

    return {
      machineId: m.machineId,
      location: m.location,
      totalSales: Number(m.sales.toFixed(2)),
      unitsSold: m.units,
      currentInventory: machineInventoryMap[m.machineId] || 0,
      topProduct: topProd,
      revenueSharePct,
      activeStatus: 'Operational',
    };
  });
}

/**
 * Low stock alerts generator (by machine shelf)
 */
export function generateLowStockAlerts(records: VendingRecord[]) {
  const latest = getLatestInventoryState(records);
  const alerts: {
    id: string;
    machineId: string;
    location: string;
    product: string;
    currentStock: number;
    reorderLevel: number;
    unitsSold: number;
    demandLevel: DemandTier;
    status: StockStatus;
    urgency: 'Critical' | 'High' | 'Warning';
    restockNeeded: number;
  }[] = [];

  for (const item of latest.values()) {
    if (item.closingStock <= item.reorderLevel) {
      let urgency: 'Critical' | 'High' | 'Warning' = 'Warning';
      if (item.closingStock === 0) {
        urgency = 'Critical';
      } else if (item.closingStock <= Math.floor(item.reorderLevel * 0.5)) {
        urgency = 'High';
      }

      alerts.push({
        id: `ALERT-${item.machineId}-${item.product}`,
        machineId: item.machineId,
        location: item.location,
        product: item.product,
        currentStock: item.closingStock,
        reorderLevel: item.reorderLevel,
        unitsSold: item.unitsSold,
        demandLevel: item.demandLevel,
        status: item.stockStatus,
        urgency,
        restockNeeded: Math.max(1, item.reorderLevel * 2 - item.closingStock),
      });
    }
  }

  // Sort by urgency: Critical first, then High, then Warning
  const urgencyWeight = { Critical: 3, High: 2, Warning: 1 };
  return alerts.sort((a, b) => urgencyWeight[b.urgency] - urgencyWeight[a.urgency]);
}

/**
 * Generate business insights dynamically from filtered dataset
 */
export function generateKeyInsights(
  records: VendingRecord[],
  kpis: AggregatedKPIs,
  demandItems: ProductDemandItem[],
  machineItems: MachinePerformanceItem[]
): BusinessInsight[] {
  if (records.length === 0 || demandItems.length === 0) {
    return [
      {
        id: 'ins-no-data',
        title: 'Insufficient Filtered Data',
        category: 'Operations',
        description: 'No vending records match the active criteria. Broaden filter criteria to see analytics.',
        type: 'info',
      },
    ];
  }

  const insights: BusinessInsight[] = [];

  // 1. Highest sales revenue product
  const sortedBySales = [...demandItems].sort((a, b) => b.salesAmount - a.salesAmount);
  const topSales = sortedBySales[0];
  if (topSales) {
    insights.push({
      id: 'ins-top-sales',
      title: `${topSales.product} Leads Overall Revenue`,
      category: 'Sales',
      description: `Generated ₹${topSales.salesAmount.toLocaleString('en-IN')} across ${topSales.unitsSold} units, representing the top revenue stream in this selection.`,
      metricText: `₹${topSales.salesAmount.toLocaleString('en-IN')}`,
      type: 'positive',
    });
  }

  // 2. Highest volume demand product
  const sortedByUnits = [...demandItems].sort((a, b) => b.unitsSold - a.unitsSold);
  const topDemand = sortedByUnits[0];
  if (topDemand) {
    insights.push({
      id: 'ins-top-demand',
      title: `${topDemand.product} Has Highest Customer Velocity`,
      category: 'Demand',
      description: `Moving at ~${topDemand.avgDailyUnits} units/day. Ensure refill cycles are prioritized to prevent stockouts during peak hours.`,
      metricText: `${topDemand.unitsSold} Units Sold`,
      type: 'positive',
    });
  }

  // 3. Products approaching or at reorder level (critical stock alert)
  const lowStock = demandItems.filter((d) => d.currentStock <= d.reorderLevel);
  if (lowStock.length > 0) {
    const critical = lowStock.find((d) => d.currentStock === 0) || lowStock[0];
    insights.push({
      id: 'ins-reorder-alert',
      title: `${critical.product} Approaching Stock Exhaustion`,
      category: 'Inventory',
      description: `${critical.currentStock} units remaining against reorder threshold of ${critical.reorderLevel}. Restock batch recommended immediately.`,
      metricText: `${critical.currentStock} in stock`,
      type: critical.currentStock === 0 ? 'urgent' : 'warning',
      actionText: 'Schedule Restock',
    });
  }

  // 4. Product with sharpest rising demand
  const risingProducts = [...demandItems].filter((d) => d.demandTrend === 'Increasing').sort((a, b) => b.trendDeltaPct - a.trendDeltaPct);
  if (risingProducts.length > 0) {
    const rising = risingProducts[0];
    insights.push({
      id: 'ins-rising-demand',
      title: `Surge in ${rising.product} Consumption`,
      category: 'Demand',
      description: `Demand climbed +${rising.trendDeltaPct}% over recent observation intervals. Consider expanding shelf slot allocation.`,
      metricText: `+${rising.trendDeltaPct}% Velocity`,
      type: 'positive',
    });
  }

  // 5. Product with declining demand
  const decliningProducts = [...demandItems].filter((d) => d.demandTrend === 'Declining').sort((a, b) => a.trendDeltaPct - b.trendDeltaPct);
  if (decliningProducts.length > 0) {
    const declining = decliningProducts[0];
    insights.push({
      id: 'ins-declining-demand',
      title: `Downtrend Noted in ${declining.product}`,
      category: 'Demand',
      description: `Units sold dropped by ${Math.abs(declining.trendDeltaPct)}%. Review shelf visibility or swap facing with high-demand SKUs.`,
      metricText: `${declining.trendDeltaPct}% Change`,
      type: 'warning',
    });
  }

  // 6. Top performing machine / location
  const sortedMachines = [...machineItems].sort((a, b) => b.totalSales - a.totalSales);
  const bestMachine = sortedMachines[0];
  if (bestMachine) {
    insights.push({
      id: 'ins-top-machine',
      title: `${bestMachine.location} (${bestMachine.machineId}) Dominates Volume`,
      category: 'Location',
      description: `Contributes ${bestMachine.revenueSharePct}% of network revenue with ₹${bestMachine.totalSales.toLocaleString('en-IN')} in gross receipts.`,
      metricText: `${bestMachine.revenueSharePct}% Net Share`,
      type: 'positive',
    });
  }

  // 7. Overstock risk: High inventory with low sales
  const overstocked = demandItems.filter(
    (d) => d.currentStock > d.reorderLevel * 1.8 && d.demandLevel === 'Low'
  );
  if (overstocked.length > 0) {
    const item = overstocked[0];
    insights.push({
      id: 'ins-overstock-risk',
      title: `Capital Tied in Slow-Moving ${item.product}`,
      category: 'Inventory',
      description: `Current inventory (${item.currentStock} units) is high relative to velocity (${item.unitsSold} units total). Pause reordering until stock normalizes.`,
      metricText: `${item.currentStock} units held`,
      type: 'info',
    });
  }

  return insights.slice(0, 6);
}
