import Link from "next/link";
import { prisma } from "@/lib/db/prisma";

export const dynamic = "force-dynamic";

export default async function CombosPage() {
  let combos: Array<{
    id: string;
    name: string;
    description: string | null;
    bundlePrice: unknown;
    isDemo: boolean;
    items: Array<{ quantity: number; variant: { variantName: string; product: { name: string } } }>;
  }> = [];

  try {
    combos = await prisma.comboBundle.findMany({
      where: { isActive: true },
      include: {
        items: {
          include: { variant: { include: { product: { select: { name: true } } } } },
        },
      },
    });
  } catch {
    // Database not connected yet in build/preview
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="text-2xl font-bold text-slate-900">Healthcare Essentials Combos</h1>
      <p className="mt-1 text-sm text-slate-600">
        Curated bundles of approved products for pathology labs, clinics, and veterinary centres.
      </p>

      {combos.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-slate-200 p-8 text-center text-sm text-slate-600">
          Connect PostgreSQL and run <code className="font-mono">npm run db:seed</code> to load the
          5 demo healthcare combos.
        </div>
      ) : (
        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {combos.map((c) => (
            <div key={c.id} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-slate-900">{c.name}</h2>
                {c.isDemo && (
                  <span className="rounded bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                    DEMO
                  </span>
                )}
              </div>
              <p className="mt-1 text-sm text-slate-600">{c.description}</p>
              <ul className="mt-4 space-y-1 text-xs text-slate-700">
                {c.items.map((item, idx) => (
                  <li key={idx}>
                    • {item.quantity}× {item.variant.product.name} ({item.variant.variantName})
                  </li>
                ))}
              </ul>
              <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                <span className="text-xl font-bold text-blue-700">₹{String(c.bundlePrice)}</span>
                <Link
                  href="/products"
                  className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white"
                >
                  Order Bundle
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
