import { DiscountType } from "@prisma/client";
import { round2 } from "./pricing";

export interface CouponValidationInput {
  code: string;
  isActive: boolean;
  validFrom: Date;
  validUntil: Date;
  minCartValue: number;
  discountType: DiscountType;
  discountValue: number;
  maxDiscount: number | null;
  maxTotalRedemptions: number | null;
  activeRedemptionCount: number; // RESERVED + REDEEMED
  perCustomerLimit: number;
  customerRedemptionCount: number;
  newCustomerOnly: boolean;
  customerCompletedOrders: number;
  cartSubtotal: number;
  now?: Date;
}

export interface CouponValidationResult {
  valid: boolean;
  discountAmount: number;
  reason?: string;
}

export function validateCouponRules(input: CouponValidationInput): CouponValidationResult {
  const now = input.now ?? new Date();

  if (!input.isActive) {
    return { valid: false, discountAmount: 0, reason: "This coupon is currently inactive." };
  }
  if (now < input.validFrom || now > input.validUntil) {
    return { valid: false, discountAmount: 0, reason: "This coupon has expired or is not yet active." };
  }
  if (input.newCustomerOnly && input.customerCompletedOrders > 0) {
    return { valid: false, discountAmount: 0, reason: "This offer is valid only on your first order." };
  }
  if (input.customerRedemptionCount >= input.perCustomerLimit) {
    return { valid: false, discountAmount: 0, reason: "You have already used this coupon." };
  }
  if (
    input.maxTotalRedemptions !== null &&
    input.activeRedemptionCount >= input.maxTotalRedemptions
  ) {
    return {
      valid: false,
      discountAmount: 0,
      reason: `Campaign limit reached (${input.maxTotalRedemptions} orders).`,
    };
  }
  if (input.cartSubtotal < input.minCartValue) {
    return {
      valid: false,
      discountAmount: 0,
      reason: `Minimum cart value of ₹${input.minCartValue} required.`,
    };
  }

  let discount =
    input.discountType === "PERCENT"
      ? round2((input.cartSubtotal * input.discountValue) / 100)
      : round2(input.discountValue);

  if (input.maxDiscount !== null) {
    discount = Math.min(discount, input.maxDiscount);
  }
  discount = Math.min(discount, input.cartSubtotal);

  return { valid: true, discountAmount: discount };
}
