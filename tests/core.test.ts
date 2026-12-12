import { describe, it, expect } from "vitest";
import { calculateOrderTotals, computeUnitPriceNormalized } from "../src/lib/services/pricing";
import { planFefoAllocation, classifyExpiryAlert } from "../src/lib/services/inventory";
import { validateCouponRules } from "../src/lib/services/coupon";
import { evaluateProductPublishGate } from "../src/lib/services/compliance";

describe("Pricing & GST Separation", () => {
  it("computes normalized unit price and separates delivery from product GST", () => {
    expect(computeUnitPriceNormalized(350, 100)).toBe(3.5);
    const totals = calculateOrderTotals({
      lines: [{ quantity: 2, unitPrice: 500, gstRate: 12 }],
      discountAmount: 100,
      deliveryCharge: 49,
    });
    expect(totals.subtotal).toBe(1000);
    expect(totals.taxableValue).toBe(900);
    expect(totals.gstAmount).toBe(108);
    expect(totals.deliveryCharge).toBe(49);
    expect(totals.totalPayable).toBe(1057);
  });
});

describe("FEFO Inventory & Expiry Blocking", () => {
  it("allocates earliest non-expired PASSED batch and blocks expired stock", () => {
    const now = new Date("2026-06-01T00:00:00Z");
    const result = planFefoAllocation(
      [
        {
          id: "b-expired",
          batchNumber: "EXP-1",
          expiryDate: new Date("2026-05-01T00:00:00Z"),
          qtyAvailable: 50,
          qcStatus: "PASSED",
        },
        {
          id: "b-later",
          batchNumber: "LAT-1",
          expiryDate: new Date("2026-12-01T00:00:00Z"),
          qtyAvailable: 20,
          qcStatus: "PASSED",
        },
        {
          id: "b-soon",
          batchNumber: "SOON-1",
          expiryDate: new Date("2026-08-01T00:00:00Z"),
          qtyAvailable: 10,
          qcStatus: "PASSED",
        },
      ],
      15,
      now
    );

    expect(result.shortQty).toBe(0);
    expect(result.allocations).toEqual([
      { batchId: "b-soon", batchNumber: "SOON-1", quantity: 10 },
      { batchId: "b-later", batchNumber: "LAT-1", quantity: 5 },
    ]);
    expect(classifyExpiryAlert(new Date("2026-05-01T00:00:00Z"), now)).toBe("EXPIRED");
  });
});

describe("WELCOME20 Coupon Engine", () => {
  it("blocks redemption once 20 orders limit is reached", () => {
    const now = new Date("2026-06-01T00:00:00Z");
    const res = validateCouponRules({
      code: "WELCOME20",
      isActive: true,
      validFrom: new Date("2026-01-01T00:00:00Z"),
      validUntil: new Date("2027-01-01T00:00:00Z"),
      minCartValue: 500,
      discountType: "PERCENT",
      discountValue: 10,
      maxDiscount: 500,
      maxTotalRedemptions: 20,
      activeRedemptionCount: 20,
      perCustomerLimit: 1,
      customerRedemptionCount: 0,
      newCustomerOnly: true,
      customerCompletedOrders: 0,
      cartSubtotal: 1000,
      now,
    });
    expect(res.valid).toBe(false);
  });
});

describe("Regulatory Publish Gate", () => {
  it("blocks publishing a regulated IVD device without a valid licence number", () => {
    const gate = evaluateProductPublishGate({
      approvalStatus: "APPROVED",
      regulatoryClass: "IVD_DEVICE",
      licenceRequired: true,
      licenceNumber: null,
      licenceValidUntil: null,
    });
    expect(gate.canPublish).toBe(false);
    expect(gate.reasons.length).toBeGreaterThan(0);
  });
});
