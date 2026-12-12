"use client";

import { useEffect, useState } from "react";

interface CompareItem {
  id: string;
  name: string;
  brand: string;
  manufacturer: string;
  gstRate: number;
  sku: string;
  packSizeLabel: string;
  sellingPrice: number;
  normalizedUnitPrice: number;
  unitOfMeasure: string;
  material: string | null;
  size: string | null;
  powderedSpec: string | null;
  sterileSpec: string | null;
  availableStock: number;
  earliestBatchNumber: string;
  earliestExpiryDate: string | null;
}

export default function ComparePage() {
  const [items, setItems] = useState<CompareItem[]>([]);

  useEffect(() => {
    fetch("/api/products")
      .then((r) => r.json())
      .then((data) => {
        const flat: CompareItem[] = [];
        for (const p of data.products || []) {
          for (const v of p.variants || []) {
            if (flat.length < 4) {
              flat.push({
                id: v.id,
                name: p.name,
                brand: p.brand.name,
                manufacturer: p.manufacturer.name,
                gstRate: p.gstRate,
                sku: v.sku,
                packSizeLabel: v.packSizeLabel,
                sellingPrice: v.sellingPrice,
                normalizedUnitPrice: v.normalizedUnitPrice,
                unitOfMeasure: v.unitOfMeasure,
                material: v.material,
                size: v.size,
                powderedSpec: v.powderedSpec,
                sterileSpec: v.sterileSpec,
                availableStock: v.availableStock,
                earliestBatchNumber: v.earliestBatchNumber,
                earliestExpiryDate: v.earliestExpiryDate,
              });
            }
          }
        }
        setItems(flat);
      });
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="text-2xl font-bold text-slate-900">Side-by-Side Variant Comparison</h1>
      <p className="mt-1 text-sm text-slate-600">
        Compare up to 4 product variants across brands, normalized unit pricing, specifications,
        batch, and expiry.
      </p>

      <div className="mt-6 overflow-x-auto rounded-2xl border border-slate-200">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="bg-slate-50 text-slate-700">
            <tr>
              <th className="p-4 font-semibold">Attribute</th>
              {items.map((item) => (
                <th key={item.id} className="p-4 font-bold text-slate-900">
                  {item.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            <tr>
              <td className="p-4 font-medium text-slate-600">Brand / Manufacturer</td>
              {items.map((i) => (
                <td key={i.id} className="p-4">
                  {i.brand} ({i.manufacturer})
                </td>
              ))}
            </tr>
            <tr>
              <td className="p-4 font-medium text-slate-600">Pack Price & GST</td>
              {items.map((i) => (
                <td key={i.id} className="p-4 font-bold text-blue-700">
                  ₹{i.sellingPrice} + {i.gstRate}% GST
                </td>
              ))}
            </tr>
            <tr>
              <td className="p-4 font-medium text-slate-600">Normalized Unit Price</td>
              {items.map((i) => (
                <td key={i.id} className="p-4">
                  ₹{i.normalizedUnitPrice} / {i.unitOfMeasure}
                </td>
              ))}
            </tr>
            <tr>
              <td className="p-4 font-medium text-slate-600">Material / Size</td>
              {items.map((i) => (
                <td key={i.id} className="p-4">
                  {i.material || "Not provided"} / {i.size || "Not provided"}
                </td>
              ))}
            </tr>
            <tr>
              <td className="p-4 font-medium text-slate-600">Powder / Sterile Spec</td>
              {items.map((i) => (
                <td key={i.id} className="p-4">
                  {i.powderedSpec || "Not provided"} • {i.sterileSpec || "Not provided"}
                </td>
              ))}
            </tr>
            <tr>
              <td className="p-4 font-medium text-slate-600">Available Stock</td>
              {items.map((i) => (
                <td key={i.id} className="p-4">
                  {i.availableStock} packs
                </td>
              ))}
            </tr>
            <tr>
              <td className="p-4 font-medium text-slate-600">Batch / Expiry</td>
              {items.map((i) => (
                <td key={i.id} className="p-4">
                  {i.earliestBatchNumber} •{" "}
                  {i.earliestExpiryDate
                    ? new Date(i.earliestExpiryDate).toLocaleDateString("en-IN")
                    : "Not provided"}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
