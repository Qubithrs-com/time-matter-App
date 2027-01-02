import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { X } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { OriginButton } from "@/components/ui/origin-button";
import { BrexSwitch } from "@/components/ui/brex-elements";
import { ORIGIN_BTN_DARK_NAV } from "@/lib/button-presets";
import { COMPANY_INFO, LOAN_PRODUCTS } from "@/lib/loan-products";
import { isNativeApp } from "@/lib/platform";

export function SiteFooter() {
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [analyticsOptOut, setAnalyticsOptOut] = useState(false);

  useEffect(() => {
    if (!privacyOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPrivacyOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [privacyOpen]);

  if (isNativeApp()) {
    return null;
  }

  return (
    <footer className="border-t border-white/[0.08] bg-[#191a1d] text-[#a8acb5]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-4">
            <Link to="/" aria-label="Time Matter Digital Finance Pvt Ltd — Home" className="group inline-flex">
              <BrandLogo variant="footer" />
            </Link>
            <p className="max-w-sm text-sm leading-relaxed text-[#8b8d98]">
              Digital loan origination, calculators, and consent-verified advisor operations across India.
            </p>
            <div className="space-y-1.5 text-sm">
              <a href={COMPANY_INFO.phoneHref} className="block text-[#fcfcfd] transition-colors hover:text-[#ff6b18]">{COMPANY_INFO.phone}</a>
              <a href={`mailto:${COMPANY_INFO.email}`} className="block break-all text-[#fcfcfd] transition-colors hover:text-[#ff6b18]">{COMPANY_INFO.email}</a>
              <p className="pt-1 text-xs leading-relaxed text-[#8b8d98]">{COMPANY_INFO.officeAddress}</p>
            </div>
          </div>

          <div className="lg:col-span-3">
            <h3 className="mb-3.5 text-sm font-semibold text-[#fcfcfd]">Loan categories</h3>
            <ul className="space-y-2 text-sm text-[#8b8d98]">
              {LOAN_PRODUCTS.map((p) => (
                <li key={p.id}>
                  <Link to={`/loans/${p.slug}`} className="transition-colors hover:text-[#ff6b18]">{p.name}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h3 className="mb-3.5 text-sm font-semibold text-[#fcfcfd]">Services</h3>
            <ul className="space-y-2 text-sm text-[#8b8d98]">
              <li><Link to="/services/insurance" className="transition-colors hover:text-[#ff6b18]">Insurance</Link></li>
              <li><Link to="/services/credit-cards" className="transition-colors hover:text-[#ff6b18]">Credit cards</Link></li>
              <li><Link to="/emi-calculator" className="transition-colors hover:text-[#ff6b18]">EMI calculator</Link></li>
              <li><Link to="/eligibility-calculator" className="transition-colors hover:text-[#ff6b18]">Eligibility</Link></li>
              <li><Link to="/how-it-works" className="transition-colors hover:text-[#ff6b18]">How it works</Link></li>
              <li><Link to="/faqs" className="transition-colors hover:text-[#ff6b18]">FAQs</Link></li>
              <li><Link to="/join-us" className="transition-colors hover:text-[#ff6b18]">Careers</Link></li>
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h3 className="mb-3.5 text-sm font-semibold text-[#fcfcfd]">Portals &amp; governance</h3>
            <ul className="space-y-2 text-sm text-[#8b8d98]">
              <li><Link to="/portal" className="transition-colors hover:text-[#ff6b18]">Customer portal</Link></li>
              <li><Link to="/employee" className="transition-colors hover:text-[#ff6b18]">Employee CRM</Link></li>
              <li><Link to="/admin" className="transition-colors hover:text-[#ff6b18]">Admin centre</Link></li>
              <li><Link to="/hr" className="transition-colors hover:text-[#ff6b18]">HR recruitment</Link></li>
              <li><Link to="/grievance" className="transition-colors hover:text-[#ff6b18]">Grievance redressal</Link></li>
              <li><Link to="/privacy" className="transition-colors hover:text-[#ff6b18]">Privacy policy</Link></li>
              <li><Link to="/terms" className="transition-colors hover:text-[#ff6b18]">Terms &amp; disclaimers</Link></li>
              <li>
                <OriginButton
                  type="button"
                  onClick={() => setPrivacyOpen((v) => !v)}
                  className={`h-6 justify-start rounded px-0 text-sm font-normal ${ORIGIN_BTN_DARK_NAV} [--ic-card-foreground:#8b8d98]`}
                >
                  Your privacy choices
                </OriginButton>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-white/10 pt-6 text-xs text-[#b9bbc6] sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-3xl leading-relaxed">
            Calculator figures are indicative estimates and not loan approvals or offers. Final credit decisions, APR disclosures, and sanction letters come strictly from regulated bank, NBFC, or HFC partners.
          </p>
          <p className="shrink-0 text-[#8b8d98]">© {new Date().getFullYear()} {COMPANY_INFO.brandName}</p>
        </div>
      </div>

      {privacyOpen && (
        <aside
          aria-label="DPDP Privacy Preferences"
          className="fixed bottom-5 left-1/2 z-50 w-[calc(100%-2rem)] max-w-[540px] -translate-x-1/2 overflow-hidden rounded-[22px] border border-white/12 bg-[linear-gradient(155deg,rgba(18,20,27,0.96)_0%,rgba(10,11,15,0.94)_100%)] p-6 text-sm text-[#fcfcfd] shadow-[0_28px_80px_-24px_rgba(0,0,0,0.95),inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-2xl"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-px bg-[linear-gradient(90deg,transparent,rgba(255,61,0,0.55),transparent)]"
          />
          <div className="mb-3 flex items-center justify-between gap-2">
            <strong className="text-base font-semibold text-[#fcfcfd]">DPDP Consent &amp; Telemetry Preferences</strong>
            <OriginButton
              type="button"
              aria-label="Close privacy choices"
              onClick={() => setPrivacyOpen(false)}
              className="h-8 w-8 rounded-lg p-0 [--ic-card:rgba(255,255,255,0.06)] [--ic-card-foreground:#fcfcfd] [--ic-border:rgba(255,255,255,0.14)] [--ic-foreground:#ff6b18] [--ic-background:#ffffff]"
            >
              <X className="h-4 w-4" />
            </OriginButton>
          </div>
          <p className="text-xs leading-relaxed text-[#8b8d98]">
            Time Matter Digital Finance processes personal and financial records solely with explicit, purpose-bound consent under the DPDP Act 2023 and RBI Digital Lending Directions 2025.
          </p>
          <label className="mt-4 flex items-center gap-3 text-xs font-medium text-[#fcfcfd]">
            <BrexSwitch
              checked={analyticsOptOut}
              onToggle={() => setAnalyticsOptOut((v) => !v)}
              ariaLabel="Opt out of optional diagnostic telemetry"
            />
            <span>{analyticsOptOut ? "Optional diagnostic telemetry disabled" : "Switch toggle to opt out of optional telemetry"}</span>
          </label>
        </aside>
      )}
    </footer>
  );
}
