import test from "node:test";
import assert from "node:assert/strict";
import {
  calculateEmi,
  calculatePrincipalFromEmi,
  estimateEligibility,
} from "../src/lib/financial-engine.ts";

test("calculateEmi computes ₹8,00,000 at 11% over 60 months (~₹17,394)", () => {
  const res = calculateEmi({
    principal: 800000,
    annualInterestRatePct: 11,
    tenureMonths: 60,
    processingFeePct: 1,
  });
  assert.equal(res.monthlyEmi, 17394);
  assert.equal(res.processingFee, 8000);
  assert.equal(res.amortizationSchedule[59].closingBalance, 0);
});

test("calculateEmi supports zero-interest loans", () => {
  const res = calculateEmi({ principal: 120000, annualInterestRatePct: 0, tenureMonths: 12 });
  assert.equal(res.monthlyEmi, 10000);
  assert.equal(res.totalInterest, 0);
});

test("calculatePrincipalFromEmi inverts calculateEmi accurately", () => {
  const p = calculatePrincipalFromEmi(17394, 11, 60);
  assert.ok(Math.abs(p - 800000) < 100);
});

test("estimateEligibility supports Corporate, Unsecured OD, and Home LTV caps", () => {
  const corp = estimateEligibility({
    loanCategory: "CORPORATE",
    netMonthlyIncome: 600000,
    existingMonthlyEmis: 50000,
    annualInterestRatePct: 11.5,
    tenureMonths: 60,
  });
  assert.equal(corp.policyVersion, "POL-CORP-2026.1");
  assert.ok(corp.estimatedEligibleAmount > 0);

  const od = estimateEligibility({
    loanCategory: "UNSECURED_OD",
    netMonthlyIncome: 250000,
    existingMonthlyEmis: 20000,
    annualInterestRatePct: 14,
    tenureMonths: 24,
  });
  assert.equal(od.policyVersion, "POL-OD-2026.1");

  const home = estimateEligibility({
    loanCategory: "HOME",
    netMonthlyIncome: 300000,
    existingMonthlyEmis: 0,
    annualInterestRatePct: 8.75,
    tenureMonths: 240,
    collateralValueInr: 5000000,
  });
  assert.equal(home.estimatedEligibleAmount, 4000000);
});
