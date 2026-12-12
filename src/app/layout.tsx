import type { Metadata, Viewport } from "next";
import "./globals.css";
import { BRAND_CONFIG } from "@/lib/config/brand";
import { TopNav } from "@/components/TopNav";

export const metadata: Metadata = {
  title: `${BRAND_CONFIG.name} | ${BRAND_CONFIG.tagline}`,
  description: BRAND_CONFIG.servicePromise,
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: BRAND_CONFIG.shortName,
  },
};

export const viewport: Viewport = {
  themeColor: BRAND_CONFIG.themeColor,
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-white text-slate-900">
        <TopNav />
        <main>{children}</main>
        <footer className="mt-16 border-t border-slate-200 bg-slate-50 py-10 text-sm text-slate-600">
          <div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 px-4 md:flex-row">
            <div>
              <p className="font-semibold text-slate-900">{BRAND_CONFIG.name}</p>
              <p className="mt-1">{BRAND_CONFIG.servicePromise}</p>
            </div>
            <div className="flex gap-6">
              <a href="/admin" className="hover:text-blue-600">
                Admin Console
              </a>
              <a href="/dashboard" className="hover:text-blue-600">
                Customer Dashboard
              </a>
              <a href="/combos" className="hover:text-blue-600">
                Combos
              </a>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
