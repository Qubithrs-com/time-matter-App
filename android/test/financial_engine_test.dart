import 'package:flutter_test/flutter_test.dart';
import 'package:time_matter_finance/core/formatters.dart';
import 'package:time_matter_finance/models/loan_product.dart';
import 'package:time_matter_finance/services/financial_engine.dart';

void main() {
  test('calculateEmi computes ₹8,00,000 at 11% over 60 months', () {
    final res = calculateEmi(
      principal: 800000,
      annualInterestRatePct: 11,
      tenureMonths: 60,
      processingFeePct: 1,
    );
    expect(res.monthlyEmi, 17394);
    expect(res.processingFee, 8000);
    expect(res.schedule.last.closingBalance, 0);
  });

  test('calculateEmi supports zero-interest loans', () {
    final res = calculateEmi(
      principal: 120000,
      annualInterestRatePct: 0,
      tenureMonths: 12,
    );
    expect(res.monthlyEmi, 10000);
    expect(res.totalInterest, 0);
  });

  test('estimateEligibility enforces Home LTV cap', () {
    final home = estimateEligibility(
      category: LoanCategory.home,
      netMonthlyIncome: 300000,
      existingMonthlyEmis: 0,
      annualInterestRatePct: 8.75,
      tenureMonths: 240,
      collateralValueInr: 5000000,
    );
    expect(home.estimatedEligibleAmount, 4000000);
  });

  test('formatInr uses Indian numbering', () {
    expect(formatInr(800000), '₹8,00,000');
    expect(formatInr(17394), '₹17,394');
  });
}
