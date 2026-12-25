import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Calculator, TrendingUp, ChevronDown, ChevronUp, ArrowRight, ShieldCheck } from "lucide-react";
import { calculateEmi, estimateEligibility, formatInr } from "@/lib/financial-engine";
import { LOAN_PRODUCTS } from "@/lib/loan-products";
import type { LoanCategory } from "@/lib/types";

const QUICK_AMOUNTS = [
  { label: "₹5L", value: 500000 },
  { label: "₹15L", value: 1500000 },
  { label: "₹35L", value: 3500000 },
  { label: "₹75L", value: 7500000 },
];

export function EmiEligibilityWidget({
  defaultCategory = "PERSONAL",
  defaultTab = "EMI",
}: {
  defaultCategory?: LoanCategory;
  defaultTab?: "EMI" | "ELIGIBILITY";
}) {
  const [tab, setTab] = useState<"EMI" | "ELIGIBILITY">(defaultTab);
  const [category, setCategory] = useState<LoanCategory>(defaultCategory);

  const activeProduct = useMemo(
    () => LOAN_PRODUCTS.find((p) => p.category === category) || LOAN_PRODUCTS[0],
    [category]
  );

  const [principal, setPrincipal] = useState(
    defaultCategory === "HOME" ? 3500000 : defaultCategory === "CORPORATE" ? 5000000 : 800000
  );
  const [rate, setRate] = useState(activeProduct.defaultRate);
  const [tenureMonths, setTenureMonths] = useState(defaultCategory === "HOME" ? 240 : 60);
  const [processingFeePct, setProcessingFeePct] = useState(1);
  const [showSchedule, setShowSchedule] = useState(false);

  const [monthlyIncome, setMonthlyIncome] = useState(85000);
  const [existingEmis, setExistingEmis] = useState(10000);
  const [employmentType, setEmploymentType] = useState<
    "SALARIED" | "SELF_EMPLOYED_PROFESSIONAL" | "SELF_EMPLOYED_BUSINESS"
  >("SALARIED");
  const [collateralValue, setCollateralValue] = useState(4500000);

  const emiResult = useMemo(() => {
    try {
      return calculateEmi({
        principal: Math.max(10000, principal),
        annualInterestRatePct: Math.max(0, rate),
        tenureMonths: Math.max(1, tenureMonths),
        processingFeePct: Math.max(0, processingFeePct),
      });
    } catch {
      return null;
    }
  }, [principal, rate, tenureMonths, processingFeePct]);

  const eligibilityResult = useMemo(
    () =>
      estimateEligibility({
        loanCategory: category,
        netMonthlyIncome: monthlyIncome,
        existingMonthlyEmis: existingEmis,
        annualInterestRatePct: rate,
        tenureMonths,
        employmentType,
        collateralValueInr: ["HOME", "MORTGAGE_LAP", "CAR"].includes(category)
          ? collateralValue
          : undefined,
        requestedAmountInr: principal,
      }),
    [category, monthlyIncome, existingEmis, rate, tenureMonths, employmentType, collateralValue, principal]
  );

  function selectCategory(next: LoanCategory) {
    setCategory(next);
    const prod = LOAN_PRODUCTS.find((p) => p.category === next);
    if (!prod) return;
    setRate(prod.defaultRate);
    if (next === "HOME") {
      setPrincipal(3500000);
      setTenureMonths(240);
    } else if (next === "CORPORATE") {
      setPrincipal(5000000);
      setTenureMonths(60);
    } else if (next === "MORTGAGE_LAP") {
      setPrincipal(2500000);
      setTenureMonths(120);
    } else if (next === "UNSECURED_OD") {
      setPrincipal(1000000);
      setTenureMonths(24);
    } else {
      setPrincipal(800000);
      setTenureMonths(60);
    }
  }

  const maxPrincipal = Math.min(activeProduct.maxAmountInr, 20000000);
  const principalFill = Math.round(
    ((Math.min(principal, maxPrincipal) - activeProduct.minAmountInr) /
      Math.max(1, maxPrincipal - activeProduct.minAmountInr)) *
      100
  );
  const rateFill = Math.round((rate / 24) * 100);
  const tenureFill = Math.round(
    ((Math.min(tenureMonths, activeProduct.maxTenureMonths) - activeProduct.minTenureMonths) /
      Math.max(1, activeProduct.maxTenureMonths - activeProduct.minTenureMonths)) *
      100
  );

  const principalShare = emiResult
    ? Math.max(5, Math.min(95, (emiResult.principal / Math.max(1, emiResult.totalRepayment)) * 100))
    : 70;
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const principalStroke = (principalShare / 100) * circumference;

  return (
    <div className="overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-xl shadow-slate-900/5">
      {/* Mode Switch Header */}
      <div className="flex flex-col gap-3 border-b border-slate-200/80 bg-slate-50/70 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-xs">
          <button
            type="button"
            onClick={() => setTab("EMI")}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors sm:text-sm ${
              tab === "EMI"
                ? "bg-brand-900 text-white shadow-xs"
                : "text-muted hover:text-ink"
            }`}
          >
            <Calculator className="h-4 w-4" strokeWidth={1.75} />
            EMI Calculator
          </button>
          <button
            type="button"
            onClick={() => setTab("ELIGIBILITY")}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors sm:text-sm ${
              tab === "ELIGIBILITY"
                ? "bg-brand-900 text-white shadow-xs"
                : "text-muted hover:text-ink"
            }`}
          >
            <TrendingUp className="h-4 w-4" strokeWidth={1.75} />
            Eligibility Engine
          </button>
        </div>

        <div className="flex gap-1.5 overflow-x-auto pb-0.5 sm:pb-0">
          {LOAN_PRODUCTS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => selectCategory(p.category)}
              className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                category === p.category
                  ? "bg-emerald-600 text-white"
                  : "bg-white text-slate-600 ring-1 ring-slate-200 hover:text-brand-900"
              }`}
            >
              {p.shortTitle}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 p-5 sm:p-8 lg:grid-cols-12">
        {/* Input Controls */}
        <div className="space-y-6 lg:col-span-7">
          {tab === "EMI" ? (
            <>
              <div>
                <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                  <label className="text-sm font-semibold text-ink">Loan amount</label>
                  <div className="flex items-center gap-1.5">
                    {QUICK_AMOUNTS.filter((q) => q.value <= maxPrincipal && q.value >= activeProduct.minAmountInr).map((q) => (
                      <button
                        key={q.label}
                        type="button"
                        onClick={() => setPrincipal(q.value)}
                        className={`rounded-md px-2 py-0.5 text-[11px] font-semibold transition-colors ${
                          principal === q.value
                            ? "bg-brand-900 text-white"
                            : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                        }`}
                      >
                        {q.label}
                      </button>
                    ))}
                    <span className="ml-1 rounded-lg bg-brand-50 px-3 py-1 text-base font-bold text-brand-900 tabular-nums">
                      {formatInr(principal)}
                    </span>
                  </div>
                </div>
                <input
                  type="range"
                  className="tm-slider"
                  style={{
                    background: `linear-gradient(to right, #0b1b36 ${principalFill}%, #e2e8f0 ${principalFill}%)`,
                  }}
                  min={activeProduct.minAmountInr}
                  max={maxPrincipal}
                  step={50000}
                  value={Math.min(principal, maxPrincipal)}
                  onChange={(e) => setPrincipal(Number(e.target.value))}
                />
                <div className="mt-1.5 flex justify-between text-[11px] font-medium text-muted tabular-nums">
                  <span>{formatInr(activeProduct.minAmountInr)}</span>
                  <span>{formatInr(maxPrincipal)}</span>
                </div>
              </div>

              <div>
                <div className="mb-2.5 flex items-center justify-between">
                  <label className="text-sm font-semibold text-ink">Interest rate (p.a.)</label>
                  <span className="rounded-lg bg-brand-50 px-3 py-1 text-base font-bold text-brand-900 tabular-nums">
                    {rate.toFixed(2)}%
                  </span>
                </div>
                <input
                  type="range"
                  className="tm-slider"
                  style={{
                    background: `linear-gradient(to right, #0b1b36 ${rateFill}%, #e2e8f0 ${rateFill}%)`,
                  }}
                  min={0}
                  max={24}
                  step={0.25}
                  value={rate}
                  onChange={(e) => setRate(Number(e.target.value))}
                />
                <div className="mt-1.5 flex justify-between text-[11px] font-medium text-muted">
                  <span>0%</span>
                  <span>24%</span>
                </div>
              </div>

              <div>
                <div className="mb-2.5 flex items-center justify-between">
                  <label className="text-sm font-semibold text-ink">Loan tenure</label>
                  <span className="rounded-lg bg-brand-50 px-3 py-1 text-base font-bold text-brand-900 tabular-nums">
                    {tenureMonths} mos ({(tenureMonths / 12).toFixed(1)} yrs)
                  </span>
                </div>
                <input
                  type="range"
                  className="tm-slider"
                  style={{
                    background: `linear-gradient(to right, #0b1b36 ${tenureFill}%, #e2e8f0 ${tenureFill}%)`,
                  }}
                  min={activeProduct.minTenureMonths}
                  max={activeProduct.maxTenureMonths}
                  step={6}
                  value={Math.min(tenureMonths, activeProduct.maxTenureMonths)}
                  onChange={(e) => setTenureMonths(Number(e.target.value))}
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
                <span className="text-xs font-semibold text-slate-700">Processing fee assumption</span>
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    className="tm-slider w-28 sm:w-36"
                    style={{
                      background: `linear-gradient(to right, #059669 ${(processingFeePct / 4) * 100}%, #e2e8f0 ${(processingFeePct / 4) * 100}%)`,
                    }}
                    min={0}
                    max={4}
                    step={0.25}
                    value={processingFeePct}
                    onChange={(e) => setProcessingFeePct(Number(e.target.value))}
                  />
                  <span className="w-12 text-right text-sm font-bold text-trust-700 tabular-nums">
                    {processingFeePct.toFixed(1)}%
                  </span>
                </div>
              </div>
            </>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">Net monthly income (₹)</label>
                <input
                  type="number"
                  min={0}
                  value={monthlyIncome}
                  onChange={(e) => setMonthlyIncome(Number(e.target.value))}
                  className="h-12 w-full rounded-xl border border-slate-200 bg-surface px-4 text-sm font-semibold tabular-nums focus:bg-white"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">Existing EMIs (₹)</label>
                <input
                  type="number"
                  min={0}
                  value={existingEmis}
                  onChange={(e) => setExistingEmis(Number(e.target.value))}
                  className="h-12 w-full rounded-xl border border-slate-200 bg-surface px-4 text-sm font-semibold tabular-nums focus:bg-white"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">Employment profile</label>
                <select
                  value={employmentType}
                  onChange={(e) =>
                    setEmploymentType(
                      e.target.value as
                        | "SALARIED"
                        | "SELF_EMPLOYED_PROFESSIONAL"
                        | "SELF_EMPLOYED_BUSINESS"
                    )
                  }
                  className="h-12 w-full rounded-xl border border-slate-200 bg-surface px-3 text-sm font-medium focus:bg-white"
                >
                  <option value="SALARIED">Salaried</option>
                  <option value="SELF_EMPLOYED_PROFESSIONAL">Self-employed professional</option>
                  <option value="SELF_EMPLOYED_BUSINESS">Self-employed business</option>
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">Tenure (months)</label>
                <input
                  type="number"
                  min={6}
                  max={activeProduct.maxTenureMonths}
                  value={tenureMonths}
                  onChange={(e) => setTenureMonths(Number(e.target.value))}
                  className="h-12 w-full rounded-xl border border-slate-200 bg-surface px-4 text-sm font-semibold tabular-nums focus:bg-white"
                />
              </div>
              {["HOME", "MORTGAGE_LAP", "CAR"].includes(category) && (
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Declared property or vehicle value (₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={collateralValue}
                    onChange={(e) => setCollateralValue(Number(e.target.value))}
                    className="h-12 w-full rounded-xl border border-slate-200 bg-surface px-4 text-sm font-semibold tabular-nums focus:bg-white"
                  />
                </div>
              )}
            </div>
          )}
        </div>

        {/* High-Impact Result Console with Donut Chart */}
        <div className="relative overflow-hidden rounded-2xl bg-brand-950 p-6 text-white lg:col-span-5">
          {tab === "EMI" && emiResult ? (
            <div className="space-y-5">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <div className="text-xs font-medium text-emerald-400">Estimated monthly EMI</div>
                  <div className="mt-1 text-3xl font-bold tracking-tight tabular-nums sm:text-4xl">
                    {formatInr(emiResult.monthlyEmi)}
                  </div>
                </div>
                <svg className="h-24 w-24 shrink-0 -rotate-90" viewBox="0 0 124 124" aria-hidden="true">
                  <circle cx="62" cy="62" r={radius} fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="12" />
                  <circle
                    cx="62"
                    cy="62"
                    r={radius}
                    fill="none"
                    stroke="#f59e0b"
                    strokeWidth="12"
                    strokeDasharray={circumference}
                    strokeDashoffset="0"
                  />
                  <circle
                    cx="62"
                    cy="62"
                    r={radius}
                    fill="none"
                    stroke="#10b981"
                    strokeWidth="12"
                    strokeLinecap="round"
                    strokeDasharray={`${principalStroke} ${circumference}`}
                    strokeDashoffset="0"
                  />
                </svg>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-xl bg-white/5 p-3">
                  <div className="flex items-center gap-1.5 text-slate-300">
                    <span className="h-2 w-2 rounded-full bg-emerald-400" />
                    Principal
                  </div>
                  <div className="mt-1 text-sm font-bold tabular-nums">{formatInr(emiResult.principal)}</div>
                </div>
                <div className="rounded-xl bg-white/5 p-3">
                  <div className="flex items-center gap-1.5 text-slate-300">
                    <span className="h-2 w-2 rounded-full bg-amber-400" />
                    Total interest
                  </div>
                  <div className="mt-1 text-sm font-bold tabular-nums">{formatInr(emiResult.totalInterest)}</div>
                </div>
              </div>

              <div className="space-y-2 border-t border-white/10 pt-3 text-xs tabular-nums">
                <div className="flex justify-between text-slate-300">
                  <span>Processing fee (est.)</span>
                  <span className="font-semibold text-white">{formatInr(emiResult.processingFee)}</span>
                </div>
                <div className="flex justify-between text-sm font-bold">
                  <span>Total repayment</span>
                  <span className="text-emerald-400">{formatInr(emiResult.totalRepayment)}</span>
                </div>
              </div>

              <Link
                to={`/apply?category=${category}&amount=${principal}&tenure=${tenureMonths}`}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 text-sm font-bold text-slate-950 transition-colors hover:bg-emerald-400"
              >
                Apply for {activeProduct.shortTitle} Loan
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ) : (
            <div className="space-y-5">
              <div>
                <div className="flex items-center justify-between text-xs font-medium text-emerald-400">
                  <span>Indicative eligible amount</span>
                  <span className="rounded-md bg-white/10 px-2 py-0.5 text-[11px] text-slate-200">
                    {eligibilityResult.policyVersion}
                  </span>
                </div>
                <div className="mt-1.5 text-3xl font-bold tracking-tight tabular-nums sm:text-4xl">
                  {formatInr(eligibilityResult.estimatedEligibleAmount)}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 text-xs tabular-nums">
                <div className="rounded-xl bg-white/5 p-3">
                  <div className="text-slate-300">Max affordable EMI</div>
                  <div className="mt-1 text-sm font-bold">{formatInr(eligibilityResult.maxAffordableEmi)}</div>
                </div>
                <div className="rounded-xl bg-white/5 p-3">
                  <div className="text-slate-300">FOIR / Band</div>
                  <div className="mt-1 text-sm font-bold text-emerald-400">
                    {eligibilityResult.appliedFoirPct}% · {eligibilityResult.affordabilityBand}
                  </div>
                </div>
              </div>
              <p className="text-xs leading-relaxed text-slate-300">
                {eligibilityResult.reasons[0]}
              </p>
              <Link
                to={`/apply?category=${category}&amount=${Math.max(50000, eligibilityResult.estimatedEligibleAmount)}&tenure=${tenureMonths}`}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 text-sm font-bold text-slate-950 transition-colors hover:bg-emerald-400"
              >
                Continue to application
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Footer Strip */}
      <div className="flex flex-col gap-2 border-t border-slate-200/80 bg-slate-50 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p className="flex items-center gap-2 text-xs text-muted">
          <ShieldCheck className="h-4 w-4 shrink-0 text-trust-600" />
          Indicative estimate only. Final pricing, APR, and sanction depend on the regulated lender.
        </p>
        {tab === "EMI" && emiResult && (
          <button
            type="button"
            onClick={() => setShowSchedule((v) => !v)}
            className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-brand-900 hover:underline"
          >
            {showSchedule ? "Hide amortization schedule" : "View amortization schedule"}
            {showSchedule ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
          </button>
        )}
      </div>

      {showSchedule && tab === "EMI" && emiResult && (
        <div className="border-t border-slate-200 bg-white p-4 sm:p-6">
          <div className="max-h-64 overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full min-w-[520px] text-left text-xs tabular-nums">
              <thead className="sticky top-0 bg-slate-50 text-slate-700">
                <tr>
                  <th className="px-3.5 py-2.5 font-semibold">Month</th>
                  <th className="px-3.5 py-2.5 font-semibold">Opening</th>
                  <th className="px-3.5 py-2.5 font-semibold">EMI</th>
                  <th className="px-3.5 py-2.5 font-semibold">Principal</th>
                  <th className="px-3.5 py-2.5 font-semibold">Interest</th>
                  <th className="px-3.5 py-2.5 font-semibold">Closing</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {emiResult.amortizationSchedule.slice(0, 24).map((r) => (
                  <tr key={r.month} className="hover:bg-slate-50">
                    <td className="px-3.5 py-2 font-medium">{r.month}</td>
                    <td className="px-3.5 py-2">{formatInr(r.openingBalance)}</td>
                    <td className="px-3.5 py-2 font-semibold">{formatInr(r.emi)}</td>
                    <td className="px-3.5 py-2 text-trust-700">{formatInr(r.principalComponent)}</td>
                    <td className="px-3.5 py-2 text-amber-700">{formatInr(r.interestComponent)}</td>
                    <td className="px-3.5 py-2">{formatInr(r.closingBalance)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
