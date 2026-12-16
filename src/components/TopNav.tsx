
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { MapPin, Search, ShoppingCart, User, Menu, X, LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { BRAND_CONFIG } from "@/lib/config/brand";

type AuthUser = {
  userId: string;
  email: string;
  fullName?: string;
  role: string;
  businessName?: string | null;
};

export function TopNav() {
  const router = useRouter();
  const [pincode, setPincode] = useState("110026");
  const [pinStatus, setPinStatus] = useState("Punjabi Bagh, West Delhi");
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  async function loadUser() {
    try {
      const res = await fetch("/api/auth/me", {
        cache: "no-store",
        credentials: "same-origin",
      });
      const data = await res.json();
      setUser(res.ok ? data.user : null);
    } catch {
      setUser(null);
    } finally {
      setAuthLoading(false);
    }
  }

  useEffect(() => {
    void loadUser();

    const handleAuthChange = () => {
      void loadUser();
    };

    window.addEventListener("medcore-auth-changed", handleAuthChange);
    return () => {
      window.removeEventListener("medcore-auth-changed", handleAuthChange);
    };
  }, []);

  async function handleLogout() {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      setUser(null);
      setMobileMenuOpen(false);
      router.push("/");
      router.refresh();
    }
  }

  async function checkPincode(code: string) {
    setPincode(code);
    if (code.length === 6) {
      try {
        const res = await fetch(`/api/pincodes/check?pincode=${code}`);
        const data = await res.json();
        if (data.serviceable) {
          setPinStatus(`${data.areaName}, ${data.city}`);
        } else {
          setPinStatus("Not serviceable yet");
        }
      } catch {
        setPinStatus("Check failed");
      }
    }
  }

  const displayName =
    user?.fullName?.trim() ||
    user?.businessName?.trim() ||
    user?.email?.split("@")[0] ||
    "My Account";

  const accountLink = user?.role === "CUSTOMER" ? "/dashboard" : "/admin";

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3">
        <div className="flex items-center gap-3">
          <Link href="/" className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 font-bold text-white">
              M
            </span>
            <span className="text-lg font-bold tracking-tight text-slate-900">
              {BRAND_CONFIG.name}
            </span>
          </Link>

          <div className="hidden items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs md:flex">
            <MapPin className="h-4 w-4 text-teal-600" />
            <input
              type="text"
              maxLength={6}
              value={pincode}
              onChange={(e) => checkPincode(e.target.value.replace(/\D/g, ""))}
              aria-label="Delivery PIN code"
              className="w-16 bg-transparent font-semibold text-slate-900 outline-none"
            />
            <span className="text-slate-500">{pinStatus}</span>
          </div>
        </div>

        <form
          action="/products"
          method="GET"
          className="hidden flex-1 max-w-md items-center rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 lg:flex"
        >
          <Search className="mr-2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            name="q"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search gloves, syringes, tubes, test kits..."
            className="w-full bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400"
          />
        </form>

        <nav className="hidden items-center gap-5 text-sm font-medium text-slate-700 md:flex">
          <Link href="/products" className="hover:text-blue-600">Categories</Link>
          <Link href="/compare" className="hover:text-blue-600">Compare</Link>
          <Link href="/combos" className="hover:text-blue-600">Combos</Link>
          <Link href="/dashboard" className="hover:text-blue-600">My Orders</Link>

          <Link
            href="/cart"
            className="flex items-center gap-1.5 rounded-lg bg-blue-50 px-3 py-2 text-blue-700 hover:bg-blue-100"
          >
            <ShoppingCart className="h-4 w-4" />
            <span>Cart</span>
          </Link>

          {!authLoading && user ? (
            <div className="flex items-center gap-2">
              <Link
                href={accountLink}
                className="flex items-center gap-2 rounded-lg bg-blue-50 px-3 py-2 text-blue-800 hover:bg-blue-100"
              >
                <User className="h-4 w-4" />
                <span className="max-w-32 truncate">{displayName}</span>
                <span className="rounded bg-blue-200 px-1.5 py-0.5 text-xs">
                  {user.role === "SUPER_ADMIN" ? "Admin" : user.role}
                </span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100"
                aria-label="Logout"
                title="Logout"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            !authLoading && (
              <Link
                href="/login"
                className="flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-2 text-white hover:bg-slate-800"
              >
                <User className="h-4 w-4" />
                <span>Login</span>
              </Link>
            )
          )}
        </nav>

        <button
          type="button"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="flex h-11 w-11 items-center justify-center rounded-lg border border-slate-200 md:hidden"
          aria-label="Toggle Menu"
        >
          {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileMenuOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 md:hidden">
          <div className="mb-3 flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm">
            <MapPin className="h-4 w-4 text-teal-600" />
            <input
              type="text"
              maxLength={6}
              value={pincode}
              onChange={(e) => checkPincode(e.target.value.replace(/\D/g, ""))}
              className="w-20 bg-transparent font-semibold outline-none"
            />
            <span className="text-xs text-slate-500">{pinStatus}</span>
          </div>

          <div className="flex flex-col gap-2 text-sm font-medium">
            <Link href="/products" className="rounded-lg px-3 py-2.5 hover:bg-slate-50">Browse Catalogue</Link>
            <Link href="/compare" className="rounded-lg px-3 py-2.5 hover:bg-slate-50">Compare Variants</Link>
            <Link href="/combos" className="rounded-lg px-3 py-2.5 hover:bg-slate-50">Lab Essential Combos</Link>
            <Link href="/dashboard" className="rounded-lg px-3 py-2.5 hover:bg-slate-50">My Orders & Reorder</Link>
            <Link href="/cart" className="rounded-lg px-3 py-2.5 text-blue-700 hover:bg-blue-50">Cart & Checkout</Link>

            {authLoading ? (
              <span className="px-3 py-2.5 text-slate-500">Checking account...</span>
            ) : user ? (
              <>
                <Link
                  href={accountLink}
                  className="rounded-lg bg-blue-50 px-3 py-2.5 text-blue-800"
                >
                  <span className="block font-semibold">{displayName}</span>
                  <span className="text-xs">
                    {user.role === "SUPER_ADMIN" ? "Admin Account" : user.role}
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="rounded-lg border border-slate-200 px-3 py-2.5 text-left text-red-600"
                >
                  Logout
                </button>
              </>
            ) : (
              <Link href="/login" className="rounded-lg bg-slate-900 px-3 py-2.5 text-center text-white">
                Login / Register
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

