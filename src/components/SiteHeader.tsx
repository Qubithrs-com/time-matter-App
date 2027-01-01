import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Menu, X, ChevronDown, ArrowRight, Phone } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { OriginButton } from "@/components/ui/origin-button";
import { ORIGIN_BTN_DARK_GHOST, ORIGIN_BTN_DARK_NAV, ORIGIN_BTN_SIGNAL } from "@/lib/button-presets";
import { COMPANY_INFO, FINANCIAL_SERVICES, LOAN_PRODUCTS } from "@/lib/loan-products";
import { isNativeApp } from "@/lib/platform";

export function SiteHeader() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [productsOpen, setProductsOpen] = useState(false);
  const [scrollPct, setScrollPct] = useState(0);

  useEffect(() => {
    setMenuOpen(false);
    setProductsOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        setProductsOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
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

  if (isNativeApp()) {
    return null;
  }

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[rgba(10,10,10,0.78)] text-[#fcfcfd] backdrop-blur-xl">
      <div
        aria-hidden="true"
        className="h-[2px] bg-[#ff3d00] transition-[width] duration-75"
        style={{ width: `${scrollPct}%` }}
      />

      <div className="mx-auto flex h-[64px] max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          aria-label="Time Matter Digital Finance Pvt Ltd — Home"
          className="group flex shrink-0 items-center"
          onClick={() => setMenuOpen(false)}
        >
          <BrandLogo variant="header" />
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
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((v) => !v)}
            className={`h-10 w-10 rounded-lg p-0 ${ORIGIN_BTN_SIGNAL}`}
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </OriginButton>
        </div>
      </div>

      {productsOpen &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            aria-hidden="true"
            className="fixed inset-x-0 top-[67px] bottom-0 z-[90] hidden bg-black/35 backdrop-blur-[3px] lg:block"
            onMouseEnter={() => setProductsOpen(false)}
          />,
          document.body
        )}

      {menuOpen &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation menu"
            className="fixed inset-0 z-[120] flex flex-col bg-[#0a0b0f]/98 text-[#fcfcfd] backdrop-blur-2xl lg:hidden"
          >
            <div className="flex h-[67px] shrink-0 items-center justify-between border-b border-white/10 px-4 sm:px-6">
              <Link
                to="/"
                aria-label="Time Matter Digital Finance Pvt Ltd — Home"
                className="group flex shrink-0 items-center"
                onClick={() => setMenuOpen(false)}
              >
                <BrandLogo variant="header" />
              </Link>
              <div className="flex items-center gap-2">
                <a
                  href={COMPANY_INFO.phoneHref}
                  aria-label="Call Time Matter Digital Finance"
                  className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-white"
                >
                  <Phone className="h-4 w-4" />
                </a>
                <OriginButton
                  type="button"
                  aria-label="Close navigation menu"
                  onClick={() => setMenuOpen(false)}
                  className={`h-10 w-10 rounded-lg p-0 ${ORIGIN_BTN_SIGNAL}`}
                >
                  <X className="h-5 w-5" />
                </OriginButton>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto overscroll-contain px-4 py-5 pb-10">
              <div className="space-y-1 border-b border-white/10 pb-4">
                {LOAN_PRODUCTS.map((p) => (
                  <Link
                    key={p.id}
                    to={`/loans/${p.slug}`}
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium text-[#fcfcfd] transition-colors hover:bg-white/[0.06] active:bg-white/10"
                  >
                    <span>{p.name}</span>
                    <ArrowRight className="h-3.5 w-3.5 text-[#ff6b18]" />
                  </Link>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-2.5 border-b border-white/10 py-4">
                <Link to="/services/insurance" onClick={() => setMenuOpen(false)} className="rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-xs font-medium text-[#fcfcfd] hover:bg-white/[0.08]">Insurance</Link>
                <Link to="/services/credit-cards" onClick={() => setMenuOpen(false)} className="rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-xs font-medium text-[#fcfcfd] hover:bg-white/[0.08]">Credit cards</Link>
                <Link to="/emi-calculator" onClick={() => setMenuOpen(false)} className="rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-xs font-medium text-[#fcfcfd] hover:bg-white/[0.08]">EMI calculator</Link>
                <Link to="/eligibility-calculator" onClick={() => setMenuOpen(false)} className="rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-xs font-medium text-[#fcfcfd] hover:bg-white/[0.08]">Eligibility</Link>
                <Link to="/how-it-works" onClick={() => setMenuOpen(false)} className="rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-xs font-medium text-[#fcfcfd] hover:bg-white/[0.08]">How it works</Link>
                <Link to="/join-us" onClick={() => setMenuOpen(false)} className="rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-xs font-medium text-[#fcfcfd] hover:bg-white/[0.08]">Careers</Link>
              </div>

              <div className="grid grid-cols-2 gap-2.5 border-b border-white/10 py-4">
                <Link to="/portal" onClick={() => setMenuOpen(false)} className="rounded-xl border border-white/12 bg-white/[0.03] px-3.5 py-2.5 text-xs font-medium text-[#d1d5db] hover:bg-white/[0.08]">Customer portal</Link>
                <Link to="/employee" onClick={() => setMenuOpen(false)} className="rounded-xl border border-white/12 bg-white/[0.03] px-3.5 py-2.5 text-xs font-medium text-[#d1d5db] hover:bg-white/[0.08]">Employee CRM</Link>
                <Link to="/admin" onClick={() => setMenuOpen(false)} className="rounded-xl border border-white/12 bg-white/[0.03] px-3.5 py-2.5 text-xs font-medium text-[#d1d5db] hover:bg-white/[0.08]">Admin centre</Link>
                <Link to="/hr" onClick={() => setMenuOpen(false)} className="rounded-xl border border-white/12 bg-white/[0.03] px-3.5 py-2.5 text-xs font-medium text-[#d1d5db] hover:bg-white/[0.08]">HR portal</Link>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3">
                <OriginButton
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    navigate("/login");
                  }}
                  className={`h-11 rounded-xl px-4 text-sm font-medium ${ORIGIN_BTN_DARK_GHOST}`}
                >
                  Sign in
                </OriginButton>
                <OriginButton
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    navigate("/apply");
                  }}
                  className={`h-11 rounded-xl px-4 text-sm font-semibold ${ORIGIN_BTN_SIGNAL}`}
                >
                  Apply online
                </OriginButton>
              </div>
            </div>
          </div>,
          document.body
        )}
    </header>
  );
}
