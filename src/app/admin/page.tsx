import { redirect } from "next/navigation";
import { getSession, isAdminRole } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const session = await getSession();
  if (!session || !isAdminRole(session.role)) {
    redirect("/login");
  }

  const [orderCount, productCount, supplierCount, batchCount, welcomeCoupon] = await Promise.all([
    prisma.order.count(),
    prisma.product.count(),
    prisma.supplier.count(),
    prisma.inventoryBatch.count({ where: { qtyAvailable: { gt: 0 } } }),
    prisma.coupon.findUnique({
      where: { code: "WELCOME20" },
      include: { _count: { select: { redemptions: true } } },
    }),
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="text-2xl font-bold text-slate-900">Admin Operations & Compliance Console</h1>
      <p className="text-sm text-slate-600">
        Role: {session.role} • Direct Distribution Control Plane
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Total Orders</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">{orderCount}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Catalogue Products</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">{productCount}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Internal Suppliers</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">{supplierCount}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Active FEFO Batches</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">{batchCount}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">WELCOME20 Used</p>
          <p className="mt-1 text-2xl font-bold text-teal-700">
            {welcomeCoupon?._count.redemptions ?? 0} / {welcomeCoupon?.maxTotalRedemptions ?? 20}
          </p>
        </div>
      </div>
    </div>
  );
}
