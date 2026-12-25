import type { LoanCategory } from "./types.ts";

export interface EmiInput {
  principal: number;
  annualInterestRatePct: number;
  tenureMonths: number;
  processingFeePct?: number;
}

export interface AmortizationRow {
  month: number;
  openingBalance: number;
  emi: number;
  principalComponent: number;
  interestComponent: number;
  closingBalance: number;
}

export interface EmiResult {
  principal: number;
  annualInterestRatePct: number;
  tenureMonths: number;
  monthlyEmi: number;
  totalInterest: number;
  totalRepayment: number;
  processingFee: number;
  totalCostIncludingFee: number;
  amortizationSchedule: AmortizationRow[];
  disclaimer: string;
}

export interface EligibilityInput {
  loanCategory: LoanCategory;
  netMonthlyIncome: number;
  existingMonthlyEmis: number;
  annualInterestRatePct: number;
  tenureMonths: number;
  ageYears?: number;
  employmentType?: "SALARIED" | "SELF_EMPLOYED_PROFESSIONAL" | "SELF_EMPLOYED_BUSINESS";
  collateralValueInr?: number;
  requestedAmountInr?: number;
}

export interface EligibilityResult {
  policyVersion: string;
  loanCategory: LoanCategory;
  appliedFoirPct: number;
  maxAffordableEmi: number;
  estimatedEligibleAmount: number;
  estimatedEmiAtEligible: number;
  requestedAmountInr?: number;
  shortfallOrSurplus?: number;
  assumedAnnualRatePct: number;
  tenureMonths: number;
  affordabilityBand: "STRONG" | "MODERATE" | "TIGHT" | "INELIGIBLE";
  reasons: string[];
  additionalInfoRequired: string[];
  disclaimer: string;
}

export const ELIGIBILITY_POLICIES: Record<
  LoanCategory,
  {
    version: string;
    baseFoirPct: number;
    maxFoirHighIncomePct: number;
    highIncomeThreshold: number;
    maxLtvPct?: number;
    maxTenureMonths: number;
  }
> = {
  PERSONAL: {
    version: "POL-PL-2026.1",
    baseFoirPct: 50,
    maxFoirHighIncomePct: 55,
    highIncomeThreshold: 100000,
    maxTenureMonths: 72,
  },
  BUSINESS: {
    version: "POL-BL-2026.1",
    baseFoirPct: 55,
    maxFoirHighIncomePct: 60,
    highIncomeThreshold: 200000,
    maxTenureMonths: 60,
  },
  HOME: {
    version: "POL-HL-2026.1",
    baseFoirPct: 55,
    maxFoirHighIncomePct: 65,
    highIncomeThreshold: 150000,
    maxLtvPct: 80,
    maxTenureMonths: 360,
  },
  MORTGAGE_LAP: {
    version: "POL-LAP-2026.1",
    baseFoirPct: 55,
    maxFoirHighIncomePct: 60,
    highIncomeThreshold: 150000,
    maxLtvPct: 65,
    maxTenureMonths: 180,
  },
  CAR: {
    version: "POL-CL-2026.1",
    baseFoirPct: 50,
    maxFoirHighIncomePct: 55,
    highIncomeThreshold: 100000,
    maxLtvPct: 85,
    maxTenureMonths: 84,
  },
  CORPORATE: {
    version: "POL-CORP-2026.1",
    baseFoirPct: 55,
    maxFoirHighIncomePct: 65,
    highIncomeThreshold: 500000,
    maxTenureMonths: 84,
  },
  UNSECURED_OD: {
    version: "POL-OD-2026.1",
    baseFoirPct: 50,
    maxFoirHighIncomePct: 55,
    highIncomeThreshold: 200000,
    maxTenureMonths: 36,
  },
};

export const INDICATIVE_DISCLAIMER =
  "Indicative estimate only. This calculation is not a loan approval, sanction, or offer. Actual eligibility, interest rate, APR, fees, and final decision depend on the relevant regulated lender.";

export function calculateEmi(input: EmiInput, includeSchedule = true): EmiResult {
  const { principal, annualInterestRatePct, tenureMonths, processingFeePct = 0 } = input;

  if (!Number.isFinite(principal) || principal <= 0) {
    throw new Error("Principal loan amount must be greater than zero.");
  }
  if (!Number.isFinite(annualInterestRatePct) || annualInterestRatePct < 0) {
    throw new Error("Annual interest rate cannot be negative.");
  }
  if (!Number.isInteger(tenureMonths) || tenureMonths <= 0) {
    throw new Error("Loan tenure must be a positive whole number of months.");
  }
  if (!Number.isFinite(processingFeePct) || processingFeePct < 0) {
    throw new Error("Processing fee percentage cannot be negative.");
  }

  const monthlyRate = annualInterestRatePct / 12 / 100;
  const exactEmi =
    monthlyRate === 0
      ? principal / tenureMonths
      : (principal * monthlyRate * Math.pow(1 + monthlyRate, tenureMonths)) /
        (Math.pow(1 + monthlyRate, tenureMonths) - 1);

  const monthlyEmi = Math.round(exactEmi);
  const totalRepayment = Math.round(exactEmi * tenureMonths);
  const totalInterest = Math.max(0, totalRepayment - Math.round(principal));
  const processingFee = Math.round((principal * processingFeePct) / 100);

  const amortizationSchedule: AmortizationRow[] = [];
  if (includeSchedule) {
    let balance = principal;
    for (let month = 1; month <= tenureMonths; month++) {
      const interest = balance * monthlyRate;
      const principalPart =
        month === tenureMonths ? balance : Math.min(balance, exactEmi - interest);
      const closing = Math.max(0, balance - principalPart);
      amortizationSchedule.push({
        month,
        openingBalance: Math.round(balance),
        emi: Math.round(principalPart + interest),
        principalComponent: Math.round(principalPart),
        interestComponent: Math.round(interest),
        closingBalance: Math.round(closing),
      });
      balance = closing;
    }
  }

  return {
    principal: Math.round(principal),
    annualInterestRatePct,
    tenureMonths,
    monthlyEmi,
    totalInterest,
    totalRepayment,
    processingFee,
    totalCostIncludingFee: totalRepayment + processingFee,
    amortizationSchedule,
    disclaimer: INDICATIVE_DISCLAIMER,
  };
}

export function calculatePrincipalFromEmi(
  monthlyEmi: number,
  annualInterestRatePct: number,
  tenureMonths: number
): number {
  if (monthlyEmi <= 0 || tenureMonths <= 0) return 0;
  const monthlyRate = annualInterestRatePct / 12 / 100;
  if (monthlyRate === 0) return Math.round(monthlyEmi * tenureMonths);
  const factor = Math.pow(1 + monthlyRate, tenureMonths);
  return Math.round((monthlyEmi * (factor - 1)) / (monthlyRate * factor));
}

export function estimateEligibility(input: EligibilityInput): EligibilityResult {
  const policy = ELIGIBILITY_POLICIES[input.loanCategory];
  const reasons: string[] = [];
  const additionalInfoRequired = [
    "Consent-based credit bureau report from an authorized lender",
    "Verified bank statements and income proof",
  ];

  const income = Math.max(0, input.netMonthlyIncome);
  const existingEmis = Math.max(0, input.existingMonthlyEmis);
  const effectiveTenure = Math.min(
    Math.max(6, Math.floor(input.tenureMonths)),
    policy.maxTenureMonths
  );

  let appliedFoirPct =
    income >= policy.highIncomeThreshold ? policy.maxFoirHighIncomePct : policy.baseFoirPct;

  if (input.employmentType === "SELF_EMPLOYED_BUSINESS") {
    appliedFoirPct = Math.max(40, appliedFoirPct - 5);
    reasons.push("Self-employed business profile applies a 5% FOIR buffer.");
    additionalInfoRequired.push("GST returns or ITR for the last 2 to 3 financial years");
  }

  const maxAffordableEmi = Math.round((income * appliedFoirPct) / 100 - existingEmis);

  if (income <= 0 || maxAffordableEmi <= 0) {
    return {
      policyVersion: policy.version,
      loanCategory: input.loanCategory,
      appliedFoirPct,
      maxAffordableEmi: 0,
      estimatedEligibleAmount: 0,
      estimatedEmiAtEligible: 0,
      requestedAmountInr: input.requestedAmountInr,
      shortfallOrSurplus: input.requestedAmountInr ? -input.requestedAmountInr : undefined,
      assumedAnnualRatePct: input.annualInterestRatePct,
      tenureMonths: effectiveTenure,
      affordabilityBand: "INELIGIBLE",
      reasons: [
        income <= 0
          ? "Enter a positive net monthly income to estimate borrowing capacity."
          : `Existing EMIs exceed ${appliedFoirPct}% of net monthly income.`,
      ],
      additionalInfoRequired,
      disclaimer: INDICATIVE_DISCLAIMER,
    };
  }

  let estimatedEligibleAmount = calculatePrincipalFromEmi(
    maxAffordableEmi,
    input.annualInterestRatePct,
    effectiveTenure
  );
  reasons.push(
    `Policy ${policy.version} allows up to ${appliedFoirPct}% of net income toward total EMIs.`
  );

  if (
    policy.maxLtvPct &&
    input.collateralValueInr !== undefined &&
    input.collateralValueInr > 0
  ) {
    const ltvCap = Math.round((input.collateralValueInr * policy.maxLtvPct) / 100);
    if (ltvCap < estimatedEligibleAmount) {
      estimatedEligibleAmount = ltvCap;
      reasons.push(`Secured loan cap applied at ${policy.maxLtvPct}% LTV of declared value.`);
    }
  }

  const estimatedEmiAtEligible =
    estimatedEligibleAmount > 0
      ? calculateEmi(
          {
            principal: estimatedEligibleAmount,
            annualInterestRatePct: input.annualInterestRatePct,
            tenureMonths: effectiveTenure,
          },
          false
        ).monthlyEmi
      : 0;

  const obligationRatio = (existingEmis + estimatedEmiAtEligible) / income;
  let affordabilityBand: EligibilityResult["affordabilityBand"] = "STRONG";
  if (obligationRatio > 0.52) affordabilityBand = "TIGHT";
  else if (obligationRatio > 0.4) affordabilityBand = "MODERATE";

  return {
    policyVersion: policy.version,
    loanCategory: input.loanCategory,
    appliedFoirPct,
    maxAffordableEmi,
    estimatedEligibleAmount,
    estimatedEmiAtEligible,
    requestedAmountInr: input.requestedAmountInr,
    shortfallOrSurplus:
      input.requestedAmountInr !== undefined
        ? estimatedEligibleAmount - input.requestedAmountInr
        : undefined,
    assumedAnnualRatePct: input.annualInterestRatePct,
    tenureMonths: effectiveTenure,
    affordabilityBand,
    reasons,
    additionalInfoRequired,
    disclaimer: INDICATIVE_DISCLAIMER,
  };
}

export function formatInr(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}
