import { expect, it } from "vitest";
import { formatExactMoney, formatMoney, formatPerHundred, formatPercent, parseUnit, toInr } from "../../src/utils/currency";

it.each([
  [1_840_000, "rupees", 1_840_000, "₹18.4 lakh"],
  [6.38, "crores", 63_800_000, "₹6.38 crore"],
  [0.54, "crores", 5_400_000, "₹54 lakh"],
  [214.7, "lakhs", 21_470_000, "₹2.147 crore"],
  [1124.6, "lakhs", 112_460_000, "₹11.246 crore"],
  [-22.6, "lakhs", -2_260_000, "-₹22.6 lakh"],
] as const)("converts %d %s", (value, unit, inr, text) => {
  expect(toInr(value, unit)).toBe(inr);
  expect(formatExactMoney(inr)).toBe(text);
});

it("rejects amounts it cannot represent safely", () => {
  expect(() => toInr(Number.NaN, "lakhs")).toThrow(RangeError);
  expect(() => toInr(1e300, "crores")).toThrow(RangeError);
});

it("accepts only supported units", () => {
  expect(parseUnit(" Lakhs ")).toBe("lakhs");
  for (const unit of ["millions", "", "toString", null, undefined]) expect(parseUnit(unit)).toBeNull();
});

it("formats percentages", () => expect(formatPercent(8.4639)).toBe("8.46%"));

it("says amounts the everyday way, rounded for sentences", () => {
  expect([112_460_000, -2_260_000, 77_000, 0].map(formatMoney)).toEqual(["₹11.25 crore", "-₹22.6 lakh", "₹77,000", "₹0"]);
  expect([9.0966, -16.8478].map(formatPerHundred)).toEqual(["₹9.10 kept", "₹16.85 lost"]);
});
