import { describe, expect, it } from "vitest";
import { calculateSaleTotals } from "../src/modules/sales/sales.utils.js";

describe("calculateSaleTotals", () => {
  it("calcula total, custo e lucro da venda", () => {
    const result = calculateSaleTotals([
      { quantity: 2, unitPrice: 8, unitCost: 3 },
      { quantity: 1, unitPrice: 5, unitCost: 2 }
    ]);

    expect(result).toEqual({
      totalAmount: 21,
      totalCost: 8,
      profit: 13
    });
  });
});
