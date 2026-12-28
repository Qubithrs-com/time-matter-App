import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, CreditCard, Lock, ShieldCheck, UserCheck, Users, FileCheck2 } from "lucide-react";
import { OriginButton } from "@/components/ui/origin-button";
import { ColorFillCard } from "@/components/ui/color-fill-card";
import { BrexArrowLink } from "@/components/ui/brex-elements";
import { CARD_DARK_TO_LIGHT, CARD_SURFACE_LIGHT } from "@/lib/card-presets";
import { ORIGIN_BTN_DARK_GHOST } from "@/lib/button-presets";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { HeroShowcase } from "@/components/HeroShowcase";
import { MotionReveal } from "@/components/MotionReveal";
import { EmiEligibilityWidget } from "@/components/EmiEligibilityWidget";
import { QuickEnquiryForm } from "@/components/QuickEnquiryForm";
import { FINANCIAL_SERVICES, LOAN_PRODUCTS } from "@/lib/loan-products";
import { formatInr } from "@/lib/financial-engine";

const PROCESS = [
  { title: "Select loan product", body: "Review category eligibility, tenure limits, and required documents." },
  { title: "Submit enquiry or application", body: "Send a quick lead for a callback or complete the guided wizard." },
  { title: "Independent OTP consent", body: "Authorize processing and KYC checks without sharing passwords." },
  { title: "Advisor verification", body: "Assigned staff review document completeness and schedule follow-ups." },
  { title: "Regulated lender routing", body: "Applications move to partner bank, NBFC, or HFC underwriting desks." },
  { title: "Sanction and disbursement", body: "Track lender decisions, APR disclosures, and payout status." },
];

export function HomePage() {
  const navigate = useNavigate();
  return (
    <div className="flex min-h-screen flex-col bg-transparent text-[#fcfcfd]">
      <SiteHeader />

      <main className="flex-1">
        {/* HERO OVER GLOBAL GRADIENT BARS */}
        <HeroShowcase />

        {/* EDITORIAL LOAN CATALOG */}
        <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <MotionReveal className="lg:col-span-4">
              <h2 className="text-2xl font-semibold tracking-tight text-[#fcfcfd] sm:text-3xl">
                Seven loan categories, configurable by policy
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#c7cad4]">
                Every loan type enforces its own eligibility rules, FOIR thresholds, LTV caps, and document checklist.
              </p>
              <div className="mt-6">
                <OriginButton
                  type="button"
                  onClick={() => navigate("/services")}
                  className={`group h-10 rounded-lg px-4 text-sm font-medium backdrop-blur-md ${ORIGIN_BTN_DARK_GHOST}`}
                >
                  Explore full catalog
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </OriginButton>
              </div>
            </MotionReveal>

            <MotionReveal staggerSelector=".tm-ledger-row" className="lg:col-span-8">
              <ColorFillCard
                {...CARD_SURFACE_LIGHT}
                className="cursor-default select-text rounded-xl p-0 backdrop-blur-md"
              >
                <div className="divide-y divide-[rgba(66,87,138,0.12)]">
                  {LOAN_PRODUCTS.map((p) => (
                    <div
                      key={p.id}
                      className="tm-ledger-row group flex flex-col gap-3 p-5 transition-colors hover:bg-[#f3f3f7] sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-3">
                          <h3 className="text-base font-semibold text-[#15191e] transition-colors group-hover:text-[#ff3d00]">
                            {p.name}
                          </h3>
                          <span className="rounded-md bg-[#f3f3f7] px-2 py-0.5 font-mono text-xs text-[#60646c] tabular-nums">
                            {formatInr(p.minAmountInr)} – {formatInr(p.maxAmountInr)}
                          </span>
                        </div>
                        <p className="mt-1 text-sm text-[#60646c]">{p.tagline}</p>
                      </div>

                      <div className="flex shrink-0 items-center gap-4 text-sm font-medium">
                        <Link to={`/loans/${p.slug}`} className="text-[#60646c] transition-colors hover:text-[#15191e]">
                          Checklist
                        </Link>
                        <BrexArrowLink to={`/apply?category=${p.category}`} className="font-semibold">
                          Apply
                        </BrexArrowLink>
                      </div>
                    </div>
                  ))}
                </div>
              </ColorFillCard>
            </MotionReveal>
          </div>
        </section>

        {/* TRANSLUCENT CALCULATOR STUDIO */}
        <section id="calculator" className="border-y border-white/10 bg-[rgba(10,10,10,0.45)] py-14 text-white backdrop-blur-[2px] lg:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <MotionReveal className="mb-8 max-w-2xl">
              <h2 className="text-2xl font-semibold tracking-tight text-[#fcfcfd] sm:text-3xl">
                EMI and eligibility studio
              </h2>
              <p className="mt-2 text-sm text-[#c7cad4] sm:text-base">
                Calculate reducing-balance monthly repayments and indicative FOIR borrowing capacity with amortization visibility.
              </p>
            </MotionReveal>

            <EmiEligibilityWidget />
          </div>
        </section>

        {/* FOUR ROLE-SEPARATED PORTALS */}
        <section className="py-14 lg:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <MotionReveal className="mb-8 max-w-2xl">
              <h2 className="text-2xl font-semibold tracking-tight text-[#fcfcfd] sm:text-3xl">
                Connected operational portals
              </h2>
              <p className="mt-2 text-sm text-[#c7cad4]">
                Backed by one versioned REST API with strict RBAC, ownership isolation, and immutable audit trails.
              </p>
            </MotionReveal>

            <MotionReveal staggerSelector=".tm-portal-card" className="grid grid-cols-1 gap-4 md:grid-cols-12">
              <ColorFillCard
                {...CARD_DARK_TO_LIGHT}
                origin="bottom-left"
                className="tm-portal-card rounded-xl p-0 md:col-span-6"
              >
                <Link to="/portal" className="group flex h-full flex-col justify-between p-6">
                  <div>
                    <UserCheck className="h-5 w-5 text-emerald-500" strokeWidth={1.75} />
                    <h3 className="mt-4 text-lg font-semibold">Customer portal</h3>
                    <p className="mt-1.5 text-sm leading-relaxed opacity-75">
                      Track real-time application status, upload KYC and salary documents to the private vault, and manage consents.
                    </p>
                  </div>
                  <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-[#ff3d00]">
                    Open customer portal
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </span>
                </Link>
              </ColorFillCard>

              <ColorFillCard
                {...CARD_DARK_TO_LIGHT}
                origin="bottom-right"
                className="tm-portal-card rounded-xl p-0 md:col-span-6"
              >
                <Link to="/employee" className="group flex h-full flex-col justify-between p-6">
                  <div>
                    <FileCheck2 className="h-5 w-5 text-[#ff3d00]" strokeWidth={1.75} />
                    <h3 className="mt-4 text-lg font-semibold">Employee and agent CRM</h3>
                    <p className="mt-1.5 text-sm leading-relaxed opacity-75">
                      Onboard customers with independent OTP consent, review documents, download via 60-second signed tokens, and manage follow-ups.
                    </p>
                  </div>
                  <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-[#ff3d00]">
                    Open employee CRM
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </span>
                </Link>
              </ColorFillCard>

              <ColorFillCard
                {...CARD_DARK_TO_LIGHT}
                origin="top-left"
                className="tm-portal-card rounded-xl p-0 md:col-span-6"
              >
                <Link to="/admin" className="group flex h-full flex-col justify-between p-6">
                  <div>
                    <Lock className="h-5 w-5 text-[#ff3d00]" strokeWidth={1.75} />
                    <h3 className="mt-4 text-lg font-semibold">Administrator control centre</h3>
                    <p className="mt-1.5 text-sm leading-relaxed opacity-75">
                      Manage employees, branch roles, loan products, lender integrations, and tamper-resistant audit logs.
                    </p>
                  </div>
                  <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-[#ff3d00]">
                    Open admin centre
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </span>
                </Link>
              </ColorFillCard>

              <ColorFillCard
                {...CARD_DARK_TO_LIGHT}
                origin="top-right"
                className="tm-portal-card rounded-xl p-0 md:col-span-6"
              >
                <Link to="/hr" className="group flex h-full flex-col justify-between p-6">
                  <div>
                    <Users className="h-5 w-5 text-[#006ef5]" strokeWidth={1.75} />
                    <h3 className="mt-4 text-lg font-semibold">HR recruitment portal</h3>
                    <p className="mt-1.5 text-sm leading-relaxed opacity-75">
                      Strictly isolated from customer loan records. Review candidate applications and resumes inside a restricted HR vault.
                    </p>
                  </div>
                  <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-[#ff3d00]">
                    Open HR portal
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </span>
                </Link>
              </ColorFillCard>
            </MotionReveal>
          </div>
        </section>

        {/* REFERRAL SERVICES GLASS BAND */}
        <section className="border-y border-white/10 bg-[rgba(10,10,10,0.45)] py-14 text-white backdrop-blur-[2px] lg:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-8">
              <h2 className="text-2xl font-semibold tracking-tight text-[#fcfcfd] sm:text-3xl">
                Insurance and credit card referrals
              </h2>
              <p className="mt-2 text-sm text-[#c7cad4]">
                Operated as dedicated referral workflows, never mixed with loan underwriting.
              </p>
            </div>
            <MotionReveal staggerSelector=".tm-service-card" className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {FINANCIAL_SERVICES.map((svc, idx) => (
                <ColorFillCard
                  key={svc.id}
                  {...CARD_DARK_TO_LIGHT}
                  origin="mouse"
                  className="tm-service-card rounded-xl p-0"
                >
                  <Link
                    to={`/services/${svc.slug}`}
                    className="group flex h-full flex-col justify-between p-6 sm:p-7"
                  >
                    <div>
                      {idx === 0 ? <ShieldCheck className="h-5 w-5 text-[#ff3d00]" /> : <CreditCard className="h-5 w-5 text-[#ff3d00]" />}
                      <h3 className="mt-4 text-xl font-semibold">{svc.name}</h3>
                      <p className="mt-1.5 text-sm leading-relaxed opacity-75">{svc.tagline}</p>
                    </div>
                    <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-[#ff3d00]">
                      Open enquiry workflow <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </span>
                  </Link>
                </ColorFillCard>
              ))}
            </MotionReveal>
          </div>
        </section>

        {/* PROCESS + QUICK ENQUIRY */}
        <section className="py-14 lg:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
              <MotionReveal staggerSelector=".tm-step-item" className="lg:col-span-5">
                <h2 className="text-2xl font-semibold tracking-tight text-[#fcfcfd] sm:text-3xl">How origination works</h2>
                <ol className="mt-6 space-y-5">
                  {PROCESS.map((item, idx) => (
                    <li key={item.title} className="tm-step-item flex gap-4">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-[#ff3d00]/40 bg-[#ff3d00]/15 text-xs font-semibold text-[#ff6b18] tabular-nums">
                        {idx + 1}
                      </span>
                      <div>
                        <div className="text-sm font-semibold text-[#fcfcfd]">{item.title}</div>
                        <div className="mt-0.5 text-sm text-[#c7cad4]">{item.body}</div>
                      </div>
                    </li>
                  ))}
                </ol>
              </MotionReveal>
              <div className="lg:col-span-7">
                <QuickEnquiryForm />
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
