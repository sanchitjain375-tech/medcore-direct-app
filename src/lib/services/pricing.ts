export interface LineCalculationInput {
  quantity: number;
  unitPrice: number;
  gstRate: number; // e.g. 5, 12, 18
}

export interface OrderTotalsInput {
  lines: LineCalculationInput[];
  discountAmount: number;
  deliveryCharge: number;
}

export interface OrderTotalsResult {
  subtotal: number;
  discountAmount: number;
  taxableValue: number;
  gstAmount: number;
  deliveryCharge: number;
  totalPayable: number;
}

export function round2(val: number): number {
  return Math.round((val + Number.EPSILON) * 100) / 100;
}

export function computeUnitPriceNormalized(packPrice: number, unitsPerPack: number): number {
  if (unitsPerPack <= 0) return round2(packPrice);
  return round2(packPrice / unitsPerPack);
}

/**
 * Computes order totals with strict separation of product prices, discount, GST, and delivery charges.
 * Delivery charges are never silently bundled into product prices.
 */
export function calculateOrderTotals(input: OrderTotalsInput): OrderTotalsResult {
  const subtotal = round2(
    input.lines.reduce((sum, l) => sum + l.unitPrice * l.quantity, 0)
  );
  const safeDiscount = Math.min(round2(Math.max(0, input.discountAmount)), subtotal);
  const taxableValue = round2(subtotal - safeDiscount);

  // Proportionally distribute discount across lines before applying each line's configured GST rate
  const discountRatio = subtotal > 0 ? taxableValue / subtotal : 1;
  const gstAmount = round2(
    input.lines.reduce((sum, l) => {
      const lineTaxable = l.unitPrice * l.quantity * discountRatio;
      return sum + (lineTaxable * l.gstRate) / 100;
    }, 0)
  );

  const deliveryCharge = round2(Math.max(0, input.deliveryCharge));
  const totalPayable = round2(taxableValue + gstAmount + deliveryCharge);

  return {
    subtotal,
    discountAmount: safeDiscount,
    taxableValue,
    gstAmount,
    deliveryCharge,
    totalPayable,
  };
}
