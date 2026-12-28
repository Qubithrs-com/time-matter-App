import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Menu, X, ChevronDown, ArrowRight, Phone } from "lucide-react";
import { OriginButton } from "@/components/ui/origin-button";
import { ORIGIN_BTN_DARK_NAV, ORIGIN_BTN_SIGNAL } from "@/lib/button-presets";
import { COMPANY_INFO, FINANCIAL_SERVICES, LOAN_PRODUCTS } from "@/lib/loan-products";

export function SiteHeader() {
  const navigate = useNavigate();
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
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[rgba(10,10,10,0.78)] text-[#fcfcfd] backdrop-blur-xl">
      <div
        aria-hidden="true"
        className="h-[2px] bg-[#ff3d00] transition-[width] duration-75"
        style={{ width: `${scrollPct}%` }}
      />

      <div className="mx-auto flex h-[64px] max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="group flex items-center gap-3" onClick={() => setMenuOpen(false)}>
          <svg
            width="34"
            height="34"
            viewBox="0 0 36 36"
            fill="none"
            aria-hidden="true"
            className="transition-transform duration-200 group-hover:scale-105"
          >
            <rect width="36" height="36" rx="9" fill="#14161c" stroke="rgba(255,61,0,0.5)" strokeWidth="1.2" />
            <path d="M9 12.5H27M18 12.5V25M12 19.5H24" stroke="#FF3D00" strokeWidth="2.4" strokeLinecap="round" />
          </svg>
          <span className="text-[16px] font-semibold tracking-tight text-[#fcfcfd]">Time Matter</span>
        </Link>

        <nav className="hidden items-center gap-6 lg:flex" aria-label="Main">
          <div
            className="relative"
            onMouseEnter={() => setProductsOpen(true)}
            onMouseLeave={() => setProductsOpen(false)}
          >
            <OriginButton
              type="button"
              onClick={() => setProductsOpen((v) => !v)}
              className={`h-9 rounded-lg px-3 text-sm font-medium ${ORIGIN_BTN_DARK_NAV} [--ic-card-foreground:#fcfcfd]`}
            >
              Loans &amp; services
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform duration-150 ${
                  productsOpen ? "rotate-180 text-[#ff3d00]" : "text-[#fcfcfd]"
                }`}
              />
            </OriginButton>
            {productsOpen && (
              <div className="absolute left-0 top-full z-50 w-[440px] rounded-xl border border-white/15 bg-[#0c0d12]/95 p-3 shadow-2xl backdrop-blur-xl">
                <div className="grid grid-cols-1 gap-0.5">
                  {LOAN_PRODUCTS.map((p) => (
                    <Link
                      key={p.id}
                      to={`/loans/${p.slug}`}
                      onClick={() => setProductsOpen(false)}
                      className="flex items-center justify-between rounded-lg px-3 py-2 text-sm transition-colors hover:bg-white/10"
                    >
                      <span className="font-medium text-[#fcfcfd]">{p.name}</span>
                      <span className="text-xs text-[#8b8d98]">Up to {Math.round(p.maxTenureMonths / 12)} yrs</span>
                    </Link>
                  ))}
                  <div className="my-1.5 border-t border-white/10" />
                  <div className="grid grid-cols-2 gap-1.5">
                    {FINANCIAL_SERVICES.map((s) => (
                      <Link
                        key={s.id}
                        to={`/services/${s.slug}`}
                        onClick={() => setProductsOpen(false)}
                        className="rounded-lg bg-white/5 px-3 py-2 text-xs font-medium text-[#ff6b18] transition-colors hover:bg-white/10"
                      >
                        {s.name}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          <Link to="/emi-calculator" className="text-sm font-medium text-[#d1d5db] transition-colors hover:text-[#ff6b18]">Calculators</Link>
          <Link to="/how-it-works" className="text-sm font-medium text-[#d1d5db] transition-colors hover:text-[#ff6b18]">How it works</Link>
          <Link to="/join-us" className="text-sm font-medium text-[#d1d5db] transition-colors hover:text-[#ff6b18]">Careers</Link>
          <Link to="/contact" className="text-sm font-medium text-[#d1d5db] transition-colors hover:text-[#ff6b18]">Contact</Link>
        </nav>

        <div className="hidden items-center gap-4 lg:flex">
          <Link to="/login" className="text-sm font-medium text-[#d1d5db] transition-colors hover:text-white">Sign in</Link>
          <OriginButton
            type="button"
            onClick={() => navigate("/apply")}
            className={`group h-9 rounded-[10px] px-4 text-sm font-medium ${ORIGIN_BTN_SIGNAL}`}
          >
            Apply online
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </OriginButton>
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          <a
            href={COMPANY_INFO.phoneHref}
            aria-label="Call Time Matter Digital Finance"
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-white"
          >
            <Phone className="h-4 w-4" />
          </a>
          <OriginButton
            type="button"
            aria-label="Toggle navigation menu"
            onClick={() => setMenuOpen((v) => !v)}
            className={`h-10 w-10 rounded-lg p-0 ${ORIGIN_BTN_SIGNAL}`}
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </OriginButton>
        </div>
      </div>

      {productsOpen && (
        <div
          aria-hidden="true"
          className="fixed inset-x-0 top-[66px] bottom-0 z-30 hidden bg-black/30 backdrop-blur-[3px] lg:block"
          onMouseEnter={() => setProductsOpen(false)}
        />
      )}

      {menuOpen && (
        <div className="fixed inset-x-0 top-[66px] bottom-0 z-50 overflow-y-auto bg-[rgb(10,10,10)]/95 px-4 py-6 text-[#fcfcfd] backdrop-blur-xl lg:hidden">
          <div className="space-y-1 border-b border-white/10 pb-4">
            {LOAN_PRODUCTS.map((p) => (
              <Link
                key={p.id}
                to={`/loans/${p.slug}`}
                onClick={() => setMenuOpen(false)}
                className="flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium text-[#fcfcfd] active:bg-white/10"
              >
                <span>{p.name}</span>
                <ArrowRight className="h-3.5 w-3.5 text-[#8b8d98]" />
              </Link>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-2 border-b border-white/10 py-4">
            <Link to="/services/insurance" onClick={() => setMenuOpen(false)} className="rounded-lg bg-white/5 px-3 py-2.5 text-xs font-medium text-[#fcfcfd]">Insurance</Link>
            <Link to="/services/credit-cards" onClick={() => setMenuOpen(false)} className="rounded-lg bg-white/5 px-3 py-2.5 text-xs font-medium text-[#fcfcfd]">Credit cards</Link>
            <Link to="/emi-calculator" onClick={() => setMenuOpen(false)} className="rounded-lg bg-white/5 px-3 py-2.5 text-xs font-medium text-[#fcfcfd]">EMI calculator</Link>
            <Link to="/join-us" onClick={() => setMenuOpen(false)} className="rounded-lg bg-white/5 px-3 py-2.5 text-xs font-medium text-[#fcfcfd]">Careers</Link>
          </div>

          <div className="grid grid-cols-2 gap-2 border-b border-white/10 py-4">
            <Link to="/portal" onClick={() => setMenuOpen(false)} className="rounded-lg border border-white/15 px-3 py-2.5 text-xs font-medium text-[#fcfcfd]">Customer portal</Link>
            <Link to="/employee" onClick={() => setMenuOpen(false)} className="rounded-lg border border-white/15 px-3 py-2.5 text-xs font-medium text-[#fcfcfd]">Employee CRM</Link>
            <Link to="/admin" onClick={() => setMenuOpen(false)} className="rounded-lg border border-white/15 px-3 py-2.5 text-xs font-medium text-[#fcfcfd]">Admin centre</Link>
            <Link to="/hr" onClick={() => setMenuOpen(false)} className="rounded-lg border border-white/15 px-3 py-2.5 text-xs font-medium text-[#fcfcfd]">HR portal</Link>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3">
            <OriginButton
              type="button"
              onClick={() => {
                setMenuOpen(false);
                navigate("/login");
              }}
              className={`h-11 rounded-lg px-4 text-sm font-medium ${ORIGIN_BTN_DARK_NAV} [--ic-border:rgba(255,255,255,0.2)] [--ic-card-foreground:#fcfcfd]`}
            >
              Sign in
            </OriginButton>
            <OriginButton
              type="button"
              onClick={() => {
                setMenuOpen(false);
                navigate("/apply");
              }}
              className={`h-11 rounded-lg px-4 text-sm font-semibold ${ORIGIN_BTN_SIGNAL}`}
            >
              Apply online
            </OriginButton>
          </div>
        </div>
      )}
    </header>
  );
}
