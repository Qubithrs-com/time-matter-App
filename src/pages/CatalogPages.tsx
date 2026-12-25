import { Link, useParams } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { EmiEligibilityWidget } from "@/components/EmiEligibilityWidget";
import { QuickEnquiryForm } from "@/components/QuickEnquiryForm";
import { MotionReveal } from "@/components/MotionReveal";
import { SpotlightCard } from "@/components/SpotlightCard";
import { FINANCIAL_SERVICES, LOAN_PRODUCTS, getLoanProductBySlug } from "@/lib/loan-products";
import { formatInr } from "@/lib/financial-engine";

export function ServicesPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">
        <section className="relative overflow-hidden bg-obsidian py-12 text-white sm:py-16">
          <div className="pointer-events-none absolute -top-24 right-0 h-72 w-72 rounded-full bg-[#e5c158]/10 blur-3xl" />
          <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#e5c158]/30 bg-white/5 px-3 py-1 font-mono text-[11px] text-[#e5c158]">
              PRODUCT CATALOG
            </span>
            <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl lg:text-5xl">
              Financial products and services
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-zinc-400 sm:text-base">
              Core loans use structured multi-step applications, while insurance and credit cards use dedicated referral workflows.
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-ink">Core loan categories</h2>
            <span className="font-mono text-xs text-muted">7 CONFIGURABLE PRODUCTS</span>
          </div>
          <MotionReveal
            staggerSelector=".tm-cat-row"
            className="mt-4 divide-y divide-line rounded-2xl border border-line bg-white shadow-sm"
          >
            {LOAN_PRODUCTS.map((p) => (
              <div
                key={p.id}
                className="tm-cat-row group flex flex-col gap-3 p-5 transition-colors hover:bg-surface sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-3">
                    <h3 className="text-base font-semibold text-ink transition-colors group-hover:text-brand-700">{p.name}</h3>
                    <span className="rounded-md border border-line bg-surface px-2 py-0.5 font-mono text-xs text-muted tabular-nums">
                      {formatInr(p.minAmountInr)} – {formatInr(p.maxAmountInr)}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-muted">{p.description}</p>
                </div>
                <div className="flex shrink-0 items-center gap-4 text-sm font-medium">
                  <Link to={`/loans/${p.slug}`} className="text-muted transition-colors hover:text-ink">Details</Link>
                  <Link
                    to={`/apply?category=${p.category}`}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-obsidian px-3.5 text-xs font-semibold text-[#e5c158] transition-colors hover:bg-[#171a24]"
                  >
                    Apply <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </MotionReveal>

          <h2 className="mt-12 text-lg font-semibold text-ink">Additional services</h2>
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            {FINANCIAL_SERVICES.map((s) => (
              <SpotlightCard key={s.id} className="rounded-2xl border border-line bg-white p-6 shadow-sm">
                <span className="font-mono text-[11px] font-medium text-brand-700">SEPARATE REFERRAL WORKFLOW</span>
                <h3 className="mt-2 text-lg font-semibold text-ink">{s.name}</h3>
                <p className="mt-2 text-sm text-muted">{s.description}</p>
                <Link to={`/services/${s.slug}`} className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-ink transition-colors hover:text-brand-700">
                  Open enquiry workflow <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </SpotlightCard>
            ))}
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}

export function LoanProductPage() {
  const { slug = "personal" } = useParams();
  const product = getLoanProductBySlug(slug);

  if (!product) {
    return (
      <div className="flex min-h-screen flex-col">
        <SiteHeader />
        <main className="mx-auto max-w-3xl flex-1 px-4 py-16 text-center">
          <h1 className="text-2xl font-semibold text-ink">Loan product not found</h1>
          <Link to="/services" className="mt-4 inline-block text-sm font-medium text-brand-700 underline">
            Browse all products
          </Link>
        </main>
        <SiteFooter />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">
        <section className="relative overflow-hidden bg-obsidian py-12 text-white sm:py-16">
          <div className="pointer-events-none absolute -top-24 right-0 h-80 w-80 rounded-full bg-[#e5c158]/10 blur-3xl" />
          <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#e5c158]/30 bg-white/5 px-3 py-1 font-mono text-[11px] text-[#e5c158]">
              {product.category.replaceAll("_", " ")}
            </span>
            <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl lg:text-5xl">{product.name}</h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-zinc-400 sm:text-base">{product.description}</p>
            <div className="mt-6 flex flex-wrap gap-3 text-xs sm:text-sm tabular-nums">
              <div className="tm-glass rounded-lg px-3.5 py-2 text-zinc-200">
                Range: <span className="font-mono text-[#e5c158]">{formatInr(product.minAmountInr)} – {formatInr(product.maxAmountInr)}</span>
              </div>
              <div className="tm-glass rounded-lg px-3.5 py-2 text-zinc-200">
                Tenure: <span className="font-mono text-white">{product.minTenureMonths}–{product.maxTenureMonths} months</span>
              </div>
              <div className="tm-glass rounded-lg px-3.5 py-2 text-zinc-200">
                Indicative rate: <span className="font-mono text-[#10b981]">{product.indicativeRateMin}%–{product.indicativeRateMax}% p.a.</span>
              </div>
            </div>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                to={`/apply?category=${product.category}`}
                className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#e5c158] px-6 text-sm font-semibold text-obsidian transition-all hover:bg-[#d6b248] active:scale-[0.98]"
              >
                Apply for {product.name}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/contact"
                className="inline-flex h-11 items-center rounded-lg border border-white/15 bg-white/5 px-5 text-sm font-medium text-white transition-colors hover:bg-white/10"
              >
                Request callback
              </Link>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
            <SpotlightCard className="rounded-2xl border border-line bg-white p-6 shadow-sm">
              <h2 className="mb-3 text-base font-semibold text-ink">Typical use cases</h2>
              <ul className="space-y-2 text-sm text-muted">
                {product.useCases.map((u) => <li key={u} className="flex gap-2"><span className="text-brand-700">—</span><span>{u}</span></li>)}
              </ul>
            </SpotlightCard>
            <SpotlightCard className="rounded-2xl border border-line bg-white p-6 shadow-sm">
              <h2 className="mb-3 text-base font-semibold text-ink">Eligibility criteria</h2>
              <ul className="space-y-2 text-sm text-muted">
                {product.eligibilityCriteria.map((c) => <li key={c} className="flex gap-2"><span className="text-brand-700">—</span><span>{c}</span></li>)}
              </ul>
            </SpotlightCard>
            <SpotlightCard className="rounded-2xl border border-line bg-white p-6 shadow-sm">
              <h2 className="mb-3 text-base font-semibold text-ink">Required documents</h2>
              <ul className="space-y-2 text-sm text-muted">
                {product.requiredDocuments.map((d) => <li key={d} className="flex gap-2"><span className="text-brand-700">—</span><span>{d}</span></li>)}
              </ul>
            </SpotlightCard>
          </div>

          <div className="mt-12">
            <h2 className="mb-4 text-xl font-semibold text-ink">{product.name} calculator</h2>
            <EmiEligibilityWidget defaultCategory={product.category} />
          </div>

          <div className="mt-12 rounded-2xl border border-line bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-lg font-semibold text-ink">Frequently asked questions</h2>
            <div className="space-y-4">
              {product.faqs.map((f) => (
                <div key={f.question} className="border-b border-line pb-4 last:border-0 last:pb-0">
                  <h3 className="text-sm font-semibold text-ink">{f.question}</h3>
                  <p className="mt-1 text-sm text-muted">{f.answer}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}

export function ServiceEnquiryPage({ slug }: { slug: "insurance" | "credit-cards" }) {
  const svc = FINANCIAL_SERVICES.find((s) => s.slug === slug)!;
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">
        <section className="relative overflow-hidden bg-obsidian py-12 text-white">
          <div className="pointer-events-none absolute -top-24 right-0 h-72 w-72 rounded-full bg-[#e5c158]/10 blur-3xl" />
          <div className="relative mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            <span className="inline-flex rounded-full border border-[#e5c158]/30 bg-white/5 px-3 py-1 font-mono text-[11px] text-[#e5c158]">
              FINANCIAL REFERRAL
            </span>
            <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">{svc.name}</h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-zinc-400">{svc.description}</p>
          </div>
        </section>

        <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="rounded-2xl border border-line bg-white p-6 shadow-sm">
            <ul className="space-y-2 text-sm text-ink">
              {svc.highlights.map((h) => <li key={h} className="flex gap-2"><span className="text-brand-700">—</span><span>{h}</span></li>)}
            </ul>
            <p className="mt-4 text-xs text-muted">{svc.disclaimer}</p>
          </div>
          <div className="mt-8">
            <QuickEnquiryForm
              serviceType={slug === "insurance" ? "INSURANCE" : "CREDIT_CARD"}
              title={`${svc.name} referral enquiry`}
              subtitle="Separate from loan underwriting. No loan documents are requested here."
            />
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

export function CalculatorPage({ mode }: { mode: "EMI" | "ELIGIBILITY" }) {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">
        <section className="relative overflow-hidden bg-obsidian py-12 text-white">
          <div className="pointer-events-none absolute -top-24 right-0 h-72 w-72 rounded-full bg-[#e5c158]/10 blur-3xl" />
          <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <span className="inline-flex rounded-full border border-[#e5c158]/30 bg-white/5 px-3 py-1 font-mono text-[11px] text-[#e5c158]">
              FINANCIAL ENGINE
            </span>
            <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
              {mode === "EMI" ? "EMI calculator" : "Loan eligibility calculator"}
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-zinc-400">
              {mode === "EMI"
                ? "Standard reducing-balance formula with processing fee assumption and monthly amortization schedule."
                : "Explainable FOIR-based estimation configurable by loan category and declared collateral value."}
            </p>
          </div>
        </section>

        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <EmiEligibilityWidget defaultTab={mode} />
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
