import 'dart:math' as math;

import '../models/loan_product.dart';

class AmortizationRow {
  const AmortizationRow({
    required this.month,
    required this.openingBalance,
    required this.emi,
    required this.principalComponent,
    required this.interestComponent,
    required this.closingBalance,
  });

  final int month;
  final int openingBalance;
  final int emi;
  final int principalComponent;
  final int interestComponent;
  final int closingBalance;
}

class EmiResult {
  const EmiResult({
    required this.principal,
    required this.annualInterestRatePct,
    required this.tenureMonths,
    required this.monthlyEmi,
    required this.totalInterest,
    required this.totalRepayment,
    required this.processingFee,
    required this.schedule,
  });

  final int principal;
  final double annualInterestRatePct;
  final int tenureMonths;
  final int monthlyEmi;
  final int totalInterest;
  final int totalRepayment;
  final int processingFee;
  final List<AmortizationRow> schedule;
}

class EligibilityPolicy {
  const EligibilityPolicy({
    required this.version,
    required this.baseFoirPct,
    required this.maxFoirHighIncomePct,
    required this.highIncomeThreshold,
    required this.maxTenureMonths,
    this.maxLtvPct,
  });

  final String version;
  final double baseFoirPct;
  final double maxFoirHighIncomePct;
  final double highIncomeThreshold;
  final int maxTenureMonths;
  final double? maxLtvPct;
}

const eligibilityPolicies = <LoanCategory, EligibilityPolicy>{
  LoanCategory.personal: EligibilityPolicy(
    version: 'POL-PL-2026.1',
    baseFoirPct: 50,
    maxFoirHighIncomePct: 55,
    highIncomeThreshold: 100000,
    maxTenureMonths: 72,
  ),
  LoanCategory.business: EligibilityPolicy(
    version: 'POL-BL-2026.1',
    baseFoirPct: 55,
    maxFoirHighIncomePct: 60,
    highIncomeThreshold: 200000,
    maxTenureMonths: 60,
  ),
  LoanCategory.home: EligibilityPolicy(
    version: 'POL-HL-2026.1',
    baseFoirPct: 55,
    maxFoirHighIncomePct: 65,
    highIncomeThreshold: 150000,
    maxLtvPct: 80,
    maxTenureMonths: 360,
  ),
  LoanCategory.mortgageLap: EligibilityPolicy(
    version: 'POL-LAP-2026.1',
    baseFoirPct: 55,
    maxFoirHighIncomePct: 60,
    highIncomeThreshold: 150000,
    maxLtvPct: 65,
    maxTenureMonths: 180,
  ),
  LoanCategory.car: EligibilityPolicy(
    version: 'POL-CL-2026.1',
    baseFoirPct: 50,
    maxFoirHighIncomePct: 55,
    highIncomeThreshold: 100000,
    maxLtvPct: 85,
    maxTenureMonths: 84,
  ),
  LoanCategory.corporate: EligibilityPolicy(
    version: 'POL-CORP-2026.1',
    baseFoirPct: 55,
    maxFoirHighIncomePct: 65,
    highIncomeThreshold: 500000,
    maxTenureMonths: 84,
  ),
  LoanCategory.unsecuredOd: EligibilityPolicy(
    version: 'POL-OD-2026.1',
    baseFoirPct: 50,
    maxFoirHighIncomePct: 55,
    highIncomeThreshold: 200000,
    maxTenureMonths: 36,
  ),
};

class EligibilityResult {
  const EligibilityResult({
    required this.policyVersion,
    required this.appliedFoirPct,
    required this.maxAffordableEmi,
    required this.estimatedEligibleAmount,
    required this.estimatedEmiAtEligible,
    required this.affordabilityBand,
    required this.reason,
  });

  final String policyVersion;
  final double appliedFoirPct;
  final int maxAffordableEmi;
  final int estimatedEligibleAmount;
  final int estimatedEmiAtEligible;
  final String affordabilityBand;
  final String reason;
}

EmiResult calculateEmi({
  required double principal,
  required double annualInterestRatePct,
  required int tenureMonths,
  double processingFeePct = 0,
  bool includeSchedule = true,
}) {
  if (principal <= 0) {
    throw ArgumentError('Principal loan amount must be greater than zero.');
  }
  if (annualInterestRatePct < 0) {
    throw ArgumentError('Annual interest rate cannot be negative.');
  }
  if (tenureMonths <= 0) {
    throw ArgumentError('Loan tenure must be a positive number of months.');
  }

  final monthlyRate = annualInterestRatePct / 12 / 100;
  final double exactEmi;
  if (monthlyRate == 0) {
    exactEmi = principal / tenureMonths;
  } else {
    final factor = math.pow(1 + monthlyRate, tenureMonths).toDouble();
    exactEmi = (principal * monthlyRate * factor) / (factor - 1);
  }

  final monthlyEmi = exactEmi.round();
  final totalRepayment = (exactEmi * tenureMonths).round();
  final totalInterest = math.max(0, totalRepayment - principal.round());
  final processingFee = (principal * processingFeePct / 100).round();

  final schedule = <AmortizationRow>[];
  if (includeSchedule) {
    var balance = principal;
    for (var month = 1; month <= tenureMonths; month++) {
      final interest = balance * monthlyRate;
      final principalPart = month == tenureMonths
          ? balance
          : math.min(balance, exactEmi - interest);
      final closing = math.max(0.0, balance - principalPart);
      schedule.add(
        AmortizationRow(
          month: month,
          openingBalance: balance.round(),
          emi: (principalPart + interest).round(),
          principalComponent: principalPart.round(),
          interestComponent: interest.round(),
          closingBalance: closing.round(),
        ),
      );
      balance = closing;
    }
  }

  return EmiResult(
    principal: principal.round(),
    annualInterestRatePct: annualInterestRatePct,
    tenureMonths: tenureMonths,
    monthlyEmi: monthlyEmi,
    totalInterest: totalInterest,
    totalRepayment: totalRepayment,
    processingFee: processingFee,
    schedule: schedule,
  );
}

int calculatePrincipalFromEmi({
  required double monthlyEmi,
  required double annualInterestRatePct,
  required int tenureMonths,
}) {
  if (monthlyEmi <= 0 || tenureMonths <= 0) return 0;
  final monthlyRate = annualInterestRatePct / 12 / 100;
  if (monthlyRate == 0) return (monthlyEmi * tenureMonths).round();
  final factor = math.pow(1 + monthlyRate, tenureMonths).toDouble();
  return ((monthlyEmi * (factor - 1)) / (monthlyRate * factor)).round();
}

EligibilityResult estimateEligibility({
  required LoanCategory category,
  required double netMonthlyIncome,
  required double existingMonthlyEmis,
  required double annualInterestRatePct,
  required int tenureMonths,
  bool isSelfEmployedBusiness = false,
  double? collateralValueInr,
}) {
  final policy = eligibilityPolicies[category]!;
  final income = math.max(0.0, netMonthlyIncome);
  final existingEmis = math.max(0.0, existingMonthlyEmis);
  final effectiveTenure = tenureMonths.clamp(6, policy.maxTenureMonths);

  var foirPct = income >= policy.highIncomeThreshold
      ? policy.maxFoirHighIncomePct
      : policy.baseFoirPct;
  var reason =
      'Policy ${policy.version} allows up to ${foirPct.toStringAsFixed(0)}% of net income toward total EMIs.';

  if (isSelfEmployedBusiness) {
    foirPct = math.max(40, foirPct - 5);
    reason =
        'Self-employed business profile applies a 5% FOIR buffer (${foirPct.toStringAsFixed(0)}%).';
  }

  final maxAffordableEmi = ((income * foirPct / 100) - existingEmis).round();
  if (income <= 0 || maxAffordableEmi <= 0) {
    return EligibilityResult(
      policyVersion: policy.version,
      appliedFoirPct: foirPct,
      maxAffordableEmi: 0,
      estimatedEligibleAmount: 0,
      estimatedEmiAtEligible: 0,
      affordabilityBand: 'INELIGIBLE',
      reason: income <= 0
          ? 'Enter a positive net monthly income.'
          : 'Existing EMIs exceed ${foirPct.toStringAsFixed(0)}% of net income.',
    );
  }

  var eligible = calculatePrincipalFromEmi(
    monthlyEmi: maxAffordableEmi.toDouble(),
    annualInterestRatePct: annualInterestRatePct,
    tenureMonths: effectiveTenure,
  );

  if (policy.maxLtvPct != null &&
      collateralValueInr != null &&
      collateralValueInr > 0) {
    final ltvCap = (collateralValueInr * policy.maxLtvPct! / 100).round();
    if (ltvCap < eligible) {
      eligible = ltvCap;
      reason =
          'Secured loan cap applied at ${policy.maxLtvPct!.toStringAsFixed(0)}% LTV of declared value.';
    }
  }

  final emiAtEligible = eligible > 0
      ? calculateEmi(
          principal: eligible.toDouble(),
          annualInterestRatePct: annualInterestRatePct,
          tenureMonths: effectiveTenure,
          includeSchedule: false,
        ).monthlyEmi
      : 0;

  final ratio = (existingEmis + emiAtEligible) / income;
  final band = ratio > 0.52
      ? 'TIGHT'
      : ratio > 0.40
          ? 'MODERATE'
          : 'STRONG';

  return EligibilityResult(
    policyVersion: policy.version,
    appliedFoirPct: foirPct,
    maxAffordableEmi: maxAffordableEmi,
    estimatedEligibleAmount: eligible,
    estimatedEmiAtEligible: emiAtEligible,
    affordabilityBand: band,
    reason: reason,
  );
}
