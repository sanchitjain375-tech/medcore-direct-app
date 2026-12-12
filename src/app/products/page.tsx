"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Search, Plus, Check } from "lucide-react";

interface Variant {
  id: string;
  sku: string;
  variantName: string;
  packSizeLabel: string;
  unitsPerPack: number;
  unitOfMeasure: string;
  sellingPrice: number;
  normalizedUnitPrice: number;
  availableStock: number;
  earliestBatchNumber: string;
  earliestExpiryDate: string | null;
  remainingShelfLifeDays: number | null;
}

interface Product {
  id: string;
  name: string;
  slug: string;
  brand: { name: string };
  category: { name: string };
  gstRate: number;
  isDemo: boolean;
  variants: Variant[];
}

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [q, setQ] = useState("");
  const [sort, setSort] = useState("featured");
  const [loading, setLoading] = useState(true);
  const [addedId, setAddedId] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const initialQ = params.get("q") || "";
    setQ(initialQ);
    fetchProducts(initialQ, sort);
  }, [sort]);

  async function fetchProducts(query: string, sortBy: string) {
    setLoading(true);
    try {
      const res = await fetch(
        `/api/products?q=${encodeURIComponent(query)}&sort=${encodeURIComponent(sortBy)}`
      );
      const data = await res.json();
      setProducts(data.products || []);
    } finally {
      setLoading(false);
    }
  }

  function addToCart(product: Product, variant: Variant) {
    const raw = localStorage.getItem("medcore_cart");
    const cart = raw ? JSON.parse(raw) : [];
    const existing = cart.find((c: { variantId: string }) => c.variantId === variant.id);
    if (existing) {
      existing.quantity += 1;
    } else {
      cart.push({
        variantId: variant.id,
        name: `${product.name} (${variant.variantName})`,
        sellingPrice: variant.sellingPrice,
        gstRate: product.gstRate,
        quantity: 1,
      });
    }
    localStorage.setItem("medcore_cart", JSON.stringify(cart));
    setAddedId(variant.id);
    setTimeout(() => setAddedId(null), 1500);
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Healthcare Product Catalogue</h1>
          <p className="text-sm text-slate-600">
            Direct-distribution pricing with live batch & expiry transparency.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center rounded-xl border border-slate-200 bg-white px-3 py-2">
            <Search className="mr-2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && fetchProducts(q, sort)}
              placeholder="Search products..."
              className="w-44 text-sm outline-none"
            />
          </div>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none"
          >
            <option value="featured">Featured</option>
            <option value="price_asc">Lowest Price</option>
            <option value="stock_desc">Highest Availability</option>
          </select>
          <Link
            href="/compare"
            className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-700"
          >
            Compare (Up to 4)
          </Link>
        </div>
      </div>

      {loading ? (
        <p className="mt-10 text-center text-sm text-slate-500">Loading approved catalogue...</p>
      ) : products.length === 0 ? (
        <p className="mt-10 text-center text-sm text-slate-500">No matching approved products found.</p>
      ) : (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((p) => {
            const v = p.variants[0];
            if (!v) return null;
            return (
              <div
                key={p.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-teal-700">{p.brand.name}</span>
                    {p.isDemo && (
                      <span className="rounded bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                        DEMO
                      </span>
                    )}
                  </div>
                  <h2 className="mt-1 text-base font-bold text-slate-900">{p.name}</h2>
                  <p className="text-xs text-slate-500">
                    {v.variantName} • {v.packSizeLabel}
                  </p>

                  <div className="mt-4 flex items-baseline gap-2">
                    <span className="text-xl font-bold text-slate-900">₹{v.sellingPrice}</span>
                    <span className="text-xs text-slate-500">
                      (₹{v.normalizedUnitPrice}/{v.unitOfMeasure}) + {p.gstRate}% GST
                    </span>
                  </div>

                  <div className="mt-3 space-y-1 rounded-xl bg-slate-50 p-3 text-xs text-slate-600">
                    <p>Stock: {v.availableStock > 0 ? `${v.availableStock} packs` : "Out of stock"}</p>
                    <p>Batch: {v.earliestBatchNumber}</p>
                    <p>
                      Expiry:{" "}
                      {v.earliestExpiryDate
                        ? new Date(v.earliestExpiryDate).toLocaleDateString("en-IN")
                        : "Not provided"}{" "}
                      {v.remainingShelfLifeDays !== null && `(${v.remainingShelfLifeDays}d left)`}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={v.availableStock <= 0}
                  onClick={() => addToCart(p, v)}
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:bg-slate-300"
                >
                  {addedId === v.id ? (
                    <>
                      <Check className="h-4 w-4" /> Added to Cart
                    </>
                  ) : (
                    <>
                      <Plus className="h-4 w-4" /> Add to Cart
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
