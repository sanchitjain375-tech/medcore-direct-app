import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth/session";
import { prisma } from "@/lib/db/prisma";

export const dynamic = "force-dynamic";

export default async function CustomerDashboardPage() {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }

  const orders = session.customerId
    ? await prisma.order.findMany({
        where: { customerId: session.customerId },
        include: { items: true, delivery: true, invoice: true },
        orderBy: { createdAt: "desc" },
        take: 20,
      })
    : [];

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Customer Procurement Dashboard</h1>
          <p className="text-sm text-slate-600">Signed in as {session.email}</p>
        </div>
        <Link
          href="/products"
          className="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white"
        >
          + New Order
        </Link>
      </div>

      <div className="mt-8">
        <h2 className="text-lg font-bold text-slate-900">My Orders & Tracking</h2>
        {orders.length === 0 ? (
          <p className="mt-3 text-sm text-slate-500">No orders placed yet.</p>
        ) : (
          <div className="mt-4 space-y-4">
            {orders.map((o) => (
              <div key={o.id} className="rounded-2xl border border-slate-200 bg-white p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-bold text-slate-900">{o.orderNumber}</span>
                    <span className="ml-3 rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700">
                      {o.status}
                    </span>
                  </div>
                  <span className="font-bold text-slate-900">₹{String(o.totalPayable)}</span>
                </div>
                <p className="mt-2 text-xs text-slate-500">
                  Delivery: {o.deliveryTier} ({o.delivery?.estimatedWindow || "Pending"}) •{" "}
                  {o.items.length} item(s)
                </p>
                {o.invoice && (
                  <p className="mt-1 text-xs font-medium text-teal-700">
                    Invoice: {o.invoice.invoiceNumber}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
