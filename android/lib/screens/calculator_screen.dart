import 'dart:math' as math;

import 'package:flutter/material.dart';

import '../core/formatters.dart';
import '../core/theme.dart';
import '../data/company_data.dart';
import '../models/loan_product.dart';
import '../services/financial_engine.dart';

class CalculatorScreen extends StatefulWidget {
  const CalculatorScreen({
    super.key,
    required this.initialCategory,
    required this.onApplyEnquiry,
  });

  final LoanCategory initialCategory;
  final ValueChanged<LoanCategory> onApplyEnquiry;

  @override
  State<CalculatorScreen> createState() => _CalculatorScreenState();
}

class _CalculatorScreenState extends State<CalculatorScreen> {
  bool _eligibilityMode = false;
  late LoanCategory _category;
  late double _principal;
  late double _rate;
  late int _tenureMonths;
  double _monthlyIncome = 85000;
  double _existingEmis = 10000;
  bool _selfEmployedBusiness = false;
  double _collateralValue = 4500000;
  bool _showSchedule = false;

  LoanProduct get _product =>
      loanProducts.firstWhere((p) => p.category == _category);

  @override
  void initState() {
    super.initState();
    _applyCategory(widget.initialCategory);
  }

  @override
  void didUpdateWidget(covariant CalculatorScreen oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (oldWidget.initialCategory != widget.initialCategory) {
      _applyCategory(widget.initialCategory);
    }
  }

  void _applyCategory(LoanCategory next) {
    _category = next;
    final p = loanProducts.firstWhere((e) => e.category == next);
    _rate = p.defaultRate;
    if (next == LoanCategory.home) {
      _principal = 3500000;
      _tenureMonths = 240;
    } else if (next == LoanCategory.corporate) {
      _principal = 5000000;
      _tenureMonths = 60;
    } else if (next == LoanCategory.mortgageLap) {
      _principal = 2500000;
      _tenureMonths = 120;
    } else if (next == LoanCategory.unsecuredOd) {
      _principal = 1000000;
      _tenureMonths = 24;
    } else {
      _principal = 800000;
      _tenureMonths = 60;
    }
  }

  @override
  Widget build(BuildContext context) {
    final maxSliderPrincipal = math.min(_product.maxAmountInr, 20000000.0);
    final safePrincipal =
        _principal.clamp(_product.minAmountInr, maxSliderPrincipal);
    final safeTenure = _tenureMonths
        .clamp(_product.minTenureMonths, _product.maxTenureMonths);

    final emi = calculateEmi(
      principal: safePrincipal,
      annualInterestRatePct: _rate,
      tenureMonths: safeTenure,
      includeSchedule: _showSchedule,
    );

    final eligibility = estimateEligibility(
      category: _category,
      netMonthlyIncome: _monthlyIncome,
      existingMonthlyEmis: _existingEmis,
      annualInterestRatePct: _rate,
      tenureMonths: safeTenure,
      isSelfEmployedBusiness: _selfEmployedBusiness,
      collateralValueInr: [
        LoanCategory.home,
        LoanCategory.mortgageLap,
        LoanCategory.car,
      ].contains(_category)
          ? _collateralValue
          : null,
    );

    return Scaffold(
      appBar: AppBar(title: const Text('Calculators')),
      body: ListView(
        padding: const EdgeInsets.fromLTRB(16, 8, 16, 28),
        children: [
          SegmentedButton<bool>(
            segments: const [
              ButtonSegment(value: false, label: Text('EMI calculator')),
              ButtonSegment(value: true, label: Text('Eligibility')),
            ],
            selected: {_eligibilityMode},
            onSelectionChanged: (s) => setState(() => _eligibilityMode = s.first),
          ),
          const SizedBox(height: 14),
          SingleChildScrollView(
            scrollDirection: Axis.horizontal,
            child: Row(
              children: loanProducts.map((p) {
                final active = p.category == _category;
                return Padding(
                  padding: const EdgeInsets.only(right: 8),
                  child: ChoiceChip(
                    label: Text(p.category.shortTitle),
                    selected: active,
                    onSelected: (_) => setState(() => _applyCategory(p.category)),
                    selectedColor: AppColors.accent,
                    labelStyle: TextStyle(
                      fontSize: 12,
                      color: active ? Colors.white : AppColors.textSecondary,
                    ),
                    backgroundColor: AppColors.surface,
                    side: BorderSide(
                      color: active ? AppColors.accent : AppColors.border,
                    ),
                  ),
                );
              }).toList(),
            ),
          ),
          const SizedBox(height: 16),

          if (!_eligibilityMode) ...[
            Card(
              child: Padding(
                padding: const EdgeInsets.all(20),
                child: Column(
                  children: [
                    Row(
                      children: [
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              const Text(
                                'Estimated monthly EMI',
                                style: TextStyle(
                                  fontSize: 12,
                                  color: AppColors.textSecondary,
                                ),
                              ),
                              const SizedBox(height: 4),
                              Text(
                                formatInr(emi.monthlyEmi),
                                style: const TextStyle(
                                  fontSize: 30,
                                  fontWeight: FontWeight.w600,
                                  color: AppColors.accentText,
                                  fontFeatures: [FontFeature.tabularFigures()],
                                ),
                              ),
                            ],
                          ),
                        ),
                        SizedBox(
                          width: 76,
                          height: 76,
                          child: CustomPaint(
                            painter: _SplitRingPainter(
                              principalRatio: emi.principal /
                                  math.max(1, emi.totalRepayment),
                            ),
                          ),
                        ),
                      ],
                    ),
                    const Divider(height: 24),
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        _MiniStat('Principal', formatInr(emi.principal)),
                        _MiniStat('Total interest', formatInr(emi.totalInterest)),
                        _MiniStat('Total payout', formatInr(emi.totalRepayment)),
                      ],
                    ),
                  ],
                ),
              ),
            ),
            const SizedBox(height: 16),
            _SliderCard(
              label: 'Loan amount',
              valueLabel: formatInr(safePrincipal),
              min: _product.minAmountInr,
              max: maxSliderPrincipal,
              value: safePrincipal,
              onChanged: (v) => setState(() => _principal = v),
            ),
            const SizedBox(height: 10),
            _SliderCard(
              label: 'Interest rate (p.a.)',
              valueLabel: '${_rate.toStringAsFixed(2)}%',
              min: 0,
              max: 24,
              value: _rate,
              onChanged: (v) => setState(() => _rate = (v * 4).round() / 4),
            ),
            const SizedBox(height: 10),
            _SliderCard(
              label: 'Tenure',
              valueLabel: '$safeTenure mos',
              min: _product.minTenureMonths.toDouble(),
              max: _product.maxTenureMonths.toDouble(),
              value: safeTenure.toDouble(),
              onChanged: (v) => setState(() => _tenureMonths = v.round()),
            ),
            const SizedBox(height: 12),
            TextButton.icon(
              onPressed: () => setState(() => _showSchedule = !_showSchedule),
              icon: Icon(
                _showSchedule ? Icons.expand_less : Icons.expand_more,
                color: AppColors.accentText,
              ),
              label: Text(
                _showSchedule
                    ? 'Hide amortization schedule'
                    : 'Show amortization schedule (${emi.tenureMonths} mos)',
                style: const TextStyle(color: AppColors.accentText),
              ),
            ),
            if (_showSchedule)
              Card(
                child: Column(
                  children: emi.schedule.take(24).map((r) {
                    return ListTile(
                      dense: true,
                      title: Text(
                        'Month ${r.month}  ·  EMI ${formatInr(r.emi)}',
                        style: const TextStyle(
                          fontSize: 13,
                          fontFeatures: [FontFeature.tabularFigures()],
                        ),
                      ),
                      subtitle: Text(
                        'Principal ${formatInr(r.principalComponent)} · Interest ${formatInr(r.interestComponent)} · Bal ${formatInr(r.closingBalance)}',
                        style: const TextStyle(
                          fontSize: 11,
                          color: AppColors.textSecondary,
                          fontFeatures: [FontFeature.tabularFigures()],
                        ),
                      ),
                    );
                  }).toList(),
                ),
              ),
          ] else ...[
            Card(
              child: Padding(
                padding: const EdgeInsets.all(20),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      'Indicative eligible amount (${eligibility.policyVersion})',
                      style: const TextStyle(
                        fontSize: 12,
                        color: AppColors.textSecondary,
                      ),
                    ),
                    const SizedBox(height: 6),
                    Text(
                      formatInr(eligibility.estimatedEligibleAmount),
                      style: const TextStyle(
                        fontSize: 30,
                        fontWeight: FontWeight.w600,
                        color: AppColors.accentText,
                        fontFeatures: [FontFeature.tabularFigures()],
                      ),
                    ),
                    const SizedBox(height: 10),
                    Text(
                      'Max EMI: ${formatInr(eligibility.maxAffordableEmi)}  ·  FOIR: ${eligibility.appliedFoirPct.toStringAsFixed(0)}%  ·  ${eligibility.affordabilityBand}',
                      style: const TextStyle(
                        fontSize: 12,
                        color: AppColors.textSecondary,
                        fontFeatures: [FontFeature.tabularFigures()],
                      ),
                    ),
                    const SizedBox(height: 8),
                    Text(
                      eligibility.reason,
                      style: const TextStyle(
                        fontSize: 12,
                        color: AppColors.textMuted,
                      ),
                    ),
                  ],
                ),
              ),
            ),
            const SizedBox(height: 16),
            _SliderCard(
              label: 'Net monthly income',
              valueLabel: formatInr(_monthlyIncome),
              min: 10000,
              max: 1000000,
              value: _monthlyIncome,
              onChanged: (v) => setState(() => _monthlyIncome = v),
            ),
            const SizedBox(height: 10),
            _SliderCard(
              label: 'Existing monthly EMIs',
              valueLabel: formatInr(_existingEmis),
              min: 0,
              max: 500000,
              value: _existingEmis,
              onChanged: (v) => setState(() => _existingEmis = v),
            ),
            if ([
              LoanCategory.home,
              LoanCategory.mortgageLap,
              LoanCategory.car,
            ].contains(_category)) ...[
              const SizedBox(height: 10),
              _SliderCard(
                label: 'Declared property / vehicle value',
                valueLabel: formatInr(_collateralValue),
                min: 200000,
                max: 50000000,
                value: _collateralValue,
                onChanged: (v) => setState(() => _collateralValue = v),
              ),
            ],
            const SizedBox(height: 8),
            SwitchListTile(
              contentPadding: EdgeInsets.zero,
              title: const Text('Self-employed business profile'),
              subtitle: const Text(
                'Applies a 5% FOIR buffer',
                style: TextStyle(fontSize: 12, color: AppColors.textSecondary),
              ),
              value: _selfEmployedBusiness,
              onChanged: (v) => setState(() => _selfEmployedBusiness = v),
            ),
          ],

          const SizedBox(height: 16),
          FilledButton(
            onPressed: () => widget.onApplyEnquiry(_category),
            style: FilledButton.styleFrom(
              backgroundColor: AppColors.accent,
              foregroundColor: Colors.white,
              padding: const EdgeInsets.symmetric(vertical: 14),
              shape: RoundedRectangleBorder(
                borderRadius: BorderRadius.circular(10),
              ),
            ),
            child: Text('Request callback for ${_product.category.shortTitle}'),
          ),
          const SizedBox(height: 12),
          const Text(
            CompanyInfo.indicativeDisclaimer,
            style: TextStyle(fontSize: 12, color: AppColors.textMuted),
          ),
        ],
      ),
    );
  }
}

class _SliderCard extends StatelessWidget {
  const _SliderCard({
    required this.label,
    required this.valueLabel,
    required this.min,
    required this.max,
    required this.value,
    required this.onChanged,
  });

  final String label;
  final String valueLabel;
  final double min;
  final double max;
  final double value;
  final ValueChanged<double> onChanged;

  @override
  Widget build(BuildContext context) {
    return Card(
      child: Padding(
        padding: const EdgeInsets.fromLTRB(16, 14, 16, 8),
        child: Column(
          children: [
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Text(
                  label,
                  style: const TextStyle(
                    fontSize: 13,
                    color: AppColors.textSecondary,
                  ),
                ),
                Text(
                  valueLabel,
                  style: const TextStyle(
                    fontSize: 14,
                    fontWeight: FontWeight.w600,
                    color: AppColors.textPrimary,
                    fontFeatures: [FontFeature.tabularFigures()],
                  ),
                ),
              ],
            ),
            Slider(
              min: min,
              max: max,
              value: value.clamp(min, max),
              activeColor: AppColors.accent,
              onChanged: onChanged,
            ),
          ],
        ),
      ),
    );
  }
}

class _MiniStat extends StatelessWidget {
  const _MiniStat(this.label, this.value);
  final String label;
  final String value;

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          label,
          style: const TextStyle(fontSize: 11, color: AppColors.textSecondary),
        ),
        const SizedBox(height: 2),
        Text(
          value,
          style: const TextStyle(
            fontSize: 13,
            fontWeight: FontWeight.w600,
            fontFeatures: [FontFeature.tabularFigures()],
          ),
        ),
      ],
    );
  }
}

class _SplitRingPainter extends CustomPainter {
  const _SplitRingPainter({required this.principalRatio});
  final double principalRatio;

  @override
  void paint(Canvas canvas, Size size) {
    final center = Offset(size.width / 2, size.height / 2);
    final radius = math.min(size.width, size.height) / 2 - 6;
    const stroke = 10.0;

    final interestPaint = Paint()
      ..color = AppColors.accent
      ..style = PaintingStyle.stroke
      ..strokeWidth = stroke;
    final principalPaint = Paint()
      ..color = AppColors.info
      ..style = PaintingStyle.stroke
      ..strokeWidth = stroke
      ..strokeCap = StrokeCap.round;

    canvas.drawCircle(center, radius, interestPaint);
    canvas.drawArc(
      Rect.fromCircle(center: center, radius: radius),
      -math.pi / 2,
      2 * math.pi * principalRatio.clamp(0.05, 0.95),
      false,
      principalPaint,
    );
  }

  @override
  bool shouldRepaint(covariant _SplitRingPainter oldDelegate) {
    return oldDelegate.principalRatio != principalRatio;
  }
}
