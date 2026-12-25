import { Link } from "react-router-dom";
import { COMPANY_INFO, LOAN_PRODUCTS } from "@/lib/loan-products";

export function SiteFooter() {
  return (
    <footer className="border-t border-white/10 bg-obsidian text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-4">
            <div className="text-lg font-semibold tracking-tight text-[#e5c158]">
              {COMPANY_INFO.brandName}
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-slate-400">
              Digital loan origination, calculators, and consent-verified advisor operations across India.
            </p>
            <div className="space-y-1.5 text-sm">
              <a href={COMPANY_INFO.phoneHref} className="block text-slate-200 hover:text-white">{COMPANY_INFO.phone}</a>
              <a href={`mailto:${COMPANY_INFO.email}`} className="block break-all text-slate-200 hover:text-white">{COMPANY_INFO.email}</a>
              <p className="pt-1 text-xs leading-relaxed text-slate-500">{COMPANY_INFO.officeAddress}</p>
            </div>
          </div>

          <div className="lg:col-span-3">
            <h3 className="mb-3.5 text-sm font-medium text-white">Loan categories</h3>
            <ul className="space-y-2 text-sm text-slate-400">
              {LOAN_PRODUCTS.map((p) => (
                <li key={p.id}>
                  <Link to={`/loans/${p.slug}`} className="transition-colors hover:text-[#e5c158]">{p.name}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-2">
            <h3 className="mb-3.5 text-sm font-medium text-white">Services</h3>
            <ul className="space-y-2 text-sm text-slate-400">
              <li><Link to="/services/insurance" className="hover:text-[#e5c158]">Insurance</Link></li>
              <li><Link to="/services/credit-cards" className="hover:text-[#e5c158]">Credit cards</Link></li>
              <li><Link to="/emi-calculator" className="hover:text-[#e5c158]">EMI calculator</Link></li>
              <li><Link to="/eligibility-calculator" className="hover:text-[#e5c158]">Eligibility</Link></li>
              <li><Link to="/how-it-works" className="hover:text-[#e5c158]">How it works</Link></li>
              <li><Link to="/faqs" className="hover:text-[#e5c158]">FAQs</Link></li>
              <li><Link to="/join-us" className="hover:text-[#e5c158]">Careers</Link></li>
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h3 className="mb-3.5 text-sm font-medium text-white">Portals &amp; governance</h3>
            <ul className="space-y-2 text-sm text-slate-400">
              <li><Link to="/portal" className="hover:text-[#e5c158]">Customer portal</Link></li>
              <li><Link to="/employee" className="hover:text-[#e5c158]">Employee CRM</Link></li>
              <li><Link to="/admin" className="hover:text-[#e5c158]">Admin centre</Link></li>
              <li><Link to="/hr" className="hover:text-[#e5c158]">HR recruitment</Link></li>
              <li><Link to="/grievance" className="hover:text-[#e5c158]">Grievance redressal</Link></li>
              <li><Link to="/privacy" className="hover:text-[#e5c158]">Privacy policy</Link></li>
              <li><Link to="/terms" className="hover:text-[#e5c158]">Terms &amp; disclaimers</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-white/10 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-3xl leading-relaxed">
            Calculator figures are indicative estimates and not loan approvals or offers. Final credit decisions, APR disclosures, and sanction letters come strictly from regulated bank, NBFC, or HFC partners.
          </p>
          <p className="shrink-0">© {new Date().getFullYear()} {COMPANY_INFO.brandName}</p>
        </div>
      </div>
    </footer>
  );
}
