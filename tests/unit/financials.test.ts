import { expect, it } from "vitest";
import { profitMargin, revenueGrowth } from "../../src/engine/buildFinancialSeries";

it("calculates margins, including negative ones", () => {
  expect(profitMargin(638, 54).value).toBeCloseTo(8.4639, 4);
  expect(profitMargin(100, -25).value).toBe(-25);
});

it("gives a reason instead of a margin when revenue is unusable", () => {
  for (const revenue of [0, -5, null]) {
    expect(profitMargin(revenue, 1)).toEqual({ value: null, unavailableReason: expect.any(String) });
  }
});

it("calculates growth only from a positive previous year", () => {
  expect(revenueGrowth(150, 100).value).toBe(50);
  expect(revenueGrowth(0, 100).value).toBe(-100);
  for (const previous of [undefined, null, 0, -10]) expect(revenueGrowth(100, previous).value).toBeNull();
  expect(revenueGrowth(null, 100).value).toBeNull();
});
