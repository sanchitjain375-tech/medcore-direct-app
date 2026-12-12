import Link from "next/link";
import {
  Search,
  FlaskConical,
  ShieldCheck,
  TestTube2,
  Droplets,
  Microscope,
  Stethoscope,
  Truck,
  Tag,
  RotateCcw,
  PhoneCall,
} from "lucide-react";
import { BRAND_CONFIG } from "@/lib/config/brand";

const CATEGORIES = [
  { name: "Laboratory Consumables", slug: "laboratory-consumables", icon: FlaskConical },
  { name: "Surgical Supplies", slug: "surgical-disposables", icon: ShieldCheck },
  { name: "Diagnostic Kits", slug: "diagnostic-test-kits", icon: TestTube2 },
  { name: "Reagents", slug: "reagents-chemicals", icon: Droplets },
  { name: "Laboratory Equipment", slug: "laboratory-equipment", icon: Microscope },
  { name: "Veterinary Supplies", slug: "veterinary-supplies", icon: Stethoscope },
];

export default function HomePage() {
  return (
    <div className="space-y-14 pb-12">
      {/* SECTION 1: HERO */}
      <section className="bg-gradient-to-b from-blue-50/80 to-white px-4 pt-10 pb-12">
        <div className="mx-auto max-w-4xl text-center">
          <span className="inline-flex items-center rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-700 ring-1 ring-teal-200">
            Direct Distribution • West Delhi Launch
          </span>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-5xl">
            {BRAND_CONFIG.heroHeadline}
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base text-slate-600 sm:text-lg">
            {BRAND_CONFIG.heroSubheadline}
          </p>

          <form
            action="/products"
            method="GET"
            className="mx-auto mt-8 flex max-w-2xl items-center rounded-2xl border border-slate-200 bg-white p-2 shadow-sm focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100"
          >
            <Search className="ml-3 h-5 w-5 text-slate-400" />
            <input
              type="text"
              name="q"
              placeholder="Search gloves, syringes, blood collection tubes, test kits and more..."
              className="w-full bg-transparent px-3 py-2.5 text-sm text-slate-900 outline-none placeholder:text-slate-400"
            />
            <button
              type="submit"
              className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Search
            </button>
          </form>
        </div>
      </section>

      {/* SECTION 2: SHOP BY CATEGORY */}
      <section className="mx-auto max-w-7xl px-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900">Shop by Category</h2>
          <Link href="/products" className="text-sm font-semibold text-blue-600 hover:underline">
            View all
          </Link>
        </div>
        <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            return (
              <Link
                key={cat.slug}
                href={`/products?category=${cat.slug}`}
                className="flex flex-col items-center rounded-2xl border border-slate-200 bg-white p-5 text-center shadow-xs transition hover:border-blue-300 hover:shadow-md"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  <Icon className="h-6 w-6" />
                </span>
                <span className="mt-3 text-sm font-semibold text-slate-800">{cat.name}</span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* SECTION 3 & 4: FREQUENTLY ORDERED & BEST VALUE */}
      <section className="mx-auto max-w-7xl px-4">
        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
            <h2 className="text-lg font-bold text-slate-900">Frequently Ordered</h2>
            <p className="mt-1 text-sm text-slate-600">
              Everyday pathology and clinic consumables with live batch & expiry visibility.
            </p>
            <Link
              href="/products?sort=featured"
              className="mt-4 inline-block rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Browse Popular SKUs
            </Link>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
            <h2 className="text-lg font-bold text-slate-900">Best Value & Brand Comparison</h2>
            <p className="mt-1 text-sm text-slate-600">
              Compare up to 4 variants side-by-side on normalized unit price, pack size, and shelf life.
            </p>
            <Link
              href="/compare"
              className="mt-4 inline-block rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
            >
              Compare Variants
            </Link>
          </div>
        </div>
      </section>

      {/* SECTION 5 & 6: LAB ESSENTIAL COMBOS & REORDER */}
      <section className="mx-auto max-w-7xl px-4">
        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-blue-100 bg-blue-50/50 p-6">
            <h2 className="text-lg font-bold text-slate-900">Lab Essential Combos</h2>
            <p className="mt-1 text-sm text-slate-600">
              Curated pathology, clinic, and veterinary bundles with transparent savings.
            </p>
            <Link
              href="/combos"
              className="mt-4 inline-block rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Explore Combos
            </Link>
          </div>
          <div className="rounded-2xl border border-teal-100 bg-teal-50/50 p-6">
            <div className="flex items-center gap-2">
              <RotateCcw className="h-5 w-5 text-teal-700" />
              <h2 className="text-lg font-bold text-slate-900">Reorder in One Click</h2>
            </div>
            <p className="mt-1 text-sm text-slate-600">
              Re-order past supplies in seconds with automatic stock, price, and expiry revalidation.
            </p>
            <Link
              href="/dashboard"
              className="mt-4 inline-block rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-800"
            >
              Go to My Orders
            </Link>
          </div>
        </div>
      </section>

      {/* SECTION 7: FIRST ORDER OFFER */}
      <section className="mx-auto max-w-7xl px-4">
        <div className="flex flex-col items-start justify-between gap-4 rounded-2xl bg-slate-900 p-6 text-white sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <Tag className="mt-1 h-6 w-6 text-teal-400" />
            <div>
              <h2 className="text-lg font-bold">First Order Offer: Use Code WELCOME20</h2>
              <p className="text-sm text-slate-300">
                Limited to the first 20 successful healthcare facility orders. Apply at checkout.
              </p>
            </div>
          </div>
          <Link
            href="/products"
            className="rounded-xl bg-teal-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-teal-400"
          >
            Order Now
          </Link>
        </div>
      </section>

      {/* SECTION 8 & 9: DELIVERY INFO & CUSTOMER SUPPORT */}
      <section className="mx-auto max-w-7xl px-4">
        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 p-6">
            <div className="flex items-center gap-2 text-blue-600">
              <Truck className="h-5 w-5" />
              <h2 className="text-lg font-bold text-slate-900">Delivery Options (PIN-Code Based)</h2>
            </div>
            <ul className="mt-3 space-y-1.5 text-sm text-slate-600">
              <li>• Standard Delivery: Target within 24 hours</li>
              <li>• Express Delivery: Target 5–8 hours (where serviceable)</li>
              <li>• Urgent Delivery: Target 2–5 hours (subject to readiness)</li>
            </ul>
          </div>
          <div className="rounded-2xl border border-slate-200 p-6">
            <div className="flex items-center gap-2 text-teal-600">
              <PhoneCall className="h-5 w-5" />
              <h2 className="text-lg font-bold text-slate-900">Customer Support</h2>
            </div>
            <p className="mt-2 text-sm text-slate-600">
              Need help with bulk orders, GST invoices, or batch details? Raise a support ticket from
              your dashboard.
            </p>
            <p className="mt-2 text-xs text-slate-500">
              Support Email: {BRAND_CONFIG.supportEmail}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
