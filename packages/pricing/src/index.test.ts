import {
  calculateTimeAdjustment,
  calculateDemandAdjustment,
  calculateInventoryAdjustment,
  calculatePrice,
  getWeights,
} from "./index";

const timeThresholds = [
  { days: 30, adjustment: 0 },
  { days: 7, adjustment: 0.2 },
  { days: 1, adjustment: 0.5 },
];

const demandThresholds = [
  { bookingsPerHour: 10, adjustment: 0.15 },
];

const inventoryThresholds = [
  { remainingPercent: 20, adjustment: 0.25 },
];

const thresholds = {
  timeBased: timeThresholds,
  demandBased: demandThresholds,
  inventoryBased: inventoryThresholds,
};

const weights = {
  timeBased: 0.4,
  demandBased: 0.3,
  inventoryBased: 0.3,
};

describe("calculateTimeAdjustment", () => {
  it("returns 0 adjustment for events 30+ days out", () => {
    const futureDate = new Date(Date.now() + 35 * 24 * 60 * 60 * 1000);
    expect(calculateTimeAdjustment(futureDate, timeThresholds)).toBe(0);
  });

  it("returns 0.2 adjustment for events within 7 days", () => {
    const futureDate = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000);
    expect(calculateTimeAdjustment(futureDate, timeThresholds)).toBe(0.2);
  });

  it("returns 0.5 adjustment for events tomorrow", () => {
    const futureDate = new Date(Date.now() + 1 * 24 * 60 * 60 * 1000);
    expect(calculateTimeAdjustment(futureDate, timeThresholds)).toBe(0.5);
  });
});

describe("calculateDemandAdjustment", () => {
  it("returns 0 adjustment when bookings are low", () => {
    expect(calculateDemandAdjustment(5, demandThresholds)).toBe(0);
  });

  it("returns 0.15 adjustment when bookings exceed threshold", () => {
    expect(calculateDemandAdjustment(15, demandThresholds)).toBe(0.15);
  });
});

describe("calculateInventoryAdjustment", () => {
  it("returns 0 adjustment when plenty of tickets remain", () => {
    expect(calculateInventoryAdjustment(100, 50, inventoryThresholds)).toBe(0);
  });

  it("returns 0.25 adjustment when less than 20% remain", () => {
    expect(calculateInventoryAdjustment(100, 85, inventoryThresholds)).toBe(0.25);
  });
});

describe("calculatePrice", () => {
  it("calculates base price with no adjustments", () => {
    const farFuture = new Date(Date.now() + 40 * 24 * 60 * 60 * 1000);
    const result = calculatePrice(100, 50, 200, thresholds, weights, farFuture, 0, 100, 0);
    expect(result.finalPrice).toBe(100);
  });

  it("respects floor price", () => {
    const farFuture = new Date(Date.now() + 40 * 24 * 60 * 60 * 1000);
    const result = calculatePrice(100, 80, 200, {
      timeBased: [{ days: 30, adjustment: -0.5 }],
      demandBased: [],
      inventoryBased: [],
    }, weights, farFuture, 0, 100, 0);
    expect(result.finalPrice).toBeGreaterThanOrEqual(80);
  });

  it("respects ceiling price", () => {
    const tomorrow = new Date(Date.now() + 1 * 24 * 60 * 60 * 1000);
    const result = calculatePrice(100, 50, 120, thresholds, weights, tomorrow, 20, 100, 90);
    expect(result.finalPrice).toBeLessThanOrEqual(120);
  });

  it("combines weighted adjustments correctly", () => {
    const tomorrow = new Date(Date.now() + 1 * 24 * 60 * 60 * 1000);
    const result = calculatePrice(100, 50, 300, thresholds, weights, tomorrow, 15, 100, 85);
    const expectedTimeAdj = 0.5 * 0.4;
    const expectedDemandAdj = 0.15 * 0.3;
    const expectedInventoryAdj = 0.25 * 0.3;
    const expectedTotal = 1 + expectedTimeAdj + expectedDemandAdj + expectedInventoryAdj;
    expect(result.finalPrice).toBe(Math.round(100 * expectedTotal * 100) / 100);
  });
});

describe("getWeights", () => {
  const originalEnv = { ...process.env };

  afterEach(() => {
    process.env = { ...originalEnv };
  });

  it("returns default weights when no env vars are set", () => {
    delete process.env.TIME_WEIGHT;
    delete process.env.DEMAND_WEIGHT;
    delete process.env.INVENTORY_WEIGHT;
    const result = getWeights();
    expect(result).toEqual({ timeBased: 0.4, demandBased: 0.3, inventoryBased: 0.3 });
  });

  it("reads weights from environment variables", () => {
    process.env.TIME_WEIGHT = "0.5";
    process.env.DEMAND_WEIGHT = "0.25";
    process.env.INVENTORY_WEIGHT = "0.25";
    const result = getWeights();
    expect(result).toEqual({ timeBased: 0.5, demandBased: 0.25, inventoryBased: 0.25 });
  });

  it("parses numeric weights correctly", () => {
    process.env.TIME_WEIGHT = "0";
    process.env.DEMAND_WEIGHT = "1";
    process.env.INVENTORY_WEIGHT = "0.5";
    const result = getWeights();
    expect(result).toEqual({ timeBased: 0, demandBased: 1, inventoryBased: 0.5 });
  });
});
