import { MachineMetadata, ProductCatalogItem, VendingRecord } from '../types/dashboard';

export const PRODUCT_CATALOG: ProductCatalogItem[] = [
  { id: 'p1', name: 'Coca-Cola', category: 'Beverage', unitPrice: 40, reorderLevel: 4, targetMaxStock: 16 },
  { id: 'p2', name: 'Pepsi', category: 'Beverage', unitPrice: 40, reorderLevel: 4, targetMaxStock: 16 },
  { id: 'p3', name: 'Sprite', category: 'Beverage', unitPrice: 40, reorderLevel: 4, targetMaxStock: 14 },
  { id: 'p4', name: 'Water', category: 'Beverage', unitPrice: 20, reorderLevel: 5, targetMaxStock: 20 },
  { id: 'p5', name: 'Lays', category: 'Snacks', unitPrice: 20, reorderLevel: 5, targetMaxStock: 18 },
  { id: 'p6', name: 'Kurkure', category: 'Snacks', unitPrice: 20, reorderLevel: 5, targetMaxStock: 18 },
  { id: 'p7', name: 'Chocolate', category: 'Confectionery', unitPrice: 35, reorderLevel: 4, targetMaxStock: 15 },
  { id: 'p8', name: 'Energy Drink', category: 'Beverage', unitPrice: 60, reorderLevel: 3, targetMaxStock: 12 },
];

export const MACHINES: MachineMetadata[] = [
  { id: 'VM-101', location: 'Jaipur Central', areaType: 'Metro Transit', status: 'Active' },
  { id: 'VM-102', location: 'College Campus', areaType: 'University Campus', status: 'Active' },
  { id: 'VM-103', location: 'Office Area', areaType: 'Tech Park', status: 'Active' },
  { id: 'VM-104', location: 'Mall Area', areaType: 'Shopping Mall', status: 'Active' },
  { id: 'VM-105', location: 'Airport Area', areaType: 'Terminal Concourse', status: 'Active' },
];

/**
 * Deterministic pseudo-random number generator for reproducible seed telemetry
 */
function seededRandom(seed: number) {
  const x = Math.sin(seed++) * 10000;
  return x - Math.floor(x);
}

/**
 * Generates 30 days of realistic daily operations records for Vendprime's 5 vending machines in Jaipur.
 * Realistic operational figures for a 2-year old vending startup:
 * - 8 products
 * - Daily units per machine: ~12-24 items
 * - Daily revenue per machine: ₹450 - ₹950
 * - 30-day total network sales across 5 machines: ~₹1,00,000 - ₹1,20,000
 */
export function generateInitialDataset(): VendingRecord[] {
  const records: VendingRecord[] = [];
  const daysCount = 30;
  
  // Reference date: 2026-10-03
  const endDate = new Date('2026-10-03T12:00:00Z');

  // Track running stock per machine coil: key = `${machineId}_${productName}`
  const currentInventoryState: Record<string, number> = {};

  // Initialize initial machine slot stocks
  MACHINES.forEach((machine, mIdx) => {
    PRODUCT_CATALOG.forEach((product, pIdx) => {
      const key = `${machine.id}_${product.name}`;
      const rand = seededRandom(mIdx * 50 + pIdx * 9 + 3);
      currentInventoryState[key] = Math.floor(product.targetMaxStock * (0.65 + rand * 0.3));
    });
  });

  // Generate day by day chronologically
  for (let dayOffset = daysCount - 1; dayOffset >= 0; dayOffset--) {
    const d = new Date(endDate);
    d.setUTCDate(d.getUTCDate() - dayOffset);
    const dateStr = d.toISOString().split('T')[0];
    const dayOfWeek = d.getUTCDay();
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;

    MACHINES.forEach((machine, mIdx) => {
      // Footfall pattern by location
      let locationFactor = 1.0;
      if (machine.location === 'College Campus') {
        locationFactor = isWeekend ? 0.4 : 1.3;
      } else if (machine.location === 'Office Area') {
        locationFactor = isWeekend ? 0.25 : 1.25;
      } else if (machine.location === 'Mall Area') {
        locationFactor = isWeekend ? 1.6 : 0.85;
      } else if (machine.location === 'Jaipur Central') {
        locationFactor = isWeekend ? 1.1 : 1.2;
      } else if (machine.location === 'Airport Area') {
        locationFactor = 1.05;
      }

      PRODUCT_CATALOG.forEach((product, pIdx) => {
        const key = `${machine.id}_${product.name}`;
        const openingStock = currentInventoryState[key] ?? product.targetMaxStock;

        // Base daily units for this product
        let baseUnits = 2;
        if (product.name === 'Water') baseUnits = 4;
        else if (product.name === 'Kurkure' || product.name === 'Lays') baseUnits = 3;
        else if (product.name === 'Coca-Cola' || product.name === 'Pepsi') baseUnits = 2;
        else if (product.name === 'Chocolate') baseUnits = 2;
        else if (product.name === 'Energy Drink') baseUnits = 1;
        else if (product.name === 'Sprite') baseUnits = 1;

        // Specific location preferences
        if (machine.location === 'College Campus' && (product.name === 'Kurkure' || product.name === 'Energy Drink')) {
          baseUnits += 1;
        }
        if (machine.location === 'Office Area' && product.name === 'Water') {
          baseUnits += 1;
        }
        if (machine.location === 'Mall Area' && (product.name === 'Coca-Cola' || product.name === 'Chocolate')) {
          baseUnits += 1;
        }

        const seedVal = dayOffset * 300 + mIdx * 20 + pIdx;
        const dailyVariation = 0.7 + seededRandom(seedVal) * 0.6;
        let unitsDemand = Math.round(baseUnits * locationFactor * dailyVariation);

        // Maximum units sold cannot exceed what was in the spiral
        const unitsSold = Math.min(unitsDemand, openingStock);

        // Realistic route replenishment
        let restockedUnits = 0;
        const stockAfterSales = openingStock - unitsSold;

        // Refill occurs every 4 days if stock is at or below reorder level
        const isRestockDay = dayOffset % 4 === 0;
        if (stockAfterSales <= product.reorderLevel && isRestockDay && dayOffset > 2) {
          restockedUnits = product.targetMaxStock - stockAfterSales;
        } else if (stockAfterSales <= 1 && dayOffset > 1) {
          restockedUnits = product.targetMaxStock - stockAfterSales;
        }

        const closingStock = stockAfterSales + restockedUnits;
        currentInventoryState[key] = closingStock;

        // Demand classification based on empirical daily sales
        let demandLevel: 'High' | 'Medium' | 'Low' = 'Medium';
        if (unitsSold >= 3) demandLevel = 'High';
        else if (unitsSold <= 1) demandLevel = 'Low';

        // Stock status
        let stockStatus: 'In Stock' | 'Low Stock' | 'Out of Stock' = 'In Stock';
        if (closingStock === 0) stockStatus = 'Out of Stock';
        else if (closingStock <= product.reorderLevel) stockStatus = 'Low Stock';

        const salesAmount = unitsSold * product.unitPrice;

        records.push({
          id: `REC-${dateStr.replace(/-/g, '')}-${machine.id}-${product.id}`,
          date: dateStr,
          machineId: machine.id,
          location: machine.location,
          product: product.name,
          unitsSold,
          unitPrice: product.unitPrice,
          salesAmount,
          openingStock,
          restockedUnits,
          closingStock,
          reorderLevel: product.reorderLevel,
          demandLevel,
          stockStatus,
        });
      });
    });
  }

  return records;
}
