import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Menu, X, ChevronDown, ArrowRight, Phone } from "lucide-react";
import { COMPANY_INFO, FINANCIAL_SERVICES, LOAN_PRODUCTS } from "@/lib/loan-products";

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [productsOpen, setProductsOpen] = useState(false);
  const [scrollPct, setScrollPct] = useState(0);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  useEffect(() => {
    function onScroll() {
      const doc = document.documentElement;
      const total = doc.scrollHeight - doc.clientHeight;
      setScrollPct(total > 0 ? Math.min(100, (window.scrollY / total) * 100) : 0);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-obsidian/90 text-white backdrop-blur-xl">
      <div
        aria-hidden="true"
        className="h-[2px] bg-[#e5c158] transition-[width] duration-75"
        style={{ width: `${scrollPct}%` }}
      />

      <div className="mx-auto flex h-[70px] max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="group flex items-center gap-3" onClick={() => setMenuOpen(false)}>
          <svg
            width="34"
            height="34"
            viewBox="0 0 36 36"
            fill="none"
            aria-hidden="true"
            className="transition-transform duration-200 group-hover:scale-105"
          >
            <rect width="36" height="36" rx="9" fill="#141720" stroke="rgba(229,193,88,0.45)" strokeWidth="1.2" />
            <path d="M9 12.5H27M18 12.5V25M12 19.5H24" stroke="#E5C158" strokeWidth="2.3" strokeLinecap="round" />
          </svg>
          <span className="text-[16px] font-semibold tracking-tight text-white">Time Matter</span>
        </Link>

        <nav className="hidden items-center gap-7 lg:flex" aria-label="Main">
          <div
            className="relative"
            onMouseEnter={() => setProductsOpen(true)}
            onMouseLeave={() => setProductsOpen(false)}
          >
            <button
              type="button"
              onClick={() => setProductsOpen((v) => !v)}
              className="inline-flex items-center gap-1 py-2 text-sm font-medium text-slate-300 transition-colors hover:text-white"
            >
              Loans &amp; services
              <ChevronDown className={`h-3.5 w-3.5 transition-transform duration-150 ${productsOpen ? "rotate-180" : ""}`} />
            </button>
            {productsOpen && (
              <div className="absolute left-0 top-full w-[440px] rounded-xl border border-white/10 bg-[#0e1017] p-3 shadow-2xl">
                <div className="grid grid-cols-1 gap-0.5">
                  {LOAN_PRODUCTS.map((p) => (
                    <Link
                      key={p.id}
                      to={`/loans/${p.slug}`}
                      onClick={() => setProductsOpen(false)}
                      className="flex items-center justify-between rounded-lg px-3 py-2 text-sm transition-colors hover:bg-white/[0.06]"
                    >
                      <span className="font-medium text-white">{p.name}</span>
                      <span className="text-xs text-slate-400">Up to {Math.round(p.maxTenureMonths / 12)} yrs</span>
                    </Link>
                  ))}
                  <div className="my-1.5 border-t border-white/10" />
                  <div className="grid grid-cols-2 gap-1.5">
                    {FINANCIAL_SERVICES.map((s) => (
                      <Link
                        key={s.id}
                        to={`/services/${s.slug}`}
                        onClick={() => setProductsOpen(false)}
                        className="rounded-lg bg-white/[0.05] px-3 py-2 text-xs font-medium text-[#e5c158] transition-colors hover:bg-white/10"
                      >
                        {s.name}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          <Link to="/emi-calculator" className="text-sm font-medium text-slate-300 transition-colors hover:text-white">Calculators</Link>
          <Link to="/how-it-works" className="text-sm font-medium text-slate-300 transition-colors hover:text-white">How it works</Link>
          <Link to="/join-us" className="text-sm font-medium text-slate-300 transition-colors hover:text-white">Careers</Link>
          <Link to="/contact" className="text-sm font-medium text-slate-300 transition-colors hover:text-white">Contact</Link>
        </nav>

        <div className="hidden items-center gap-4 lg:flex">
          <Link to="/login" className="text-sm font-medium text-slate-300 transition-colors hover:text-white">Sign in</Link>
          <Link
            to="/apply"
            className="group inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#e5c158] px-4 text-sm font-semibold text-obsidian transition-transform duration-150 hover:bg-[#efd075] active:scale-[0.98]"
          >
            Apply online
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          <a
            href={COMPANY_INFO.phoneHref}
            aria-label="Call Time Matter Digital Finance"
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-white"
          >
            <Phone className="h-4 w-4" />
          </a>
          <button
            type="button"
            aria-label="Toggle navigation menu"
            onClick={() => setMenuOpen((v) => !v)}
            className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#e5c158] text-obsidian"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="fixed inset-x-0 top-[72px] bottom-0 z-50 overflow-y-auto bg-obsidian px-4 py-6 text-white lg:hidden">
          <div className="space-y-1 border-b border-white/10 pb-4">
            {LOAN_PRODUCTS.map((p) => (
              <Link
                key={p.id}
                to={`/loans/${p.slug}`}
                onClick={() => setMenuOpen(false)}
                className="flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium text-slate-200 active:bg-white/5"
              >
                <span>{p.name}</span>
                <ArrowRight className="h-3.5 w-3.5 text-slate-500" />
              </Link>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-2 border-b border-white/10 py-4">
            <Link to="/services/insurance" onClick={() => setMenuOpen(false)} className="rounded-lg bg-white/5 px-3 py-2.5 text-xs font-medium">Insurance</Link>
            <Link to="/services/credit-cards" onClick={() => setMenuOpen(false)} className="rounded-lg bg-white/5 px-3 py-2.5 text-xs font-medium">Credit cards</Link>
            <Link to="/emi-calculator" onClick={() => setMenuOpen(false)} className="rounded-lg bg-white/5 px-3 py-2.5 text-xs font-medium">EMI calculator</Link>
            <Link to="/join-us" onClick={() => setMenuOpen(false)} className="rounded-lg bg-white/5 px-3 py-2.5 text-xs font-medium">Careers</Link>
          </div>

          <div className="grid grid-cols-2 gap-2 border-b border-white/10 py-4">
            <Link to="/portal" onClick={() => setMenuOpen(false)} className="rounded-lg border border-white/10 px-3 py-2.5 text-xs font-medium">Customer portal</Link>
            <Link to="/employee" onClick={() => setMenuOpen(false)} className="rounded-lg border border-white/10 px-3 py-2.5 text-xs font-medium">Employee CRM</Link>
            <Link to="/admin" onClick={() => setMenuOpen(false)} className="rounded-lg border border-white/10 px-3 py-2.5 text-xs font-medium">Admin centre</Link>
            <Link to="/hr" onClick={() => setMenuOpen(false)} className="rounded-lg border border-white/10 px-3 py-2.5 text-xs font-medium">HR portal</Link>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3">
            <Link to="/login" onClick={() => setMenuOpen(false)} className="flex h-11 items-center justify-center rounded-lg border border-white/20 text-sm font-medium">Sign in</Link>
            <Link to="/apply" onClick={() => setMenuOpen(false)} className="flex h-11 items-center justify-center rounded-lg bg-[#e5c158] text-sm font-semibold text-obsidian">Apply online</Link>
          </div>
        </div>
      )}
    </header>
  );
}
