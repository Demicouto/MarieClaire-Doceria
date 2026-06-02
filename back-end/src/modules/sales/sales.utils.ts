export type SaleCalculationItem = {
  quantity: number;
  unitPrice: number;
  unitCost: number;
};

export function calculateSaleTotals(items: SaleCalculationItem[]) {
  const totalAmount = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const totalCost = items.reduce((sum, item) => sum + item.unitCost * item.quantity, 0);

  return {
    totalAmount,
    totalCost,
    profit: totalAmount - totalCost
  };
}
