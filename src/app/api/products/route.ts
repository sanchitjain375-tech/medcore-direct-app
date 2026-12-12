import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { computeUnitPriceNormalized } from "@/lib/services/pricing";
import { getRemainingShelfLifeDays } from "@/lib/services/inventory";

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q")?.trim() || "";
  const category = req.nextUrl.searchParams.get("category")?.trim() || "";
  const brand = req.nextUrl.searchParams.get("brand")?.trim() || "";
  const sort = req.nextUrl.searchParams.get("sort") || "featured";
  const now = new Date();

  const products = await prisma.product.findMany({
    where: {
      isPublished: true,
      approvalStatus: "APPROVED",
      ...(q
        ? {
            OR: [
              { name: { contains: q, mode: "insensitive" } },
              { description: { contains: q, mode: "insensitive" } },
              { brand: { name: { contains: q, mode: "insensitive" } } },
            ],
          }
        : {}),
      ...(category ? { category: { slug: category } } : {}),
      ...(brand ? { brand: { slug: brand } } : {}),
    },
    include: {
      category: { select: { name: true, slug: true } },
      brand: { select: { name: true, slug: true } },
      manufacturer: { select: { name: true, country: true } },
      variants: {
        where: { isActive: true },
        include: {
          batches: {
            where: {
              qcStatus: "PASSED",
              qtyAvailable: { gt: 0 },
              OR: [{ expiryDate: null }, { expiryDate: { gt: now } }],
            },
            orderBy: { expiryDate: "asc" },
          },
        },
      },
    },
    take: 60,
  });

  const formatted = products.map((p) => ({
    id: p.id,
    name: p.name,
    slug: p.slug,
    category: p.category,
    brand: p.brand,
    manufacturer: p.manufacturer,
    gstRate: Number(p.gstRate),
    regulatoryClass: p.regulatoryClass,
    isFeatured: p.isFeatured,
    isDemo: p.isDemo,
    variants: p.variants.map((v) => {
      const totalStock = v.batches.reduce((sum, b) => sum + b.qtyAvailable, 0);
      const earliestBatch = v.batches[0] ?? null;
      const sellingPrice = Number(v.promoPrice ?? v.sellingPrice);
      return {
        id: v.id,
        sku: v.sku,
        variantName: v.variantName,
        packSizeLabel: v.packSizeLabel,
        unitsPerPack: v.unitsPerPack,
        unitOfMeasure: v.unitOfMeasure,
        moq: v.moq,
        material: v.material,
        size: v.size,
        powderedSpec: v.powderedSpec,
        sterileSpec: v.sterileSpec,
        returnPolicy: v.returnPolicy,
        sellingPrice,
        normalizedUnitPrice: computeUnitPriceNormalized(sellingPrice, v.unitsPerPack),
        availableStock: totalStock,
        earliestBatchNumber: earliestBatch?.batchNumber ?? "Not provided",
        earliestExpiryDate: earliestBatch?.expiryDate ?? null,
        remainingShelfLifeDays: earliestBatch
          ? getRemainingShelfLifeDays(earliestBatch.expiryDate, now)
          : null,
      };
    }),
  }));

  if (sort === "price_asc") {
    formatted.sort(
      (a, b) => (a.variants[0]?.sellingPrice ?? 0) - (b.variants[0]?.sellingPrice ?? 0)
    );
  } else if (sort === "stock_desc") {
    formatted.sort(
      (a, b) => (b.variants[0]?.availableStock ?? 0) - (a.variants[0]?.availableStock ?? 0)
    );
  }

  return NextResponse.json({ products: formatted });
}
