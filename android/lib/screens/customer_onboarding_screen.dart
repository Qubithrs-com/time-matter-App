import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../core/formatters.dart';
import '../core/theme.dart';
import '../data/company_data.dart';
import '../models/app_models.dart';
import '../models/loan_product.dart';
import '../services/app_store.dart';
import '../services/financial_engine.dart';
import '../widgets/common_widgets.dart';
import '../widgets/fluid_motion.dart';

/// Frictionless Apple-style 3-step onboarding (no upfront loan-type friction):
/// 1) Profile & Income  →  2) PAN & Salary Slip  →  3) Eligibility Across All Loans
class CustomerOnboardingScreen extends StatefulWidget {
  const CustomerOnboardingScreen({super.key, required this.store});
  final AppStore store;

  @override
  State<CustomerOnboardingScreen> createState() =>
      _CustomerOnboardingScreenState();
}

class _CustomerOnboardingScreenState extends State<CustomerOnboardingScreen> {
  int _step = 0;
  String _employmentType = 'Salaried';
  double _monthlyIncome = 85000;
  String? _salaryFileName;
  bool _panVerified = false;
  bool _consent = true;
  bool _submitting = false;
  LoanApplication? _submittedApp;

  late final TextEditingController _nameCtrl;
  late final TextEditingController _cityCtrl;
  late final TextEditingController _employerCtrl;
  late final TextEditingController _emiCtrl;
  late final TextEditingController _panCtrl;

  @override
  void initState() {
    super.initState();
    final u = widget.store.currentUser;
    _nameCtrl = TextEditingController(text: u?.fullName ?? '');
    _cityCtrl = TextEditingController(text: 'Mumbai');
    _employerCtrl = TextEditingController();
    _emiCtrl = TextEditingController(text: '10000');
    _panCtrl = TextEditingController();
  }

  @override
  void dispose() {
    for (final c in [
      _nameCtrl,
      _cityCtrl,
      _employerCtrl,
      _emiCtrl,
      _panCtrl,
    ]) {
      c.dispose();
    }
    super.dispose();
  }

  int get _existingEmis =>
      int.tryParse(_emiCtrl.text.replaceAll(RegExp(r'[^0-9]'), '')) ?? 0;

  String _maskPan(String raw) {
    final clean = raw.trim().toUpperCase();
    if (clean.length < 6) return clean;
    return '${clean.substring(0, 5)}****${clean.substring(clean.length - 1)}';
  }

  Future<void> _submitForEligibility() async {
    final pan = _panCtrl.text.trim().toUpperCase();
    if (pan.length < 8 && _salaryFileName == null) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Enter PAN or attach salary slip.')),
      );
      return;
    }
    if (!_consent) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Enable consent to continue.')),
      );
      return;
    }

    HapticFeedback.mediumImpact();
    setState(() => _submitting = true);
    try {
      final personalProduct =
          loanProducts.firstWhere((p) => p.category == LoanCategory.personal);
      final elig = estimateEligibility(
        category: LoanCategory.personal,
        netMonthlyIncome: _monthlyIncome,
        existingMonthlyEmis: _existingEmis.toDouble(),
        annualInterestRatePct: personalProduct.defaultRate,
        tenureMonths: 60,
        isSelfEmployedBusiness: _employmentType != 'Salaried',
      );
      final reqAmount = elig.estimatedEligibleAmount > 0
          ? elig.estimatedEligibleAmount.clamp(50000, 4000000)
          : 500000;

      final app = await widget.store.saveOrSubmitApplication(
        category: LoanCategory.personal,
        requestedAmountInr: reqAmount,
        tenureMonths: 60,
        indicativeRatePct: personalProduct.defaultRate,
        employmentType: _employmentType,
        employerOrBusiness: _employerCtrl.text.trim(),
        netMonthlyIncomeInr: _monthlyIncome.round(),
        existingMonthlyEmisInr: _existingEmis,
        city: _cityCtrl.text.trim(),
        address: _cityCtrl.text.trim(),
        panMasked: _maskPan(pan),
        currentWizardStep: 11,
        submit: true,
        consentAccepted: true,
      );

      if (_salaryFileName != null) {
        await widget.store.uploadDocument(
          applicationId: app.id,
          name: 'Salary Receipt',
          documentType: 'SALARY_SLIP',
          category: DocumentCategory.income,
          fileName: _salaryFileName!,
          fileSizeKb: 384,
        );
      }
      if (pan.isNotEmpty) {
        await widget.store.uploadDocument(
          applicationId: app.id,
          name: 'PAN Verification (Masked)',
          documentType: 'PAN',
          category: DocumentCategory.identity,
          fileName: 'pan_kyc_${_maskPan(pan).replaceAll('*', 'x')}.pdf',
          fileSizeKb: 210,
        );
      }

      if (mounted) {
        setState(() {
          _submittedApp = app;
          _step = 2;
        });
      }
    } finally {
      if (mounted) setState(() => _submitting = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final cs = Theme.of(context).colorScheme;
    final titles = ['Your Details', 'PAN & Salary', 'Your Eligibility'];

    return Scaffold(
      appBar: AppBar(
        title: Text(titles[_step]),
        actions: [
          IconButton(
            tooltip: widget.store.isDarkMode ? 'Light mode' : 'Dark mode',
            onPressed: () {
              HapticFeedback.selectionClick();
              widget.store.toggleThemeMode();
            },
            icon: Icon(
              widget.store.isDarkMode
                  ? Icons.light_mode_outlined
                  : Icons.dark_mode_outlined,
            ),
          ),
          if (_step < 2)
            TextButton(
              onPressed: widget.store.markCustomerOnboardingComplete,
              child: const Text('Skip'),
            ),
        ],
      ),
      body: Column(
        children: [
          Padding(
            padding: const EdgeInsets.fromLTRB(16, 4, 16, 12),
            child: Row(
              children: List.generate(3, (i) {
                final active = i <= _step;
                return Expanded(
                  child: AnimatedContainer(
                    duration: const Duration(milliseconds: 280),
                    curve: Curves.easeOutCubic,
                    height: 4,
                    margin: EdgeInsets.only(right: i < 2 ? 6 : 0),
                    decoration: BoxDecoration(
                      borderRadius: BorderRadius.circular(99),
                      color: active
                          ? AppColors.accent
                          : cs.surfaceContainerHighest,
                    ),
                  ),
                );
              }),
            ),
          ),
          Expanded(
            child: AnimatedSwitcher(
              duration: const Duration(milliseconds: 280),
              switchInCurve: Curves.easeOutCubic,
              switchOutCurve: Curves.easeInCubic,
              child: ListView(
                key: ValueKey(_step),
                padding: const EdgeInsets.fromLTRB(16, 6, 16, 28),
                children: [
                  if (_step == 0) _buildDetailsStep(cs),
                  if (_step == 1) _buildKycStep(cs),
                  if (_step == 2) _buildEligibilityStep(cs),
                ],
              ),
            ),
          ),
          SafeArea(
            child: Padding(
              padding: const EdgeInsets.fromLTRB(16, 8, 16, 14),
              child: _step == 0
                  ? FluidPressable(
                      haptic: true,
                      onTap: () => setState(() => _step = 1),
                      child: SizedBox(
                        width: double.infinity,
                        height: 52,
                        child: FilledButton(
                          onPressed: () {
                            HapticFeedback.selectionClick();
                            setState(() => _step = 1);
                          },
                          style: FilledButton.styleFrom(
                            backgroundColor: AppColors.accent,
                            foregroundColor: Colors.white,
                          ),
                          child: const Text('Continue to PAN KYC & Salary Slip'),
                        ),
                      ),
                    )
                  : _step == 1
                      ? Row(
                          children: [
                            Expanded(
                              child: SizedBox(
                                height: 52,
                                child: OutlinedButton(
                                  onPressed: () => setState(() => _step = 0),
                                  child: const Text('Back'),
                                ),
                              ),
                            ),
                            const SizedBox(width: 10),
                            Expanded(
                              flex: 2,
                              child: SizedBox(
                                height: 52,
                                child: FilledButton(
                                  onPressed: _submitting
                                      ? null
                                      : _submitForEligibility,
                                  style: FilledButton.styleFrom(
                                    backgroundColor: AppColors.accent,
                                    foregroundColor: Colors.white,
                                  ),
                                  child: _submitting
                                      ? const SizedBox(
                                          width: 18,
                                          height: 18,
                                          child: CircularProgressIndicator(
                                              strokeWidth: 2,
                                              color: Colors.white),
                                        )
                                      : const Text('Check My Eligibility'),
                                ),
                              ),
                            ),
                          ],
                        )
                      : SizedBox(
                          width: double.infinity,
                          height: 52,
                          child: FilledButton.icon(
                            onPressed:
                                widget.store.markCustomerOnboardingComplete,
                            icon: const Icon(Icons.home_rounded, size: 19),
                            label: const Text('Go to Home'),
                            style: FilledButton.styleFrom(
                              backgroundColor: AppColors.accent,
                              foregroundColor: Colors.white,
                            ),
                          ),
                        ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildDetailsStep(ColorScheme cs) {
    final surplus = (_monthlyIncome.round() - _existingEmis).clamp(0, 9999999);
    final quickPreview = estimateEligibility(
      category: LoanCategory.personal,
      netMonthlyIncome: _monthlyIncome,
      existingMonthlyEmis: _existingEmis.toDouble(),
      annualInterestRatePct: 11.0,
      tenureMonths: 60,
      isSelfEmployedBusiness: _employmentType != 'Salaried',
    );

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        // Live Monthly Income Hero Card
        Card(
          child: Padding(
            padding: const EdgeInsets.fromLTRB(18, 18, 18, 14),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Text(
                      'MONTHLY INCOME',
                      style: TextStyle(
                        fontSize: 11,
                        fontWeight: FontWeight.w600,
                        letterSpacing: 1.0,
                        color: cs.onSurfaceVariant,
                      ),
                    ),
                    StatusBadge(
                      label: 'Surplus ${formatInr(surplus)}',
                      color: AppColors.positive,
                    ),
                  ],
                ),
                const SizedBox(height: 6),
                Text(
                  formatInr(_monthlyIncome),
                  style: TextStyle(
                    fontSize: 34,
                    fontWeight: FontWeight.w800,
                    letterSpacing: -1.0,
                    color: cs.onSurface,
                  ),
                ),
                SliderTheme(
                  data: SliderTheme.of(context).copyWith(
                    activeTrackColor: AppColors.accent,
                    thumbColor: AppColors.accent,
                    overlayColor: AppColors.accentSoft,
                    inactiveTrackColor: cs.surfaceContainerHighest,
                  ),
                  child: Slider(
                    min: 15000,
                    max: 500000,
                    divisions: 97,
                    value: _monthlyIncome.clamp(15000, 500000),
                    onChanged: (v) => setState(() => _monthlyIncome = v),
                  ),
                ),
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Text('₹15K',
                        style: TextStyle(
                            fontSize: 11.5, color: cs.onSurfaceVariant)),
                    Text(
                      'Est. power ${formatInr(quickPreview.estimatedEligibleAmount)}',
                      style: const TextStyle(
                        fontSize: 12,
                        fontWeight: FontWeight.w600,
                        color: AppColors.accent,
                      ),
                    ),
                    Text('₹5L',
                        style: TextStyle(
                            fontSize: 11.5, color: cs.onSurfaceVariant)),
                  ],
                ),
              ],
            ),
          ),
        ),
        const SizedBox(height: 18),
        // Apple Segmented Control
        _Label('EMPLOYMENT', cs),
        const SizedBox(height: 8),
        Container(
          padding: const EdgeInsets.all(4),
          decoration: BoxDecoration(
            color: cs.surfaceContainerHighest,
            borderRadius: BorderRadius.circular(14),
          ),
          child: Row(
            children: ['Salaried', 'Self-Employed', 'Business'].map((t) {
              final selected = _employmentType == t;
              return Expanded(
                child: GestureDetector(
                  onTap: () {
                    HapticFeedback.selectionClick();
                    setState(() => _employmentType = t);
                  },
                  child: AnimatedContainer(
                    duration: const Duration(milliseconds: 200),
                    padding: const EdgeInsets.symmetric(vertical: 10),
                    decoration: BoxDecoration(
                      color: selected ? cs.surface : Colors.transparent,
                      borderRadius: BorderRadius.circular(10),
                      boxShadow: selected
                          ? [
                              BoxShadow(
                                color: Colors.black.withValues(alpha: 0.06),
                                blurRadius: 6,
                                offset: const Offset(0, 2),
                              ),
                            ]
                          : null,
                    ),
                    child: Text(
                      t,
                      textAlign: TextAlign.center,
                      style: TextStyle(
                        fontSize: 12.5,
                        fontWeight:
                            selected ? FontWeight.w700 : FontWeight.w500,
                        color: selected ? cs.onSurface : cs.onSurfaceVariant,
                      ),
                    ),
                  ),
                ),
              );
            }).toList(),
          ),
        ),
        const SizedBox(height: 18),
        // Inset-Grouped Profile Card
        _Label('ABOUT YOU', cs),
        const SizedBox(height: 8),
        Card(
          child: Column(
            children: [
              _GroupedInputRow(
                label: 'Name',
                controller: _nameCtrl,
                hint: 'Full name',
              ),
              const Divider(indent: 16, height: 1),
              _GroupedInputRow(
                label: 'City',
                controller: _cityCtrl,
                hint: 'Mumbai',
              ),
              const Divider(indent: 16, height: 1),
              _GroupedInputRow(
                label: _employmentType == 'Salaried' ? 'Company' : 'Business',
                controller: _employerCtrl,
                hint: 'Optional',
              ),
              const Divider(indent: 16, height: 1),
              _GroupedInputRow(
                label: 'Current EMIs',
                controller: _emiCtrl,
                hint: '0',
                prefix: '₹ ',
                keyboardType: TextInputType.number,
                onChanged: (_) => setState(() {}),
              ),
            ],
          ),
        ),
      ],
    );
  }

  Widget _buildKycStep(ColorScheme cs) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Card(
          child: Padding(
            padding: const EdgeInsets.all(18),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    Container(
                      width: 38,
                      height: 38,
                      decoration: BoxDecoration(
                        color: AppColors.info.withValues(alpha: 0.14),
                        borderRadius: BorderRadius.circular(12),
                      ),
                      child: const Icon(Icons.badge_outlined,
                          color: AppColors.info, size: 20),
                    ),
                    const SizedBox(width: 12),
                    Expanded(
                      child: Text(
                        'PAN KYC',
                        style: TextStyle(
                          fontSize: 16,
                          fontWeight: FontWeight.w700,
                          color: cs.onSurface,
                        ),
                      ),
                    ),
                    if (_panVerified)
                      const StatusBadge(
                          label: 'Verified', color: AppColors.positive),
                  ],
                ),
                const SizedBox(height: 14),
                TextField(
                  controller: _panCtrl,
                  textCapitalization: TextCapitalization.characters,
                  decoration: const InputDecoration(
                    hintText: 'ABCDE1234F',
                    prefixIcon: Icon(Icons.credit_card_outlined, size: 19),
                  ),
                ),
                const SizedBox(height: 12),
                SizedBox(
                  width: double.infinity,
                  child: FilledButton.tonalIcon(
                    onPressed: () {
                      HapticFeedback.selectionClick();
                      if (_panCtrl.text.trim().length >= 8) {
                        setState(() => _panVerified = true);
                      }
                    },
                    icon: const Icon(Icons.verified_user_outlined, size: 18),
                    label: Text(_panVerified ? 'Verified' : 'Verify PAN'),
                  ),
                ),
              ],
            ),
          ),
        ),
        const SizedBox(height: 14),
        Card(
          child: Padding(
            padding: const EdgeInsets.all(18),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  children: [
                    Container(
                      width: 38,
                      height: 38,
                      decoration: BoxDecoration(
                        color: AppColors.accentSoft,
                        borderRadius: BorderRadius.circular(12),
                      ),
                      child: const Icon(Icons.upload_file_rounded,
                          color: AppColors.accent, size: 20),
                    ),
                    const SizedBox(width: 12),
                    Expanded(
                      child: Text(
                        'Salary Receipt',
                        style: TextStyle(
                          fontSize: 16,
                          fontWeight: FontWeight.w700,
                          color: cs.onSurface,
                        ),
                      ),
                    ),
                    if (_salaryFileName != null)
                      const StatusBadge(
                          label: 'Attached', color: AppColors.positive),
                  ],
                ),
                const SizedBox(height: 14),
                FluidPressable(
                  haptic: true,
                  onTap: () => setState(() {
                    _salaryFileName =
                        'salary_slip_${DateTime.now().month}_${DateTime.now().year}.pdf';
                  }),
                  child: Container(
                    width: double.infinity,
                    padding: const EdgeInsets.symmetric(
                        vertical: 22, horizontal: 16),
                    decoration: BoxDecoration(
                      color: cs.surfaceContainerHighest.withValues(alpha: 0.55),
                      borderRadius: BorderRadius.circular(14),
                      border: Border.all(
                        color: _salaryFileName != null
                            ? AppColors.positive
                            : cs.outline,
                      ),
                    ),
                    child: Column(
                      children: [
                        Icon(
                          _salaryFileName != null
                              ? Icons.picture_as_pdf_rounded
                              : Icons.cloud_upload_outlined,
                          size: 30,
                          color: _salaryFileName != null
                              ? AppColors.positive
                              : AppColors.accent,
                        ),
                        const SizedBox(height: 8),
                        Text(
                          _salaryFileName ?? 'Tap to attach PDF / JPG',
                          style: TextStyle(
                            fontSize: 13.5,
                            fontWeight: FontWeight.w600,
                            color: cs.onSurface,
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
              ],
            ),
          ),
        ),
        const SizedBox(height: 14),
        Card(
          child: SwitchListTile.adaptive(
            value: _consent,
            onChanged: (v) => setState(() => _consent = v),
            activeTrackColor: AppColors.accent,
            title: Text(
              'Authorize eligibility check',
              style: TextStyle(
                fontSize: 14.5,
                fontWeight: FontWeight.w600,
                color: cs.onSurface,
              ),
            ),
          ),
        ),
      ],
    );
  }

  Widget _buildEligibilityStep(ColorScheme cs) {
    final app = _submittedApp;
    final personalElig = estimateEligibility(
      category: LoanCategory.personal,
      netMonthlyIncome: _monthlyIncome,
      existingMonthlyEmis: _existingEmis.toDouble(),
      annualInterestRatePct: 11.0,
      tenureMonths: 60,
      isSelfEmployedBusiness: _employmentType != 'Salaried',
    );
    final homeElig = estimateEligibility(
      category: LoanCategory.home,
      netMonthlyIncome: _monthlyIncome,
      existingMonthlyEmis: _existingEmis.toDouble(),
      annualInterestRatePct: 8.75,
      tenureMonths: 240,
      isSelfEmployedBusiness: _employmentType != 'Salaried',
    );
    final carElig = estimateEligibility(
      category: LoanCategory.car,
      netMonthlyIncome: _monthlyIncome,
      existingMonthlyEmis: _existingEmis.toDouble(),
      annualInterestRatePct: 9.5,
      tenureMonths: 84,
      isSelfEmployedBusiness: _employmentType != 'Salaried',
    );
    final bizElig = estimateEligibility(
      category: LoanCategory.business,
      netMonthlyIncome: _monthlyIncome,
      existingMonthlyEmis: _existingEmis.toDouble(),
      annualInterestRatePct: 13.5,
      tenureMonths: 60,
      isSelfEmployedBusiness: true,
    );

    final options = [
      (
        icon: Icons.person_outline_rounded,
        color: AppColors.info,
        title: 'Personal Loan',
        amount: personalElig.estimatedEligibleAmount,
        rate: '11.0% · 60 mo',
      ),
      (
        icon: Icons.home_outlined,
        color: AppColors.positive,
        title: 'Home Loan',
        amount: homeElig.estimatedEligibleAmount,
        rate: '8.75% · 240 mo',
      ),
      (
        icon: Icons.directions_car_outlined,
        color: AppColors.accent,
        title: 'Car Loan',
        amount: carElig.estimatedEligibleAmount,
        rate: '9.5% · 84 mo',
      ),
      (
        icon: Icons.business_center_outlined,
        color: const Color(0xFF5856D6),
        title: 'Business Loan',
        amount: bizElig.estimatedEligibleAmount,
        rate: '13.5% · 60 mo',
      ),
    ];

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        // Apple Card Hero
        Container(
          width: double.infinity,
          padding: const EdgeInsets.all(22),
          decoration: BoxDecoration(
            borderRadius: BorderRadius.circular(24),
            gradient: const LinearGradient(
              begin: Alignment.topLeft,
              end: Alignment.bottomRight,
              colors: [Color(0xFF1C1C1E), Color(0xFF2D2E34)],
            ),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  const Text(
                    'MAX ELIGIBILITY',
                    style: TextStyle(
                      fontSize: 11,
                      fontWeight: FontWeight.w600,
                      letterSpacing: 1.3,
                      color: Color(0xFFAEAEB2),
                    ),
                  ),
                  StatusBadge(
                    label: personalElig.affordabilityBand,
                    color: personalElig.affordabilityBand == 'STRONG'
                        ? AppColors.positive
                        : AppColors.warning,
                  ),
                ],
              ),
              const SizedBox(height: 10),
              Text(
                formatInr(homeElig.estimatedEligibleAmount),
                style: const TextStyle(
                  fontSize: 38,
                  fontWeight: FontWeight.w800,
                  letterSpacing: -1.2,
                  color: Colors.white,
                ),
              ),
              if (app != null) ...[
                const SizedBox(height: 4),
                Text(
                  app.referenceNumber,
                  style: const TextStyle(
                    fontSize: 12.5,
                    color: Color(0xFFAEAEB2),
                  ),
                ),
              ],
            ],
          ),
        ),
        const SizedBox(height: 20),
        _Label('YOU QUALIFY FOR', cs),
        const SizedBox(height: 8),
        Card(
          child: Column(
            children: [
              for (var i = 0; i < options.length; i++) ...[
                if (i > 0) const Divider(indent: 60, height: 1),
                GroupedRowTile(
                  icon: options[i].icon,
                  iconColor: options[i].color,
                  title: options[i].title,
                  subtitle: options[i].rate,
                  trailing: Text(
                    formatInr(options[i].amount),
                    style: TextStyle(
                      fontSize: 14.5,
                      fontWeight: FontWeight.w700,
                      color: cs.onSurface,
                    ),
                  ),
                  onTap: widget.store.markCustomerOnboardingComplete,
                ),
              ],
            ],
          ),
        ),
      ],
    );
  }
}

class _Label extends StatelessWidget {
  const _Label(this.text, this.cs);
  final String text;
  final ColorScheme cs;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.only(left: 4),
      child: Text(
        text,
        style: TextStyle(
          fontSize: 11.5,
          fontWeight: FontWeight.w600,
          letterSpacing: 0.8,
          color: cs.onSurfaceVariant,
        ),
      ),
    );
  }
}

class _GroupedInputRow extends StatelessWidget {
  const _GroupedInputRow({
    required this.label,
    required this.controller,
    required this.hint,
    this.prefix,
    this.keyboardType,
    this.onChanged,
  });

  final String label;
  final TextEditingController controller;
  final String hint;
  final String? prefix;
  final TextInputType? keyboardType;
  final ValueChanged<String>? onChanged;

  @override
  Widget build(BuildContext context) {
    final cs = Theme.of(context).colorScheme;
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 4),
      child: Row(
        children: [
          SizedBox(
            width: 108,
            child: Text(
              label,
              style: TextStyle(
                fontSize: 14.5,
                fontWeight: FontWeight.w500,
                color: cs.onSurface,
              ),
            ),
          ),
          Expanded(
            child: TextField(
              controller: controller,
              keyboardType: keyboardType,
              onChanged: onChanged,
              textAlign: TextAlign.end,
              style: TextStyle(
                fontSize: 15,
                fontWeight: FontWeight.w600,
                color: cs.onSurface,
              ),
              decoration: InputDecoration(
                hintText: hint,
                prefixText: prefix,
                filled: false,
                border: InputBorder.none,
                enabledBorder: InputBorder.none,
                focusedBorder: InputBorder.none,
                contentPadding: const EdgeInsets.symmetric(vertical: 12),
              ),
            ),
          ),
        ],
      ),
    );
  }
}
