import { NextRequest, NextResponse } from "next/server";
import { DeliveryTier } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { getSession } from "@/lib/auth/session";
import { calculateOrderTotals } from "@/lib/services/pricing";
import { planFefoAllocation } from "@/lib/services/inventory";
import { validateCouponRules } from "@/lib/services/coupon";
import { getPaymentAdapter } from "@/lib/adapters/payment";
import { getDeliveryAdapter } from "@/lib/adapters/delivery";

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session?.customerId) {
    return NextResponse.json({ error: "Please log in as a customer to checkout." }, { status: 401 });
  }

  const body = (await req.json()) as {
    items: Array<{ variantId: string; quantity: number }>;
    pincode: string;
    deliveryTier: DeliveryTier;
    couponCode?: string;
  };

  if (!body.items?.length) {
    return NextResponse.json({ error: "Cart is empty." }, { status: 400 });
  }

  const serviceable = await prisma.serviceablePincode.findFirst({
    where: { pincode: body.pincode, isActive: true },
    include: { warehouse: true },
  });
  if (!serviceable) {
    return NextResponse.json(
      { error: `PIN code ${body.pincode} is not currently serviceable.` },
      { status: 400 }
    );
  }

  const deliveryCharge =
    body.deliveryTier === "URGENT"
      ? Number(serviceable.urgentDeliveryFee)
      : body.deliveryTier === "EXPRESS"
      ? Number(serviceable.expressDeliveryFee)
      : Number(serviceable.standardDeliveryFee);

  const etaWindow =
    body.deliveryTier === "URGENT"
      ? serviceable.urgentEtaText
      : body.deliveryTier === "EXPRESS"
      ? serviceable.expressEtaText
      : serviceable.standardEtaText;

  try {
    const orderResult = await prisma.$transaction(async (tx) => {
      const now = new Date();
      const lines: Array<{
        variantId: string;
        itemName: string;
        quantity: number;
        unitPrice: number;
        gstRate: number;
        allocations: Array<{ batchId: string; quantity: number }>;
      }> = [];

      for (const item of body.items) {
        const variant = await tx.productVariant.findUnique({
          where: { id: item.variantId },
          include: {
            product: true,
            batches: {
              where: { warehouseId: serviceable.warehouseId, qcStatus: "PASSED" },
              orderBy: { expiryDate: "asc" },
            },
          },
        });
        if (!variant || !variant.product.isPublished || variant.product.approvalStatus !== "APPROVED") {
          throw new Error(`Product variant ${item.variantId} is not available for sale.`);
        }

        const fefo = planFefoAllocation(variant.batches, item.quantity, now);
        if (fefo.shortQty > 0) {
          throw new Error(`Insufficient non-expired stock for ${variant.product.name}.`);
        }

        lines.push({
          variantId: variant.id,
          itemName: `${variant.product.name} - ${variant.variantName}`,
          quantity: item.quantity,
          unitPrice: Number(variant.promoPrice ?? variant.sellingPrice),
          gstRate: Number(variant.product.gstRate),
          allocations: fefo.allocations.map((a) => ({ batchId: a.batchId, quantity: a.quantity })),
        });
      }

      const rawSubtotal = lines.reduce((s, l) => s + l.unitPrice * l.quantity, 0);
      let discountAmount = 0;
      let couponId: string | null = null;

      if (body.couponCode) {
        const coupon = await tx.coupon.findUnique({
          where: { code: body.couponCode.trim().toUpperCase() },
        });
        if (!coupon) throw new Error("Invalid coupon code.");
        const activeRedemptions = await tx.couponRedemption.count({
          where: { couponId: coupon.id, status: { in: ["RESERVED", "REDEEMED"] } },
        });
        const customerRedemptions = await tx.couponRedemption.count({
          where: {
            couponId: coupon.id,
            customerId: session.customerId!,
            status: { in: ["RESERVED", "REDEEMED"] },
          },
        });
        const completedOrders = await tx.order.count({
          where: { customerId: session.customerId!, paymentStatus: "PAID" },
        });
        const check = validateCouponRules({
          code: coupon.code,
          isActive: coupon.isActive,
          validFrom: coupon.validFrom,
          validUntil: coupon.validUntil,
          minCartValue: Number(coupon.minCartValue),
          discountType: coupon.discountType,
          discountValue: Number(coupon.discountValue),
          maxDiscount: coupon.maxDiscount ? Number(coupon.maxDiscount) : null,
          maxTotalRedemptions: coupon.maxTotalRedemptions,
          activeRedemptionCount: activeRedemptions,
          perCustomerLimit: coupon.perCustomerLimit,
          customerRedemptionCount: customerRedemptions,
          newCustomerOnly: coupon.newCustomerOnly,
          customerCompletedOrders: completedOrders,
          cartSubtotal: rawSubtotal,
          now,
        });
        if (!check.valid) throw new Error(check.reason || "Coupon not applicable.");
        discountAmount = check.discountAmount;
        couponId = coupon.id;
      }

      const totals = calculateOrderTotals({
        lines,
        discountAmount,
        deliveryCharge,
      });

      const address = await tx.customerAddress.findFirst({
        where: { customerId: session.customerId! },
      });
      if (!address) throw new Error("No delivery address found on customer profile.");

      const orderNumber = `ORD-${Date.now()}`;
      const payment = await getPaymentAdapter().createOrder({
        orderNumber,
        amountInPaise: Math.round(totals.totalPayable * 100),
        currency: "INR",
        customerEmail: session.email,
        customerMobile: "",
      });

      const isPaid = payment.status === "PAID";

      const order = await tx.order.create({
        data: {
          orderNumber,
          customerId: session.customerId!,
          addressId: address.id,
          warehouseId: serviceable.warehouseId,
          status: isPaid ? "CONFIRMED" : "PENDING_PAYMENT",
          paymentStatus: isPaid ? "PAID" : "PENDING",
          paymentProvider: payment.provider,
          paymentRef: payment.providerOrderId,
          deliveryTier: body.deliveryTier,
          subtotal: totals.subtotal,
          discountAmount: totals.discountAmount,
          taxableValue: totals.taxableValue,
          gstAmount: totals.gstAmount,
          deliveryCharge: totals.deliveryCharge,
          totalPayable: totals.totalPayable,
          couponId,
        },
      });

      for (const l of lines) {
        const lineGst = ((l.unitPrice * l.quantity) * l.gstRate) / 100;
        const orderItem = await tx.orderItem.create({
          data: {
            orderId: order.id,
            variantId: l.variantId,
            itemName: l.itemName,
            quantity: l.quantity,
            unitPrice: l.unitPrice,
            gstRate: l.gstRate,
            gstAmount: lineGst,
            lineTotal: l.unitPrice * l.quantity + lineGst,
          },
        });

        for (const alloc of l.allocations) {
          await tx.orderBatchAllocation.create({
            data: {
              orderItemId: orderItem.id,
              batchId: alloc.batchId,
              quantityAllocated: alloc.quantity,
            },
          });
          await tx.inventoryBatch.update({
            where: { id: alloc.batchId },
            data: {
              qtyAvailable: { decrement: alloc.quantity },
              qtyReserved: { increment: alloc.quantity },
            },
          });
          await tx.stockMovement.create({
            data: {
              batchId: alloc.batchId,
              type: "RESERVE",
              quantity: alloc.quantity,
              referenceType: "ORDER",
              referenceId: order.id,
              actorId: session.userId,
            },
          });
        }
      }

      if (couponId) {
        await tx.couponRedemption.create({
          data: {
            couponId,
            customerId: session.customerId!,
            orderId: order.id,
            status: isPaid ? "REDEEMED" : "RESERVED",
            discountApplied: totals.discountAmount,
          },
        });
      }

      const deliveryBooking = await getDeliveryAdapter().bookDelivery({
        orderNumber,
        pickupPincode: serviceable.warehouse.pincode,
        dropPincode: body.pincode,
        tier: body.deliveryTier,
      });

      await tx.deliveryAssignment.create({
        data: {
          orderId: order.id,
          provider: deliveryBooking.provider,
          trackingId: deliveryBooking.trackingId,
          estimatedWindow: etaWindow,
          notes: deliveryBooking.message,
        },
      });

      if (isPaid) {
        await tx.invoice.create({
          data: {
            invoiceNumber: `INV-${Date.now()}`,
            orderId: order.id,
            companyLegalName:
              process.env.COMPANY_LEGAL_NAME || "MedCore Direct Healthcare Supplies",
            companyGstin: process.env.COMPANY_GSTIN || null,
            customerName: session.email,
            subtotal: totals.subtotal,
            discount: totals.discountAmount,
            taxableValue: totals.taxableValue,
            gstBreakupJson: { totalGst: totals.gstAmount },
            deliveryCharge: totals.deliveryCharge,
            totalAmount: totals.totalPayable,
          },
        });
      }

      return { order, payment };
    });

    return NextResponse.json(orderResult);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Checkout failed" },
      { status: 400 }
    );
  }
}
