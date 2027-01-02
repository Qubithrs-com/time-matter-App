import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Calculator, TrendingUp, ChevronDown, ChevronUp, ArrowRight, ShieldCheck } from "lucide-react";
import { OriginButton } from "@/components/ui/origin-button";
import { ColorFillCard } from "@/components/ui/color-fill-card";
import { BrexUnderlineTabs } from "@/components/ui/brex-elements";
import { CARD_DARK_GLASS, CARD_SURFACE_LIGHT } from "@/lib/card-presets";
import {
  ORIGIN_BTN_LIGHT_MUTED,
  ORIGIN_BTN_OBSIDIAN,
  ORIGIN_BTN_SIGNAL,
} from "@/lib/button-presets";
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
  const navigate = useNavigate();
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
  const [showAllMonths, setShowAllMonths] = useState(false);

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
    <ColorFillCard
      {...CARD_SURFACE_LIGHT}
      className="overflow-hidden rounded-[22px] p-0 cursor-default select-text"
    >
      {/* Mode Switch Header (Underline Tabs + Category Pills) */}
      <div className="flex flex-col gap-3 border-b border-white/10 bg-white/[0.03] px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <BrexUnderlineTabs
          dark
          active={tab}
          onChange={setTab}
          items={[
            {
              id: "EMI",
              label: (
                <>
                  <Calculator className="h-3.5 w-3.5" strokeWidth={1.75} />
                  EMI Calculator
                </>
              ),
            },
            {
              id: "ELIGIBILITY",
              label: (
                <>
                  <TrendingUp className="h-3.5 w-3.5" strokeWidth={1.75} />
                  Eligibility Engine
                </>
              ),
            },
          ]}
        />

        <div className="flex gap-1.5 overflow-x-auto pb-0.5 sm:pb-0">
          {LOAN_PRODUCTS.map((p) => (
            <OriginButton
              key={p.id}
              type="button"
              onClick={() => selectCategory(p.category)}
              className={`h-8 shrink-0 rounded-full px-3 text-xs font-semibold ${
                category === p.category
                  ? ORIGIN_BTN_SIGNAL
                  : "[--ic-card:rgba(255,255,255,0.05)] [--ic-card-foreground:#d1d5db] [--ic-border:rgba(255,255,255,0.14)] [--ic-foreground:#ff6b18] [--ic-background:#ffffff]"
              }`}
            >
              {p.shortTitle}
            </OriginButton>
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
                  <label className="text-sm font-semibold text-[#fcfcfd]">Loan amount</label>
                  <div className="flex items-center gap-1.5">
                    {QUICK_AMOUNTS.filter((q) => q.value <= maxPrincipal && q.value >= activeProduct.minAmountInr).map((q) => (
                      <OriginButton
                        key={q.label}
                        type="button"
                        onClick={() => setPrincipal(q.value)}
                        className={`h-7 rounded-md px-2.5 text-[11px] font-semibold ${
                          principal === q.value ? ORIGIN_BTN_SIGNAL : ORIGIN_BTN_LIGHT_MUTED
                        }`}
                      >
                        {q.label}
                      </OriginButton>
                    ))}
                    <span className="ml-1 rounded-lg border border-[#ff3d00]/30 bg-[#ff3d00]/12 px-3 py-1 text-base font-bold text-[#ff8b66] tabular-nums">
                      {formatInr(principal)}
                    </span>
                  </div>
                </div>
                <input
                  type="range"
                  aria-label="Loan amount"
                  className="tm-slider"
                  style={{
                    background: `linear-gradient(to right, #ff3d00 ${principalFill}%, rgba(255,255,255,0.16) ${principalFill}%)`,
                  }}
                  min={activeProduct.minAmountInr}
                  max={maxPrincipal}
                  step={50000}
                  value={Math.min(principal, maxPrincipal)}
                  onChange={(e) => setPrincipal(Number(e.target.value))}
                />
                <div className="mt-1.5 flex justify-between text-[11px] font-medium text-[#8b8d98] tabular-nums">
                  <span>{formatInr(activeProduct.minAmountInr)}</span>
                  <span>{formatInr(maxPrincipal)}</span>
                </div>
              </div>

              <div>
                <div className="mb-2.5 flex items-center justify-between">
                  <label className="text-sm font-semibold text-[#fcfcfd]">Interest rate (p.a.)</label>
                  <span className="rounded-lg border border-[#ff3d00]/30 bg-[#ff3d00]/12 px-3 py-1 text-base font-bold text-[#ff8b66] tabular-nums">
                    {rate.toFixed(2)}%
                  </span>
                </div>
                <input
                  type="range"
                  aria-label="Annual interest rate percentage"
                  className="tm-slider"
                  style={{
                    background: `linear-gradient(to right, #ff3d00 ${rateFill}%, rgba(255,255,255,0.16) ${rateFill}%)`,
                  }}
                  min={0}
                  max={24}
                  step={0.25}
                  value={rate}
                  onChange={(e) => setRate(Number(e.target.value))}
                />
                <div className="mt-1.5 flex justify-between text-[11px] font-medium text-[#8b8d98]">
                  <span>0%</span>
                  <span>24%</span>
                </div>
              </div>

              <div>
                <div className="mb-2.5 flex items-center justify-between">
                  <label className="text-sm font-semibold text-[#fcfcfd]">Loan tenure</label>
                  <span className="rounded-lg border border-[#ff3d00]/30 bg-[#ff3d00]/12 px-3 py-1 text-base font-bold text-[#ff8b66] tabular-nums">
                    {tenureMonths} mos ({(tenureMonths / 12).toFixed(1)} yrs)
                  </span>
                </div>
                <input
                  type="range"
                  aria-label="Loan tenure in months"
                  className="tm-slider"
                  style={{
                    background: `linear-gradient(to right, #ff3d00 ${tenureFill}%, rgba(255,255,255,0.16) ${tenureFill}%)`,
                  }}
                  min={activeProduct.minTenureMonths}
                  max={activeProduct.maxTenureMonths}
                  step={6}
                  value={Math.min(tenureMonths, activeProduct.maxTenureMonths)}
                  onChange={(e) => setTenureMonths(Number(e.target.value))}
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/12 bg-white/[0.04] px-4 py-3">
                <span className="text-xs font-semibold text-[#fcfcfd]">Processing fee assumption</span>
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    aria-label="Processing fee percentage"
                    className="tm-slider w-28 sm:w-36"
                    style={{
                      background: `linear-gradient(to right, #ff3d00 ${(processingFeePct / 4) * 100}%, rgba(255,255,255,0.16) ${(processingFeePct / 4) * 100}%)`,
                    }}
                    min={0}
                    max={4}
                    step={0.25}
                    value={processingFeePct}
                    onChange={(e) => setProcessingFeePct(Number(e.target.value))}
                  />
                  <span className="w-12 text-right text-sm font-bold text-[#ff8b66] tabular-nums">
                    {processingFeePct.toFixed(1)}%
                  </span>
                </div>
              </div>
            </>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#d1d5db]">Net monthly income (₹)</label>
                <input
                  type="number"
                  min={0}
                  value={monthlyIncome}
                  onChange={(e) => setMonthlyIncome(Number(e.target.value))}
                  className="h-11 w-full rounded-xl border border-white/15 bg-white/[0.04] px-4 text-sm font-semibold text-[#fcfcfd] tabular-nums transition-colors focus:border-[#ff3d00] focus:bg-white/[0.07] focus:outline-none focus:ring-1 focus:ring-[#ff3d00]"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#d1d5db]">Existing EMIs (₹)</label>
                <input
                  type="number"
                  min={0}
                  value={existingEmis}
                  onChange={(e) => setExistingEmis(Number(e.target.value))}
                  className="h-11 w-full rounded-xl border border-white/15 bg-white/[0.04] px-4 text-sm font-semibold text-[#fcfcfd] tabular-nums transition-colors focus:border-[#ff3d00] focus:bg-white/[0.07] focus:outline-none focus:ring-1 focus:ring-[#ff3d00]"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#d1d5db]">Employment profile</label>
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
                  className="h-11 w-full rounded-xl border border-white/15 bg-white/[0.04] px-3 text-sm font-medium text-[#fcfcfd] transition-colors focus:border-[#ff3d00] focus:bg-white/[0.07] focus:outline-none focus:ring-1 focus:ring-[#ff3d00]"
                >
                  <option value="SALARIED" className="bg-[#101218] text-[#fcfcfd]">Salaried</option>
                  <option value="SELF_EMPLOYED_PROFESSIONAL" className="bg-[#101218] text-[#fcfcfd]">Self-employed professional</option>
                  <option value="SELF_EMPLOYED_BUSINESS" className="bg-[#101218] text-[#fcfcfd]">Self-employed business</option>
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#d1d5db]">Tenure (months)</label>
                <input
                  type="number"
                  min={6}
                  max={activeProduct.maxTenureMonths}
                  value={tenureMonths}
                  onChange={(e) => setTenureMonths(Number(e.target.value))}
                  className="h-11 w-full rounded-xl border border-white/15 bg-white/[0.04] px-4 text-sm font-semibold text-[#fcfcfd] tabular-nums transition-colors focus:border-[#ff3d00] focus:bg-white/[0.07] focus:outline-none focus:ring-1 focus:ring-[#ff3d00]"
                />
              </div>
              {["HOME", "MORTGAGE_LAP", "CAR"].includes(category) && (
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-semibold text-[#d1d5db]">
                    Declared property or vehicle value (₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={collateralValue}
                    onChange={(e) => setCollateralValue(Number(e.target.value))}
                    className="h-11 w-full rounded-xl border border-white/15 bg-white/[0.04] px-4 text-sm font-semibold text-[#fcfcfd] tabular-nums transition-colors focus:border-[#ff3d00] focus:bg-white/[0.07] focus:outline-none focus:ring-1 focus:ring-[#ff3d00]"
                  />
                </div>
              )}
            </div>
          )}
        </div>

        {/* Midnight Obsidian Result Console with Brex Metric Typography */}
        <ColorFillCard
          {...CARD_DARK_GLASS}
          origin="mouse"
          className="relative overflow-hidden rounded-xl p-6 text-white lg:col-span-5 cursor-default select-text"
        >
          {tab === "EMI" && emiResult ? (
            <div className="space-y-5">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <div className="text-xs font-medium text-[#8b8d98]">Estimated monthly EMI</div>
                  <div className="mt-1 text-3xl font-semibold tracking-tight text-[#ff3d00] tabular-nums sm:text-4xl">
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
                    stroke="#ff3d00"
                    strokeWidth="12"
                    strokeDasharray={circumference}
                    strokeDashoffset="0"
                  />
                  <circle
                    cx="62"
                    cy="62"
                    r={radius}
                    fill="none"
                    stroke="#006ef5"
                    strokeWidth="12"
                    strokeLinecap="round"
                    strokeDasharray={`${principalStroke} ${circumference}`}
                    strokeDashoffset="0"
                  />
                </svg>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <ColorFillCard
                  baseColor="rgba(255,255,255,0.06)"
                  fillColor="rgba(255,255,255,0.12)"
                  textColor="#fcfcfd"
                  fillTextColor="#ffffff"
                  borderColor="rgba(255,255,255,0.08)"
                  fillBorderColor="rgba(255,60,0,0.45)"
                  duration={650}
                  lift={-2}
                  className="rounded-xl p-3 cursor-default select-text"
                >
                  <div className="flex items-center gap-1.5 text-[#b9bbc6]">
                    <span className="h-2 w-2 rounded-full bg-[#006ef5]" />
                    Principal
                  </div>
                  <div className="mt-1 text-sm font-bold tabular-nums">{formatInr(emiResult.principal)}</div>
                </ColorFillCard>
                <ColorFillCard
                  baseColor="rgba(255,255,255,0.06)"
                  fillColor="rgba(255,255,255,0.12)"
                  textColor="#fcfcfd"
                  fillTextColor="#ffffff"
                  borderColor="rgba(255,255,255,0.08)"
                  fillBorderColor="rgba(255,60,0,0.45)"
                  duration={650}
                  lift={-2}
                  className="rounded-xl p-3 cursor-default select-text"
                >
                  <div className="flex items-center gap-1.5 text-[#b9bbc6]">
                    <span className="h-2 w-2 rounded-full bg-[#ff3d00]" />
                    Total interest
                  </div>
                  <div className="mt-1 text-sm font-bold tabular-nums">{formatInr(emiResult.totalInterest)}</div>
                </ColorFillCard>
              </div>

              <div className="space-y-2 border-t border-white/10 pt-3 text-xs tabular-nums">
                <div className="flex justify-between text-[#b9bbc6]">
                  <span>Processing fee (est.)</span>
                  <span className="font-semibold text-white">{formatInr(emiResult.processingFee)}</span>
                </div>
                <div className="flex justify-between text-sm font-bold">
                  <span>Total repayment</span>
                  <span className="text-[#ff6b18]">{formatInr(emiResult.totalRepayment)}</span>
                </div>
              </div>

              <OriginButton
                type="button"
                onClick={() => navigate(`/apply?category=${category}&amount=${principal}&tenure=${tenureMonths}`)}
                className={`h-12 w-full rounded-[10px] px-6 text-sm font-semibold ${ORIGIN_BTN_SIGNAL}`}
              >
                Apply for {activeProduct.shortTitle} Loan
                <ArrowRight className="h-4 w-4" />
              </OriginButton>
            </div>
          ) : (
            <div className="space-y-5">
              <div>
                <div className="flex items-center justify-between text-xs font-medium text-[#8b8d98]">
                  <span>Indicative eligible amount</span>
                  <span className="rounded-md bg-white/10 px-2 py-0.5 text-[11px] text-[#fcfcfd]">
                    {eligibilityResult.policyVersion}
                  </span>
                </div>
                <div className="mt-1.5 text-3xl font-semibold tracking-tight text-[#ff3d00] tabular-nums sm:text-4xl">
                  {formatInr(eligibilityResult.estimatedEligibleAmount)}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 text-xs tabular-nums">
                <ColorFillCard
                  baseColor="rgba(255,255,255,0.06)"
                  fillColor="rgba(255,255,255,0.12)"
                  textColor="#fcfcfd"
                  fillTextColor="#ffffff"
                  borderColor="rgba(255,255,255,0.08)"
                  fillBorderColor="rgba(255,60,0,0.45)"
                  duration={650}
                  lift={-2}
                  className="rounded-xl p-3 cursor-default select-text"
                >
                  <div className="text-[#b9bbc6]">Max affordable EMI</div>
                  <div className="mt-1 text-sm font-bold">{formatInr(eligibilityResult.maxAffordableEmi)}</div>
                </ColorFillCard>
                <ColorFillCard
                  baseColor="rgba(255,255,255,0.06)"
                  fillColor="rgba(255,255,255,0.12)"
                  textColor="#fcfcfd"
                  fillTextColor="#ffffff"
                  borderColor="rgba(255,255,255,0.08)"
                  fillBorderColor="rgba(255,60,0,0.45)"
                  duration={650}
                  lift={-2}
                  className="rounded-xl p-3 cursor-default select-text"
                >
                  <div className="text-[#b9bbc6]">FOIR / Band</div>
                  <div className="mt-1 text-sm font-bold text-[#ff6b18]">
                    {eligibilityResult.appliedFoirPct}% · {eligibilityResult.affordabilityBand}
                  </div>
                </ColorFillCard>
              </div>
              <p className="text-xs leading-relaxed text-[#b9bbc6]">
                {eligibilityResult.reasons[0]}
              </p>
              <OriginButton
                type="button"
                onClick={() =>
                  navigate(
                    `/apply?category=${category}&amount=${Math.max(50000, eligibilityResult.estimatedEligibleAmount)}&tenure=${tenureMonths}`
                  )
                }
                className={`h-12 w-full rounded-[10px] px-6 text-sm font-semibold ${ORIGIN_BTN_SIGNAL}`}
              >
                Continue to application
                <ArrowRight className="h-4 w-4" />
              </OriginButton>
            </div>
          )}
        </ColorFillCard>
      </div>

      {/* Footer Strip */}
      <div className="flex flex-col gap-2 border-t border-white/10 bg-white/[0.03] px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p className="flex items-center gap-2 text-xs text-[#8b8d98]">
          <ShieldCheck className="h-4 w-4 shrink-0 text-[#ff3d00]" />
          Indicative estimate only. Final pricing, APR, and sanction depend on the regulated lender.
        </p>
        {tab === "EMI" && emiResult && (
          <OriginButton
            type="button"
            onClick={() => setShowSchedule((v) => !v)}
            className="h-8 shrink-0 rounded-lg px-3.5 text-xs font-semibold [--ic-card:rgba(255,255,255,0.06)] [--ic-card-foreground:#fcfcfd] [--ic-border:rgba(255,255,255,0.14)] [--ic-foreground:#ff6b18] [--ic-background:#ffffff]"
          >
            {showSchedule ? "Hide amortization schedule" : "View amortization schedule"}
            {showSchedule ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
          </OriginButton>
        )}
      </div>

      {showSchedule && tab === "EMI" && emiResult && (
        <div className="border-t border-white/10 bg-black/20 p-4 sm:p-6">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#8b8d98]">
            <span>
              Showing{" "}
              <strong className="text-[#fcfcfd]">
                {showAllMonths
                  ? emiResult.amortizationSchedule.length
                  : Math.min(24, emiResult.amortizationSchedule.length)}
              </strong>{" "}
              of{" "}
              <strong className="text-[#fcfcfd]">
                {emiResult.amortizationSchedule.length}
              </strong>{" "}
              months
            </span>
            {emiResult.amortizationSchedule.length > 24 && (
              <OriginButton
                type="button"
                onClick={() => setShowAllMonths((v) => !v)}
                className="h-7 rounded-md px-3 text-xs font-medium [--ic-card:rgba(255,255,255,0.06)] [--ic-card-foreground:#fcfcfd] [--ic-border:rgba(255,255,255,0.14)] [--ic-foreground:#ff6b18] [--ic-background:#ffffff]"
              >
                {showAllMonths
                  ? "Show first 24 months"
                  : `Show all ${emiResult.amortizationSchedule.length} months`}
              </OriginButton>
            )}
          </div>
          <div className="max-h-72 overflow-x-auto rounded-xl border border-white/12">
            <table className="w-full min-w-[520px] text-left text-xs tabular-nums">
              <thead className="sticky top-0 bg-[#141720] text-[#fcfcfd]">
                <tr>
                  <th className="px-3.5 py-2.5 font-semibold">Month</th>
                  <th className="px-3.5 py-2.5 font-semibold">Opening</th>
                  <th className="px-3.5 py-2.5 font-semibold">EMI</th>
                  <th className="px-3.5 py-2.5 font-semibold">Principal</th>
                  <th className="px-3.5 py-2.5 font-semibold">Interest</th>
                  <th className="px-3.5 py-2.5 font-semibold">Closing</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10 text-[#d1d5db]">
                {(showAllMonths
                  ? emiResult.amortizationSchedule
                  : emiResult.amortizationSchedule.slice(0, 24)
                ).map((r) => (
                  <tr key={r.month} className="hover:bg-white/[0.04]">
                    <td className="px-3.5 py-2 font-medium text-[#fcfcfd]">{r.month}</td>
                    <td className="px-3.5 py-2">{formatInr(r.openingBalance)}</td>
                    <td className="px-3.5 py-2 font-semibold text-[#fcfcfd]">{formatInr(r.emi)}</td>
                    <td className="px-3.5 py-2 text-[#60a5fa]">{formatInr(r.principalComponent)}</td>
                    <td className="px-3.5 py-2 text-[#ff6b18]">{formatInr(r.interestComponent)}</td>
                    <td className="px-3.5 py-2">{formatInr(r.closingBalance)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </ColorFillCard>
  );
}
