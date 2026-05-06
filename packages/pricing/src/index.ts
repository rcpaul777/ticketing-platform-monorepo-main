export interface PricingThresholds {
  timeBased: Array<{ days: number; adjustment: number }>;
  demandBased: Array<{ bookingsPerHour: number; adjustment: number }>;
  inventoryBased: Array<{ remainingPercent: number; adjustment: number }>;
}

export interface PricingWeights {
  timeBased: number;
  demandBased: number;
  inventoryBased: number;
}

export interface PriceBreakdown {
  basePrice: number;
  timeAdjustment: number;
  demandAdjustment: number;
  inventoryAdjustment: number;
  totalAdjustment: number;
  finalPrice: number;
  rawTimeAdjustment: number;
  rawDemandAdjustment: number;
  rawInventoryAdjustment: number;
  timeWeight: number;
  demandWeight: number;
  inventoryWeight: number;
}

const DEFAULT_WEIGHTS: PricingWeights = {
  timeBased: 0.4,
  demandBased: 0.3,
  inventoryBased: 0.3,
};

export function calculateTimeAdjustment(
  eventDate: Date,
  thresholds: Array<{ days: number; adjustment: number }>
): number {
  const now = new Date();
  const daysUntilEvent = (eventDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
  
  for (const threshold of thresholds.sort((a, b) => a.days - b.days)) {
    if (daysUntilEvent <= threshold.days) {
      return threshold.adjustment;
    }
  }
  return 0;
}

export function calculateDemandAdjustment(
  bookingsInLastHour: number,
  thresholds: Array<{ bookingsPerHour: number; adjustment: number }>
): number {
  let adjustment = 0;
  for (const threshold of thresholds.sort((a, b) => a.bookingsPerHour - b.bookingsPerHour)) {
    if (bookingsInLastHour >= threshold.bookingsPerHour) {
      adjustment = threshold.adjustment;
    }
  }
  return adjustment;
}

export function calculateInventoryAdjustment(
  totalTickets: number,
  bookedTickets: number,
  thresholds: Array<{ remainingPercent: number; adjustment: number }>
): number {
  const remaining = totalTickets - bookedTickets;
  const remainingPercent = (remaining / totalTickets) * 100;
  
  let adjustment = 0;
  for (const threshold of thresholds.sort((a, b) => b.remainingPercent - a.remainingPercent)) {
    if (remainingPercent <= threshold.remainingPercent) {
      adjustment = threshold.adjustment;
    }
  }
  return adjustment;
}

export function getWeights(): PricingWeights {
  return {
    timeBased: parseFloat(process.env.TIME_WEIGHT || String(DEFAULT_WEIGHTS.timeBased)),
    demandBased: parseFloat(process.env.DEMAND_WEIGHT || String(DEFAULT_WEIGHTS.demandBased)),
    inventoryBased: parseFloat(process.env.INVENTORY_WEIGHT || String(DEFAULT_WEIGHTS.inventoryBased)),
  };
}

export function calculatePrice(
  basePrice: number,
  floorPrice: number,
  ceilingPrice: number,
  thresholds: PricingThresholds,
  weights: PricingWeights,
  eventDate: Date,
  bookingsInLastHour: number,
  totalTickets: number,
  bookedTickets: number
): PriceBreakdown {
  const rawTimeAdj = calculateTimeAdjustment(eventDate, thresholds.timeBased);
  const rawDemandAdj = calculateDemandAdjustment(bookingsInLastHour, thresholds.demandBased);
  const rawInventoryAdj = calculateInventoryAdjustment(totalTickets, bookedTickets, thresholds.inventoryBased);
  
  const timeAdj = rawTimeAdj * weights.timeBased;
  const demandAdj = rawDemandAdj * weights.demandBased;
  const inventoryAdj = rawInventoryAdj * weights.inventoryBased;
  
  const totalAdjustment = timeAdj + demandAdj + inventoryAdj;
  let finalPrice = basePrice * (1 + totalAdjustment);
  
  finalPrice = Math.max(floorPrice, Math.min(ceilingPrice, finalPrice));
  finalPrice = Math.round(finalPrice * 100) / 100;
  
  return {
    basePrice,
    timeAdjustment: timeAdj,
    demandAdjustment: demandAdj,
    inventoryAdjustment: inventoryAdj,
    totalAdjustment,
    finalPrice,
    rawTimeAdjustment: rawTimeAdj,
    rawDemandAdjustment: rawDemandAdj,
    rawInventoryAdjustment: rawInventoryAdj,
    timeWeight: weights.timeBased,
    demandWeight: weights.demandBased,
    inventoryWeight: weights.inventoryBased,
  };
}
