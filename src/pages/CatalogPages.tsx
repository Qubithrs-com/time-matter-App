import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { OriginButton } from "@/components/ui/origin-button";
import { ColorFillCard } from "@/components/ui/color-fill-card";
import { BrexArrowLink } from "@/components/ui/brex-elements";
import { CARD_DARK_TO_LIGHT, CARD_SURFACE_LIGHT } from "@/lib/card-presets";
import { ORIGIN_BTN_DARK_GHOST, ORIGIN_BTN_OBSIDIAN, ORIGIN_BTN_SIGNAL } from "@/lib/button-presets";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { EmiEligibilityWidget } from "@/components/EmiEligibilityWidget";
import { QuickEnquiryForm } from "@/components/QuickEnquiryForm";
import { MotionReveal } from "@/components/MotionReveal";
import { FINANCIAL_SERVICES, LOAN_PRODUCTS, getLoanProductBySlug } from "@/lib/loan-products";
import { formatInr } from "@/lib/financial-engine";

export function ServicesPage() {
  const navigate = useNavigate();
  return (
    <div className="flex min-h-screen flex-col bg-transparent text-[#fcfcfd]">
      <SiteHeader />
      <main className="min-h-[calc(100dvh-66px)] flex-1">
        <section className="relative overflow-hidden border-b border-white/10 bg-[rgba(10,10,10,0.48)] py-12 text-white backdrop-blur-xs sm:py-16">
          <div className="pointer-events-none absolute -top-24 right-0 h-72 w-72 rounded-full bg-[#ff3d00]/12 blur-3xl" />
          <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#ff3d00]/35 bg-white/5 px-3 py-1 font-mono text-[11px] text-[#ff6b18]">
              PRODUCT CATALOG
            </span>
            <h1 className="mt-4 text-3xl font-semibold tracking-tight text-[#fcfcfd] sm:text-4xl lg:text-5xl">
              Financial products and services
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#b9bbc6] sm:text-base">
              Core loans use structured multi-step applications, while insurance and credit cards use dedicated referral workflows.
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-[#fcfcfd]">Core loan categories</h2>
            <span className="font-mono text-xs text-[#c7cad4]">7 CONFIGURABLE PRODUCTS</span>
          </div>
          <MotionReveal staggerSelector=".tm-cat-row" className="mt-4">
            <ColorFillCard
              {...CARD_SURFACE_LIGHT}
              className="rounded-xl p-0 cursor-default select-text"
            >
              <div className="divide-y divide-[rgba(66,87,138,0.12)]">
                {LOAN_PRODUCTS.map((p) => (
                  <div
                    key={p.id}
                    className="tm-cat-row group flex flex-col gap-3 p-5 transition-colors hover:bg-[#f3f3f7] sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-3">
                        <h3 className="text-base font-semibold text-[#15191e] transition-colors group-hover:text-[#ff3d00]">{p.name}</h3>
                        <span className="rounded-md border border-[rgba(66,87,138,0.15)] bg-[#f3f3f7] px-2 py-0.5 font-mono text-xs text-[#60646c] tabular-nums">
                          {formatInr(p.minAmountInr)} – {formatInr(p.maxAmountInr)}
                        </span>
                      </div>
                      <p className="mt-1 text-sm text-[#60646c]">{p.description}</p>
                    </div>
                    <div className="flex shrink-0 items-center gap-4 text-sm font-medium">
                      <Link to={`/loans/${p.slug}`} className="text-[#60646c] transition-colors hover:text-[#15191e]">Details</Link>
                      <OriginButton
                        type="button"
                        onClick={() => navigate(`/apply?category=${p.category}`)}
                        className={`h-9 rounded-lg px-3.5 text-xs font-semibold ${ORIGIN_BTN_OBSIDIAN}`}
                      >
                        Apply <ArrowRight className="h-3.5 w-3.5" />
                      </OriginButton>
                    </div>
                  </div>
                ))}
              </div>
            </ColorFillCard>
          </MotionReveal>

          <h2 className="mt-12 text-lg font-semibold text-[#fcfcfd]">Additional services</h2>
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            {FINANCIAL_SERVICES.map((s) => (
              <ColorFillCard
                key={s.id}
                {...CARD_DARK_TO_LIGHT}
                origin="bottom-left"
                className="rounded-xl p-6"
              >
                <span className="font-mono text-[11px] font-medium text-[#ff3d00]">SEPARATE REFERRAL WORKFLOW</span>
                <h3 className="mt-2 text-lg font-semibold">{s.name}</h3>
                <p className="mt-2 text-sm opacity-75">{s.description}</p>
                <div className="mt-4">
                  <BrexArrowLink to={`/services/${s.slug}`} className="font-semibold">
                    Open enquiry workflow
                  </BrexArrowLink>
                </div>
              </ColorFillCard>
            ))}
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}

export function LoanProductPage() {
  const navigate = useNavigate();
  const { slug = "personal" } = useParams();
  const product = getLoanProductBySlug(slug);

  if (!product) {
    return (
      <div className="flex min-h-screen flex-col bg-transparent text-[#fcfcfd]">
        <SiteHeader />
        <main className="mx-auto min-h-[calc(100dvh-66px)] w-full max-w-3xl flex-1 px-4 py-16 text-center">
          <h1 className="text-2xl font-semibold text-[#fcfcfd]">Loan product not found</h1>
          <Link to="/services" className="mt-4 inline-block text-sm font-medium text-[#ff6b18] underline">
            Browse all products
          </Link>
        </main>
        <SiteFooter />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-transparent text-[#fcfcfd]">
      <SiteHeader />
      <main className="min-h-[calc(100dvh-66px)] flex-1">
        <section className="relative overflow-hidden border-b border-white/10 bg-[rgba(10,10,10,0.48)] py-12 text-white backdrop-blur-xs sm:py-16">
          <div className="pointer-events-none absolute -top-24 right-0 h-80 w-80 rounded-full bg-[#ff3d00]/12 blur-3xl" />
          <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#ff3d00]/35 bg-white/5 px-3 py-1 font-mono text-[11px] text-[#ff6b18]">
              {product.category.replaceAll("_", " ")}
            </span>
            <h1 className="mt-4 text-3xl font-semibold tracking-tight text-[#fcfcfd] sm:text-4xl lg:text-5xl">{product.name}</h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#b9bbc6] sm:text-base">{product.description}</p>
            <div className="mt-6 flex flex-wrap gap-3 text-xs sm:text-sm tabular-nums">
              <ColorFillCard {...CARD_DARK_TO_LIGHT} duration={700} lift={-2} className="rounded-lg px-3.5 py-2">
                <span>Range: <span className="font-mono text-[#ff3d00]">{formatInr(product.minAmountInr)} – {formatInr(product.maxAmountInr)}</span></span>
              </ColorFillCard>
              <ColorFillCard {...CARD_DARK_TO_LIGHT} duration={700} lift={-2} className="rounded-lg px-3.5 py-2">
                <span>Tenure: <span className="font-mono">{product.minTenureMonths}–{product.maxTenureMonths} months</span></span>
              </ColorFillCard>
              <ColorFillCard {...CARD_DARK_TO_LIGHT} duration={700} lift={-2} className="rounded-lg px-3.5 py-2">
                <span>Indicative rate: <span className="font-mono text-emerald-500">{product.indicativeRateMin}%–{product.indicativeRateMax}% p.a.</span></span>
              </ColorFillCard>
            </div>
            <div className="mt-7 flex flex-wrap gap-3">
              <OriginButton
                type="button"
                onClick={() => navigate(`/apply?category=${product.category}`)}
                className={`h-11 rounded-[10px] px-6 text-sm font-semibold ${ORIGIN_BTN_SIGNAL}`}
              >
                Apply for {product.name}
                <ArrowRight className="h-4 w-4" />
              </OriginButton>
              <OriginButton
                type="button"
                onClick={() => navigate("/contact")}
                className={`h-11 rounded-[10px] px-5 text-sm font-medium ${ORIGIN_BTN_DARK_GHOST}`}
              >
                Request callback
              </OriginButton>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
            <ColorFillCard {...CARD_DARK_TO_LIGHT} origin="bottom-left" className="rounded-xl p-6">
              <h2 className="mb-3 text-base font-semibold">Typical use cases</h2>
              <ul className="space-y-2 text-sm opacity-80">
                {product.useCases.map((u) => <li key={u} className="flex gap-2"><span className="text-[#ff3d00]">—</span><span>{u}</span></li>)}
              </ul>
            </ColorFillCard>
            <ColorFillCard {...CARD_DARK_TO_LIGHT} origin="center" className="rounded-xl p-6">
              <h2 className="mb-3 text-base font-semibold">Eligibility criteria</h2>
              <ul className="space-y-2 text-sm opacity-80">
                {product.eligibilityCriteria.map((c) => <li key={c} className="flex gap-2"><span className="text-[#ff3d00]">—</span><span>{c}</span></li>)}
              </ul>
            </ColorFillCard>
            <ColorFillCard {...CARD_DARK_TO_LIGHT} origin="bottom-right" className="rounded-xl p-6">
              <h2 className="mb-3 text-base font-semibold">Required documents</h2>
              <ul className="space-y-2 text-sm opacity-80">
                {product.requiredDocuments.map((d) => <li key={d} className="flex gap-2"><span className="text-[#ff3d00]">—</span><span>{d}</span></li>)}
              </ul>
            </ColorFillCard>
          </div>

          <div className="mt-12">
            <h2 className="mb-4 text-xl font-semibold text-[#fcfcfd]">{product.name} calculator</h2>
            <EmiEligibilityWidget defaultCategory={product.category} />
          </div>

          <ColorFillCard {...CARD_DARK_TO_LIGHT} origin="bottom-left" className="mt-12 rounded-xl p-6">
            <h2 className="mb-4 text-lg font-semibold">Frequently asked questions</h2>
            <div className="space-y-4">
              {product.faqs.map((f) => (
                <div key={f.question} className="border-b border-current/10 pb-4 last:border-0 last:pb-0">
                  <h3 className="text-sm font-semibold">{f.question}</h3>
                  <p className="mt-1 text-sm opacity-75">{f.answer}</p>
                </div>
              ))}
            </div>
          </ColorFillCard>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}

export function ServiceEnquiryPage({ slug }: { slug: "insurance" | "credit-cards" }) {
  const svc = FINANCIAL_SERVICES.find((s) => s.slug === slug)!;
  return (
    <div className="flex min-h-screen flex-col bg-transparent text-[#fcfcfd]">
      <SiteHeader />
      <main className="min-h-[calc(100dvh-66px)] flex-1">
        <section className="relative overflow-hidden border-b border-white/10 bg-[rgba(10,10,10,0.48)] py-12 text-white backdrop-blur-xs">
          <div className="pointer-events-none absolute -top-24 right-0 h-72 w-72 rounded-full bg-[#ff3d00]/12 blur-3xl" />
          <div className="relative mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            <span className="inline-flex rounded-full border border-[#ff3d00]/35 bg-white/5 px-3 py-1 font-mono text-[11px] text-[#ff6b18]">
              FINANCIAL REFERRAL
            </span>
            <h1 className="mt-4 text-3xl font-semibold tracking-tight text-[#fcfcfd] sm:text-4xl">{svc.name}</h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#b9bbc6]">{svc.description}</p>
          </div>
        </section>

        <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
          <ColorFillCard {...CARD_DARK_TO_LIGHT} origin="bottom-left" className="rounded-xl p-6">
            <ul className="space-y-2 text-sm">
              {svc.highlights.map((h) => <li key={h} className="flex gap-2"><span className="text-[#ff3d00]">—</span><span>{h}</span></li>)}
            </ul>
            <p className="mt-4 text-xs opacity-70">{svc.disclaimer}</p>
          </ColorFillCard>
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
    <div className="flex min-h-screen flex-col bg-transparent text-[#fcfcfd]">
      <SiteHeader />
      <main className="min-h-[calc(100dvh-66px)] flex-1">
        <section className="relative overflow-hidden border-b border-white/10 bg-[rgba(10,10,10,0.48)] py-12 text-white backdrop-blur-xs">
          <div className="pointer-events-none absolute -top-24 right-0 h-72 w-72 rounded-full bg-[#ff3d00]/12 blur-3xl" />
          <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <span className="inline-flex rounded-full border border-[#ff3d00]/35 bg-white/5 px-3 py-1 font-mono text-[11px] text-[#ff6b18]">
              FINANCIAL ENGINE
            </span>
            <h1 className="mt-4 text-3xl font-semibold tracking-tight text-[#fcfcfd] sm:text-4xl">
              {mode === "EMI" ? "EMI calculator" : "Loan eligibility calculator"}
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-[#b9bbc6]">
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
