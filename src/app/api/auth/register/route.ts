import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { EstablishmentType } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { hashPassword } from "@/lib/auth/password";
import { createSessionToken, setSessionCookie } from "@/lib/auth/session";

const registerSchema = z.object({
  businessName: z.string().min(2),
  establishmentType: z.nativeEnum(EstablishmentType),
  ownerName: z.string().min(2),
  purchaseManagerName: z.string().optional(),
  mobile: z.string().regex(/^\d{10}$/, "Enter a valid 10-digit mobile number"),
  email: z.string().email(),
  password: z.string().min(8),
  gstin: z.string().optional(),
  licenceNumber: z.string().optional(),
  addressLine1: z.string().min(5),
  city: z.string().min(2).default("New Delhi"),
  state: z.string().min(2).default("Delhi"),
  pincode: z.string().regex(/^\d{6}$/, "Enter a valid 6-digit PIN code"),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const existing = await prisma.user.findFirst({
      where: { OR: [{ email: data.email }, { mobile: data.mobile }] },
    });
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email or mobile number already exists." },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(data.password);
    const result = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          email: data.email,
          mobile: data.mobile,
          passwordHash,
          fullName: data.ownerName,
          role: "CUSTOMER",
        },
      });
      const profile = await tx.customerProfile.create({
        data: {
          userId: user.id,
          businessName: data.businessName,
          establishmentType: data.establishmentType,
          ownerName: data.ownerName,
          purchaseManagerName: data.purchaseManagerName,
          gstin: data.gstin,
          licenceNumber: data.licenceNumber,
          verificationStatus: "PENDING",
        },
      });
      await tx.customerAddress.create({
        data: {
          customerId: profile.id,
          label: "Primary Facility",
          addressLine1: data.addressLine1,
          city: data.city,
          state: data.state,
          pincode: data.pincode,
          isDefault: true,
        },
      });
      return { user, profile };
    });

    const token = await createSessionToken({
      userId: result.user.id,
      email: result.user.email,
      role: result.user.role,
      customerId: result.profile.id,
    });
    await setSessionCookie(token);

    return NextResponse.json({
      user: {
        id: result.user.id,
        email: result.user.email,
        role: result.user.role,
        businessName: result.profile.businessName,
      },
    });
  } catch (err) {
    return NextResponse.json(
      { error: "Registration failed", details: String(err) },
      { status: 500 }
    );
  }
}
