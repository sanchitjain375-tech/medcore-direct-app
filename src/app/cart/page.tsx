"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { calculateOrderTotals } from "@/lib/services/pricing";

interface CartItem {
  variantId: string;
  name: string;
  sellingPrice: number;
  gstRate: number;
  quantity: number;
}

interface DeliveryTierOption {
  tier: "STANDARD" | "EXPRESS" | "URGENT";
  label: string;
  eta: string;
  fee: number;
  available: boolean;
}

export default function CartPage() {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [pincode, setPincode] = useState("110026");
  const [tiers, setTiers] = useState<DeliveryTierOption[]>([]);
  const [selectedTier, setSelectedTier] = useState<"STANDARD" | "EXPRESS" | "URGENT">("STANDARD");
  const [couponCode, setCouponCode] = useState("");
  const [discount, setDiscount] = useState(0);
  const [couponMsg, setCouponMsg] = useState("");
  const [orderResult, setOrderResult] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const raw = localStorage.getItem("medcore_cart");
    if (raw) setCart(JSON.parse(raw));
    checkPincode("110026");
  }, []);

  async function checkPincode(code: string) {
    setPincode(code);
    if (code.length !== 6) return;
    const res = await fetch(`/api/pincodes/check?pincode=${code}`);
    const data = await res.json();
    if (data.serviceable) {
      setTiers(data.tiers);
    } else {
      setTiers([]);
    }
  }

  const activeTier = tiers.find((t) => t.tier === selectedTier);
  const deliveryCharge = activeTier ? activeTier.fee : 0;

  const totals = calculateOrderTotals({
    lines: cart.map((c) => ({
      quantity: c.quantity,
      unitPrice: c.sellingPrice,
      gstRate: c.gstRate,
    })),
    discountAmount: discount,
    deliveryCharge,
  });

  async function applyCoupon() {
    const res = await fetch("/api/coupons/validate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: couponCode, cartSubtotal: totals.subtotal }),
    });
    const data = await res.json();
    if (data.valid) {
      setDiscount(data.discountAmount);
      setCouponMsg(`Applied! Saved ₹${data.discountAmount}`);
    } else {
      setDiscount(0);
      setCouponMsg(data.reason || "Coupon not applicable");
    }
  }

  async function placeOrder() {
    setErrorMsg(null);
    const res = await fetch("/api/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        items: cart.map((c) => ({ variantId: c.variantId, quantity: c.quantity })),
        pincode,
        deliveryTier: selectedTier,
        couponCode: discount > 0 ? couponCode : undefined,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setErrorMsg(data.error || "Checkout failed. Please ensure you are logged in.");
      return;
    }
    localStorage.removeItem("medcore_cart");
    setCart([]);
    setOrderResult(
      `Order ${data.order.orderNumber} confirmed (${data.payment.message}). Total Paid: ₹${data.order.totalPayable}`
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="text-2xl font-bold text-slate-900">Cart & Checkout</h1>

      {orderResult && (
        <div className="mt-6 rounded-2xl border border-teal-200 bg-teal-50 p-6 text-teal-900">
          <p className="font-bold">{orderResult}</p>
          <Link href="/dashboard" className="mt-3 inline-block text-sm font-semibold underline">
            Track Order & Download Invoice →
          </Link>
        </div>
      )}

      {errorMsg && (
        <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          {errorMsg}
        </div>
      )}

      {cart.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-slate-200 p-8 text-center">
          <p className="text-slate-600">Your cart is empty.</p>
          <Link
            href="/products"
            className="mt-4 inline-block rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white"
          >
            Browse Products
          </Link>
        </div>
      ) : (
        <div className="mt-6 grid gap-8 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            {cart.map((item) => (
              <div
                key={item.variantId}
                className="flex items-center justify-between rounded-2xl border border-slate-200 p-4"
              >
                <div>
                  <p className="font-semibold text-slate-900">{item.name}</p>
                  <p className="text-xs text-slate-500">
                    ₹{item.sellingPrice} × {item.quantity} (+{item.gstRate}% GST)
                  </p>
                </div>
                <p className="font-bold text-slate-900">₹{item.sellingPrice * item.quantity}</p>
              </div>
            ))}

            <div className="rounded-2xl border border-slate-200 p-5">
              <h2 className="font-bold text-slate-900">Delivery PIN Code & Speed</h2>
              <input
                type="text"
                maxLength={6}
                value={pincode}
                onChange={(e) => checkPincode(e.target.value.replace(/\D/g, ""))}
                className="mt-2 w-40 rounded-xl border border-slate-300 px-3 py-2 text-sm"
                placeholder="6-digit PIN"
              />
              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                {tiers.map((t) => (
                  <button
                    key={t.tier}
                    type="button"
                    disabled={!t.available}
                    onClick={() => setSelectedTier(t.tier)}
                    className={`rounded-xl border p-3 text-left text-xs ${
                      selectedTier === t.tier
                        ? "border-blue-600 bg-blue-50"
                        : "border-slate-200 bg-white"
                    } disabled:opacity-40`}
                  >
                    <p className="font-bold text-slate-900">{t.label}</p>
                    <p className="text-slate-600">{t.eta}</p>
                    <p className="mt-1 font-semibold text-blue-700">₹{t.fee}</p>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="h-fit rounded-2xl border border-slate-200 bg-slate-50 p-5">
            <h2 className="font-bold text-slate-900">Order Summary</h2>
            <div className="mt-3 flex gap-2">
              <input
                type="text"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                placeholder="Coupon (e.g. WELCOME20)"
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
              />
              <button
                type="button"
                onClick={applyCoupon}
                className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white"
              >
                Apply
              </button>
            </div>
            {couponMsg && <p className="mt-1.5 text-xs text-teal-700">{couponMsg}</p>}

            <div className="mt-4 space-y-2 border-t border-slate-200 pt-4 text-sm">
              <div className="flex justify-between">
                <span>Product Subtotal</span>
                <span>₹{totals.subtotal}</span>
              </div>
              {totals.discountAmount > 0 && (
                <div className="flex justify-between text-teal-700">
                  <span>Coupon Discount</span>
                  <span>-₹{totals.discountAmount}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Applicable GST</span>
                <span>₹{totals.gstAmount}</span>
              </div>
              <div className="flex justify-between">
                <span>Delivery Charge (Separate)</span>
                <span>₹{totals.deliveryCharge}</span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2 text-base font-bold text-slate-900">
                <span>Total Payable</span>
                <span>₹{totals.totalPayable}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={placeOrder}
              className="mt-5 w-full rounded-xl bg-blue-600 py-3 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Place Order (Test Payment)
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
