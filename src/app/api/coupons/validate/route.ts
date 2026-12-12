import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { getSession } from "@/lib/auth/session";
import { validateCouponRules } from "@/lib/services/coupon";

export async function POST(req: NextRequest) {
  const session = await getSession();
  const { code, cartSubtotal } = (await req.json()) as {
    code: string;
    cartSubtotal: number;
  };

  if (!code) {
    return NextResponse.json({ valid: false, reason: "Enter a coupon code." }, { status: 400 });
  }

  const coupon = await prisma.coupon.findUnique({
    where: { code: code.trim().toUpperCase() },
  });
  if (!coupon) {
    return NextResponse.json({ valid: false, reason: "Invalid coupon code." }, { status: 404 });
  }

  const activeRedemptionCount = await prisma.couponRedemption.count({
    where: { couponId: coupon.id, status: { in: ["RESERVED", "REDEEMED"] } },
  });

  let customerRedemptionCount = 0;
  let customerCompletedOrders = 0;
  if (session?.customerId) {
    customerRedemptionCount = await prisma.couponRedemption.count({
      where: {
        couponId: coupon.id,
        customerId: session.customerId,
        status: { in: ["RESERVED", "REDEEMED"] },
      },
    });
    customerCompletedOrders = await prisma.order.count({
      where: {
        customerId: session.customerId,
        paymentStatus: "PAID",
      },
    });
  }

  const result = validateCouponRules({
    code: coupon.code,
    isActive: coupon.isActive,
    validFrom: coupon.validFrom,
    validUntil: coupon.validUntil,
    minCartValue: Number(coupon.minCartValue),
    discountType: coupon.discountType,
    discountValue: Number(coupon.discountValue),
    maxDiscount: coupon.maxDiscount ? Number(coupon.maxDiscount) : null,
    maxTotalRedemptions: coupon.maxTotalRedemptions,
    activeRedemptionCount,
    perCustomerLimit: coupon.perCustomerLimit,
    customerRedemptionCount,
    newCustomerOnly: coupon.newCustomerOnly,
    customerCompletedOrders,
    cartSubtotal: Number(cartSubtotal || 0),
  });

  return NextResponse.json(result);
}
