"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  FolderKanban,
  FileCheck,
  FileText,
  CreditCard,
  LifeBuoy,
  LogOut,
  ShieldCheck,
  Building2,
  ExternalLink,
} from "lucide-react";
import { BrandMark } from "@/components/common/brand-logo";

export default function CustomerPortalLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [customerSession, setCustomerSession] = useState<{
    customerName: string;
    companyName: string;
    customerEmail: string;
  } | null>(null);

  useEffect(() => {
    // Skip auth check on login page
    if (pathname === "/portal/login") return;

    const token = localStorage.getItem("watech_customer_token");
    const stored = localStorage.getItem("watech_customer_session");

    if (!token || !stored) {
      router.push("/portal/login");
      return;
    }

    try {
      setCustomerSession(JSON.parse(stored));
    } catch {
      router.push("/portal/login");
    }
  }, [pathname, router]);

  const handleLogout = () => {
    const token = localStorage.getItem("watech_customer_token");
    if (token) {
      fetch("/api/portal/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "logout", token }),
      }).catch(() => {});
    }
    localStorage.removeItem("watech_customer_token");
    localStorage.removeItem("watech_customer_session");
    router.push("/portal/login");
  };

  if (pathname === "/portal/login") {
    return <>{children}</>;
  }

  const navLinks = [
    { href: "/portal", label: "Overview", icon: LayoutDashboard },
    { href: "/portal/projects", label: "Active Projects", icon: FolderKanban },
    { href: "/portal/quotations", label: "Quotations", icon: FileCheck },
    { href: "/portal/invoices", label: "Invoices & Billing", icon: CreditCard },
    { href: "/portal/documents", label: "Document Center", icon: FileText },
    { href: "/portal/support", label: "Support & Requests", icon: LifeBuoy },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      {/* Top Client Portal Header */}
      <header className="sticky top-0 z-40 bg-slate-900/90 backdrop-blur-md border-b border-slate-800 px-4 sm:px-8 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <Link href="/portal" className="flex items-center gap-2">
            <BrandMark />
            <span className="hidden sm:inline px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-blue-500/10 text-blue-400 border border-blue-500/20">
              Client Workspace
            </span>
          </Link>

          {/* Desktop Nav Links */}
          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all ${
                    isActive
                      ? "bg-blue-600 text-white shadow-md shadow-blue-600/20"
                      : "text-slate-400 hover:text-white hover:bg-slate-800"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Right User Bar */}
        <div className="flex items-center gap-3">
          {customerSession && (
            <div className="hidden sm:flex flex-col text-right font-mono text-xs">
              <span className="font-bold text-white leading-tight">{customerSession.companyName}</span>
              <span className="text-[10px] text-slate-400 leading-tight">{customerSession.customerName}</span>
            </div>
          )}

          <button
            onClick={handleLogout}
            title="Sign Out"
            className="p-2 rounded-xl bg-slate-800 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 border border-slate-700/60 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Main Page Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-8">{children}</main>

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950 py-6 text-center text-xs text-slate-500 font-mono">
        WATECH Solutions Multi-Sector Platform • Secure Client Workspace • Direct Desk: +92 327 0831470
      </footer>
    </div>
  );
}
