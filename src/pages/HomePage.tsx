import { Link } from "react-router-dom";
import { ArrowRight, CreditCard, Lock, ShieldCheck, UserCheck, Users, FileCheck2 } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { HeroShowcase } from "@/components/HeroShowcase";
import { MotionReveal } from "@/components/MotionReveal";
import { SpotlightCard } from "@/components/SpotlightCard";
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
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />

      <main className="flex-1">
        {/* THREE.JS + ANIME.JS OBSIDIAN & CHAMPAGNE GOLD HERO */}
        <HeroShowcase />

        {/* WARM ALABASTER EDITORIAL CATALOG */}
        <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <MotionReveal className="lg:col-span-4">
              <h2 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
                Seven loan categories, configurable by policy
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-muted">
                Every loan type enforces its own eligibility rules, FOIR thresholds, LTV caps, and document checklist.
              </p>
              <div className="mt-6">
                <Link
                  to="/services"
                  className="group inline-flex h-10 items-center gap-2 rounded-lg border border-line bg-white px-4 text-sm font-medium text-ink transition-colors hover:bg-obsidian hover:text-white active:scale-[0.98]"
                >
                  Explore full catalog
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </Link>
              </div>
            </MotionReveal>

            <MotionReveal
              staggerSelector=".tm-ledger-row"
              className="divide-y divide-line rounded-2xl border border-line bg-white lg:col-span-8"
            >
              {LOAN_PRODUCTS.map((p) => (
                <div
                  key={p.id}
                  className="tm-ledger-row group flex flex-col gap-3 p-5 transition-colors hover:bg-surface sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-3">
                      <h3 className="text-base font-semibold text-ink transition-colors group-hover:text-[#b8922f]">
                        {p.name}
                      </h3>
                      <span className="font-mono text-xs text-muted tabular-nums">
                        {formatInr(p.minAmountInr)} – {formatInr(p.maxAmountInr)}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-muted">{p.tagline}</p>
                  </div>

                  <div className="flex shrink-0 items-center gap-4 text-sm font-medium">
                    <Link to={`/loans/${p.slug}`} className="text-muted transition-colors hover:text-ink">
                      Checklist
                    </Link>
                    <Link
                      to={`/apply?category=${p.category}`}
                      className="inline-flex items-center gap-1 font-semibold text-ink hover:text-[#b8922f]"
                    >
                      Apply <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                    </Link>
                  </div>
                </div>
              ))}
            </MotionReveal>
          </div>
        </section>

        {/* DARK SMOKED-GLASS CALCULATOR STUDIO */}
        <section id="calculator" className="bg-obsidian py-14 text-white lg:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <MotionReveal className="mb-8 max-w-2xl">
              <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                EMI and eligibility studio
              </h2>
              <p className="mt-2 text-sm text-slate-400 sm:text-base">
                Calculate reducing-balance monthly repayments and indicative FOIR borrowing capacity with amortization visibility.
              </p>
            </MotionReveal>
            <EmiEligibilityWidget />
          </div>
        </section>

        {/* FOUR ROLE-SEPARATED PORTALS */}
        <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <MotionReveal className="mb-8 max-w-2xl">
            <h2 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
              Connected operational portals
            </h2>
            <p className="mt-2 text-sm text-muted">
              Backed by one versioned REST API with strict RBAC, ownership isolation, and immutable audit trails.
            </p>
          </MotionReveal>

          <MotionReveal staggerSelector=".tm-portal-card" className="grid grid-cols-1 gap-4 md:grid-cols-12">
            <SpotlightCard className="tm-portal-card rounded-2xl border border-line bg-white transition-colors hover:border-[#b8922f] md:col-span-6">
              <Link to="/portal" className="group flex h-full flex-col justify-between p-6">
                <div>
                  <UserCheck className="h-5 w-5 text-trust-700" strokeWidth={1.75} />
                  <h3 className="mt-4 text-lg font-semibold text-ink">Customer portal</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted">
                    Track real-time application status, upload KYC and salary documents to the private vault, and manage consents.
                  </p>
                </div>
                <span className="mt-6 inline-flex items-center gap-1 text-sm font-semibold text-ink group-hover:text-[#b8922f]">
                  Open customer portal <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
            </SpotlightCard>

            <SpotlightCard className="tm-portal-card rounded-2xl border border-line bg-white transition-colors hover:border-[#b8922f] md:col-span-6">
              <Link to="/employee" className="group flex h-full flex-col justify-between p-6">
                <div>
                  <FileCheck2 className="h-5 w-5 text-[#b8922f]" strokeWidth={1.75} />
                  <h3 className="mt-4 text-lg font-semibold text-ink">Employee and agent CRM</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted">
                    Onboard customers with independent OTP consent, review documents, download via 60-second signed tokens, and manage follow-ups.
                  </p>
                </div>
                <span className="mt-6 inline-flex items-center gap-1 text-sm font-semibold text-ink group-hover:text-[#b8922f]">
                  Open employee CRM <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
            </SpotlightCard>

            <SpotlightCard className="tm-portal-card rounded-2xl border border-line bg-white transition-colors hover:border-[#b8922f] md:col-span-6">
              <Link to="/admin" className="group flex h-full flex-col justify-between p-6">
                <div>
                  <Lock className="h-5 w-5 text-ink" strokeWidth={1.75} />
                  <h3 className="mt-4 text-lg font-semibold text-ink">Administrator control centre</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted">
                    Manage employees, branch roles, loan products, lender integrations, and tamper-resistant audit logs.
                  </p>
                </div>
                <span className="mt-6 inline-flex items-center gap-1 text-sm font-semibold text-ink group-hover:text-[#b8922f]">
                  Open admin centre <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
            </SpotlightCard>

            <SpotlightCard className="tm-portal-card rounded-2xl border border-line bg-white transition-colors hover:border-[#b8922f] md:col-span-6">
              <Link to="/hr" className="group flex h-full flex-col justify-between p-6">
                <div>
                  <Users className="h-5 w-5 text-muted" strokeWidth={1.75} />
                  <h3 className="mt-4 text-lg font-semibold text-ink">HR recruitment portal</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted">
                    Strictly isolated from customer loan records. Review candidate applications and resumes inside a restricted HR vault.
                  </p>
                </div>
                <span className="mt-6 inline-flex items-center gap-1 text-sm font-semibold text-ink group-hover:text-[#b8922f]">
                  Open HR portal <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
            </SpotlightCard>
          </MotionReveal>
        </section>

        {/* OBSIDIAN REFERRAL SERVICES BAND */}
        <section className="bg-obsidian py-14 text-white lg:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-8">
              <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                Insurance and credit card referrals
              </h2>
              <p className="mt-2 text-sm text-slate-400">
                Operated as dedicated referral workflows, never mixed with loan underwriting.
              </p>
            </div>
            <MotionReveal staggerSelector=".tm-service-card" className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {FINANCIAL_SERVICES.map((svc, idx) => (
                <Link
                  key={svc.id}
                  to={`/services/${svc.slug}`}
                  className="tm-service-card tm-glass group flex flex-col justify-between rounded-2xl p-6 transition-colors hover:border-[#e5c158]/40 sm:p-7"
                >
                  <div>
                    {idx === 0 ? <ShieldCheck className="h-5 w-5 text-[#e5c158]" /> : <CreditCard className="h-5 w-5 text-[#e5c158]" />}
                    <h3 className="mt-4 text-xl font-semibold">{svc.name}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-300">{svc.tagline}</p>
                  </div>
                  <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-[#e5c158]">
                    Open enquiry workflow <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </Link>
              ))}
            </MotionReveal>
          </div>
        </section>

        {/* PROCESS + QUICK ENQUIRY */}
        <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
            <MotionReveal staggerSelector=".tm-step-item" className="lg:col-span-5">
              <h2 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">How origination works</h2>
              <ol className="mt-6 space-y-5">
                {PROCESS.map((item, idx) => (
                  <li key={item.title} className="tm-step-item flex gap-4">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-obsidian text-xs font-medium text-[#e5c158] tabular-nums">
                      {idx + 1}
                    </span>
                    <div>
                      <div className="text-sm font-semibold text-ink">{item.title}</div>
                      <div className="mt-0.5 text-sm text-muted">{item.body}</div>
                    </div>
                  </li>
                ))}
              </ol>
            </MotionReveal>
            <div className="lg:col-span-7">
              <QuickEnquiryForm />
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
