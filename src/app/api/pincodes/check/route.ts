import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";

export async function GET(req: NextRequest) {
  const pincode = req.nextUrl.searchParams.get("pincode")?.trim();
  if (!pincode || !/^\d{6}$/.test(pincode)) {
    return NextResponse.json(
      { serviceable: false, message: "Please enter a valid 6-digit PIN code." },
      { status: 400 }
    );
  }

  const record = await prisma.serviceablePincode.findFirst({
    where: { pincode, isActive: true },
    include: { warehouse: { select: { name: true, city: true } } },
  });

  if (!record) {
    return NextResponse.json({
      serviceable: false,
      pincode,
      message: "Currently not serviceable. We are expanding rapidly across Delhi NCR & India.",
    });
  }

  return NextResponse.json({
    serviceable: true,
    pincode: record.pincode,
    areaName: record.areaName,
    city: record.city,
    warehouseName: record.warehouse.name,
    tiers: [
      {
        tier: "STANDARD",
        label: "Standard Delivery",
        eta: record.standardEtaText,
        fee: Number(record.standardDeliveryFee),
        available: true,
      },
      {
        tier: "EXPRESS",
        label: "Express Delivery",
        eta: record.expressEtaText,
        fee: Number(record.expressDeliveryFee),
        available: record.expressAvailable,
      },
      {
        tier: "URGENT",
        label: "Urgent Delivery",
        eta: record.urgentEtaText,
        fee: Number(record.urgentDeliveryFee),
        available: record.urgentAvailable,
      },
    ],
  });
}
