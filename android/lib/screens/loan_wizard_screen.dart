import 'package:flutter/material.dart';

import '../core/formatters.dart';
import '../core/theme.dart';
import '../data/company_data.dart';
import '../models/app_models.dart';
import '../models/loan_product.dart';
import '../services/app_store.dart';
import '../services/financial_engine.dart';
import '../widgets/common_widgets.dart';

class LoanWizardScreen extends StatefulWidget {
  const LoanWizardScreen({
    super.key,
    required this.store,
    this.initialCategory = LoanCategory.personal,
    this.draft,
  });

  final AppStore store;
  final LoanCategory initialCategory;
  final LoanApplication? draft;

  @override
  State<LoanWizardScreen> createState() => _LoanWizardScreenState();
}

class _LoanWizardScreenState extends State<LoanWizardScreen> {
  static const _stepTitles = [
    'Select Loan Type',
    'Personal Details',
    'Address Details',
    'Employment / Business',
    'Income & Financials',
    'Loan Requirements',
    'Identity Verification',
    'Document Upload',
    'Eligibility Assessment',
    'Review Application',
    'Customer Consent',
    'Final Submission',
  ];

  int _step = 0;
  late LoanCategory _category;
  String _employmentType = 'Salaried';
  bool _consentAccepted = false;
  bool _saving = false;
  String? _draftId;
  final List<String> _stagedDocs = [];

  late final TextEditingController _nameCtrl;
  late final TextEditingController _mobileCtrl;
  late final TextEditingController _cityCtrl;
  late final TextEditingController _addressCtrl;
  late final TextEditingController _employerCtrl;
  late final TextEditingController _incomeCtrl;
  late final TextEditingController _emiCtrl;
  late final TextEditingController _amountCtrl;
  late final TextEditingController _tenureCtrl;
  late final TextEditingController _collateralCtrl;
  late final TextEditingController _vehicleCtrl;
  late final TextEditingController _vintageCtrl;
  late final TextEditingController _panCtrl;

  @override
  void initState() {
    super.initState();
    final d = widget.draft;
    final u = widget.store.currentUser;
    _draftId = d?.id;
    _category = d?.category ?? widget.initialCategory;
    _step = (d?.currentWizardStep ?? 0).clamp(0, _stepTitles.length - 1);
    _employmentType = d?.employmentType ?? 'Salaried';

    final product =
        loanProducts.firstWhere((p) => p.category == _category);
    _nameCtrl = TextEditingController(text: d?.customerName ?? u?.fullName ?? '');
    _mobileCtrl =
        TextEditingController(text: d?.customerMobile ?? u?.mobile ?? '');
    _cityCtrl = TextEditingController(text: d?.city ?? 'Mumbai');
    _addressCtrl = TextEditingController(text: d?.address ?? '');
    _employerCtrl = TextEditingController(text: d?.employerOrBusiness ?? '');
    _incomeCtrl =
        TextEditingController(text: '${d?.netMonthlyIncomeInr ?? 85000}');
    _emiCtrl =
        TextEditingController(text: '${d?.existingMonthlyEmisInr ?? 0}');
    _amountCtrl = TextEditingController(
        text: '${d?.requestedAmountInr ?? product.minAmountInr.round()}');
    _tenureCtrl = TextEditingController(
        text: '${d?.tenureMonths ?? product.minTenureMonths}');
    _collateralCtrl =
        TextEditingController(text: '${d?.collateralValueInr ?? 0}');
    _vehicleCtrl = TextEditingController(text: d?.vehicleModel ?? '');
    _vintageCtrl =
        TextEditingController(text: '${d?.businessVintageYears ?? 3}');
    _panCtrl = TextEditingController(text: d?.panMasked ?? '');
  }

  @override
  void dispose() {
    for (final c in [
      _nameCtrl,
      _mobileCtrl,
      _cityCtrl,
      _addressCtrl,
      _employerCtrl,
      _incomeCtrl,
      _emiCtrl,
      _amountCtrl,
      _tenureCtrl,
      _collateralCtrl,
      _vehicleCtrl,
      _vintageCtrl,
      _panCtrl,
    ]) {
      c.dispose();
    }
    super.dispose();
  }

  LoanProduct get _product =>
      loanProducts.firstWhere((p) => p.category == _category);

  int _parseInt(TextEditingController c, {int fallback = 0}) =>
      int.tryParse(c.text.replaceAll(RegExp(r'[^0-9]'), '')) ?? fallback;

  String _maskPan(String raw) {
    final clean = raw.trim().toUpperCase();
    if (clean.length < 6) return clean;
    return '${clean.substring(0, 5)}****${clean.substring(clean.length - 1)}';
  }

  Future<void> _save({required bool submit}) async {
    setState(() => _saving = true);
    try {
      final app = await widget.store.saveOrSubmitApplication(
        existingId: _draftId,
        category: _category,
        requestedAmountInr:
            _parseInt(_amountCtrl, fallback: _product.minAmountInr.round())
                .clamp(10000, 100000000),
        tenureMonths:
            _parseInt(_tenureCtrl, fallback: _product.minTenureMonths)
                .clamp(6, 360),
        indicativeRatePct: _product.defaultRate,
        employmentType: _employmentType,
        employerOrBusiness: _employerCtrl.text.trim(),
        netMonthlyIncomeInr: _parseInt(_incomeCtrl, fallback: 0),
        existingMonthlyEmisInr: _parseInt(_emiCtrl, fallback: 0),
        city: _cityCtrl.text.trim(),
        address: _addressCtrl.text.trim(),
        panMasked: _maskPan(_panCtrl.text),
        collateralValueInr: _parseInt(_collateralCtrl) > 0
            ? _parseInt(_collateralCtrl)
            : null,
        vehicleModel:
            _vehicleCtrl.text.trim().isEmpty ? null : _vehicleCtrl.text.trim(),
        businessVintageYears: _category == LoanCategory.business
            ? _parseInt(_vintageCtrl, fallback: 1)
            : null,
        currentWizardStep: _step,
        submit: submit,
        consentAccepted: _consentAccepted,
      );
      _draftId = app.id;

      if (submit && _stagedDocs.isNotEmpty) {
        for (final docName in _stagedDocs) {
          await widget.store.uploadDocument(
            applicationId: app.id,
            name: docName,
            documentType: docName.toUpperCase().contains('SALARY')
                ? 'SALARY_SLIP'
                : 'KYC_SUPPORTING',
            category: docName.toUpperCase().contains('SALARY') ||
                    docName.toUpperCase().contains('BANK')
                ? DocumentCategory.income
                : DocumentCategory.identity,
            fileName: '${docName.toLowerCase().replaceAll(' ', '_')}.pdf',
          );
        }
        _stagedDocs.clear();
      }

      if (!mounted) return;
      if (submit) {
        await showDialog<void>(
          context: context,
          builder: (_) => AlertDialog(
            backgroundColor: AppColors.surface,
            title: const Text('Application Submitted'),
            content: Text(
              'Reference: ${app.referenceNumber}\n\nYour application has been routed to ${app.assignedEmployeeName ?? 'an assigned officer'} for document verification.',
            ),
            actions: [
              FilledButton(
                onPressed: () {
                  Navigator.pop(context);
                  Navigator.pop(context);
                },
                style: FilledButton.styleFrom(
                  backgroundColor: AppColors.accent,
                  foregroundColor: Colors.white,
                ),
                child: const Text('Done'),
              ),
            ],
          ),
        );
      } else {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Draft saved (${app.referenceNumber})')),
        );
      }
    } on StoreException catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text(e.message)),
        );
      }
    } finally {
      if (mounted) setState(() => _saving = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final progress = (_step + 1) / _stepTitles.length;
    return Scaffold(
      appBar: AppBar(
        title: Text('Step ${_step + 1}/${_stepTitles.length}'),
        actions: [
          TextButton(
            onPressed: _saving ? null : () => _save(submit: false),
            child: const Text('Save Draft'),
          ),
        ],
      ),
      body: Column(
        children: [
          LinearProgressIndicator(
            value: progress,
            minHeight: 3,
            backgroundColor: AppColors.surfaceRaised,
            color: AppColors.accent,
          ),
          Expanded(
            child: ListView(
              padding: const EdgeInsets.fromLTRB(16, 18, 16, 24),
              children: [
                Text(
                  _stepTitles[_step],
                  style: const TextStyle(
                    fontSize: 22,
                    fontWeight: FontWeight.w700,
                    letterSpacing: -0.3,
                    color: AppColors.textPrimary,
                  ),
                ),
                const SizedBox(height: 16),
                _buildStepBody(),
              ],
            ),
          ),
          SafeArea(
            child: Padding(
              padding: const EdgeInsets.fromLTRB(16, 8, 16, 14),
              child: Row(
                children: [
                  if (_step > 0)
                    Expanded(
                      child: OutlinedButton(
                        onPressed: () => setState(() => _step -= 1),
                        style: OutlinedButton.styleFrom(
                          padding: const EdgeInsets.symmetric(vertical: 14),
                          side: const BorderSide(color: AppColors.borderStrong),
                        ),
                        child: const Text('Back'),
                      ),
                    ),
                  if (_step > 0) const SizedBox(width: 12),
                  Expanded(
                    flex: 2,
                    child: FilledButton(
                      onPressed: _saving
                          ? null
                          : () {
                              if (_step < _stepTitles.length - 1) {
                                setState(() => _step += 1);
                              } else {
                                _save(submit: true);
                              }
                            },
                      style: FilledButton.styleFrom(
                        backgroundColor: AppColors.accent,
                        foregroundColor: Colors.white,
                        padding: const EdgeInsets.symmetric(vertical: 14),
                      ),
                      child: Text(
                        _step == _stepTitles.length - 1
                            ? 'Submit Application'
                            : 'Continue',
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildStepBody() {
    switch (_step) {
      case 0:
        return Column(
          children: loanProducts.map((p) {
            final selected = p.category == _category;
            return Padding(
              padding: const EdgeInsets.only(bottom: 10),
              child: Card(
                color: selected ? AppColors.accentSoft : AppColors.surface,
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(14),
                  side: BorderSide(
                    color: selected ? AppColors.accent : AppColors.border,
                  ),
                ),
                child: ListTile(
                  onTap: () => setState(() {
                    _category = p.category;
                    _amountCtrl.text = '${p.minAmountInr.round()}';
                    _tenureCtrl.text = '${p.minTenureMonths}';
                  }),
                  title: Text(p.name,
                      style: const TextStyle(fontWeight: FontWeight.w600)),
                  subtitle: Text(
                    '${formatInr(p.minAmountInr)} – ${formatInr(p.maxAmountInr)} · ${p.indicativeRateMin}%–${p.indicativeRateMax}%',
                    style: const TextStyle(
                        fontSize: 12, color: AppColors.textSecondary),
                  ),
                  trailing: Icon(
                    selected
                        ? Icons.radio_button_checked
                        : Icons.radio_button_off,
                    color: selected ? AppColors.accent : AppColors.textMuted,
                  ),
                ),
              ),
            );
          }).toList(),
        );
      case 1:
        return Column(
          children: [
            TextField(
              controller: _nameCtrl,
              decoration: const InputDecoration(labelText: 'Full Name'),
            ),
            const SizedBox(height: 12),
            TextField(
              controller: _mobileCtrl,
              keyboardType: TextInputType.phone,
              decoration: const InputDecoration(labelText: 'Mobile Number'),
            ),
          ],
        );
      case 2:
        return Column(
          children: [
            TextField(
              controller: _cityCtrl,
              decoration: const InputDecoration(labelText: 'City'),
            ),
            const SizedBox(height: 12),
            TextField(
              controller: _addressCtrl,
              maxLines: 3,
              decoration:
                  const InputDecoration(labelText: 'Residential / Office Address'),
            ),
          ],
        );
      case 3:
        return Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Wrap(
              spacing: 8,
              children: ['Salaried', 'Self-Employed', 'Business Owner']
                  .map(
                    (t) => ChoiceChip(
                      label: Text(t),
                      selected: _employmentType == t,
                      onSelected: (_) => setState(() => _employmentType = t),
                    ),
                  )
                  .toList(),
            ),
            const SizedBox(height: 14),
            TextField(
              controller: _employerCtrl,
              decoration: InputDecoration(
                labelText: _employmentType == 'Salaried'
                    ? 'Employer Name'
                    : 'Business Name',
              ),
            ),
            if (_category == LoanCategory.business) ...[
              const SizedBox(height: 12),
              TextField(
                controller: _vintageCtrl,
                keyboardType: TextInputType.number,
                decoration:
                    const InputDecoration(labelText: 'Business Vintage (Years)'),
              ),
            ],
            if (_category == LoanCategory.car) ...[
              const SizedBox(height: 12),
              TextField(
                controller: _vehicleCtrl,
                decoration:
                    const InputDecoration(labelText: 'Vehicle Make & Model'),
              ),
            ],
          ],
        );
      case 4:
        return Column(
          children: [
            TextField(
              controller: _incomeCtrl,
              keyboardType: TextInputType.number,
              decoration:
                  const InputDecoration(labelText: 'Net Monthly Income (INR)'),
            ),
            const SizedBox(height: 12),
            TextField(
              controller: _emiCtrl,
              keyboardType: TextInputType.number,
              decoration: const InputDecoration(
                  labelText: 'Existing Monthly EMIs (INR)'),
            ),
          ],
        );
      case 5:
        return Column(
          children: [
            TextField(
              controller: _amountCtrl,
              keyboardType: TextInputType.number,
              decoration: const InputDecoration(
                  labelText: 'Requested Loan Amount (INR)'),
            ),
            const SizedBox(height: 12),
            TextField(
              controller: _tenureCtrl,
              keyboardType: TextInputType.number,
              decoration:
                  const InputDecoration(labelText: 'Preferred Tenure (Months)'),
            ),
            if (_category == LoanCategory.home ||
                _category == LoanCategory.mortgageLap ||
                _category == LoanCategory.car) ...[
              const SizedBox(height: 12),
              TextField(
                controller: _collateralCtrl,
                keyboardType: TextInputType.number,
                decoration: const InputDecoration(
                    labelText: 'Property / Vehicle Value (INR)'),
              ),
            ],
          ],
        );
      case 6:
        return Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const InfoDisclaimerBanner(
              text:
                  'Data minimization enabled: enter PAN for masked reference only. Do NOT enter raw Aadhaar numbers in this sandbox build.',
            ),
            const SizedBox(height: 14),
            TextField(
              controller: _panCtrl,
              textCapitalization: TextCapitalization.characters,
              decoration: const InputDecoration(
                labelText: 'PAN Number (stored masked)',
                hintText: 'ABCDE1234F',
              ),
            ),
          ],
        );
      case 7:
        return Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const Text(
              'Select documents to attach with this application (simulated secure upload).',
              style: TextStyle(fontSize: 13, color: AppColors.textSecondary),
            ),
            const SizedBox(height: 12),
            ..._product.documents.map((doc) {
              final added = _stagedDocs.contains(doc);
              return Padding(
                padding: const EdgeInsets.only(bottom: 8),
                child: Card(
                  child: CheckboxListTile(
                    value: added,
                    onChanged: (v) => setState(() {
                      if (v == true) {
                        _stagedDocs.add(doc);
                      } else {
                        _stagedDocs.remove(doc);
                      }
                    }),
                    title: Text(doc, style: const TextStyle(fontSize: 13.5)),
                    subtitle: Text(
                      added ? 'Ready to upload on submission' : 'Tap to attach',
                      style: const TextStyle(
                          fontSize: 11.5, color: AppColors.textSecondary),
                    ),
                  ),
                ),
              );
            }),
          ],
        );
      case 8:
        final amount =
            _parseInt(_amountCtrl, fallback: _product.minAmountInr.round())
                .clamp(10000, 100000000);
        final tenure =
            _parseInt(_tenureCtrl, fallback: _product.minTenureMonths)
                .clamp(6, 360);
        final elig = estimateEligibility(
          category: _category,
          netMonthlyIncome: _parseInt(_incomeCtrl).toDouble(),
          existingMonthlyEmis: _parseInt(_emiCtrl).toDouble(),
          annualInterestRatePct: _product.defaultRate,
          tenureMonths: tenure,
          isSelfEmployedBusiness: _employmentType != 'Salaried',
          collateralValueInr: _parseInt(_collateralCtrl) > 0
              ? _parseInt(_collateralCtrl).toDouble()
              : null,
        );
        final emi = calculateEmi(
          principal: amount.toDouble(),
          annualInterestRatePct: _product.defaultRate,
          tenureMonths: tenure,
          includeSchedule: false,
        );
        return Column(
          children: [
            Card(
              child: Padding(
                padding: const EdgeInsets.all(16),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        const Text('Estimated Eligible Amount',
                            style: TextStyle(color: AppColors.textSecondary)),
                        StatusBadge(
                          label: elig.affordabilityBand,
                          color: elig.affordabilityBand == 'STRONG'
                              ? AppColors.positive
                              : elig.affordabilityBand == 'INELIGIBLE'
                                  ? AppColors.negative
                                  : const Color(0xFFF5A623),
                        ),
                      ],
                    ),
                    const SizedBox(height: 6),
                    Text(
                      formatInr(elig.estimatedEligibleAmount),
                      style: const TextStyle(
                        fontSize: 28,
                        fontWeight: FontWeight.w700,
                        color: AppColors.textPrimary,
                      ),
                    ),
                    const Divider(height: 22),
                    Text('Indicative EMI (requested): ${formatInr(emi.monthlyEmi)} / month'),
                    const SizedBox(height: 4),
                    Text('Policy: ${elig.policyVersion} · FOIR ${elig.appliedFoirPct.toStringAsFixed(0)}%'),
                    const SizedBox(height: 6),
                    Text(elig.reason,
                        style: const TextStyle(
                            fontSize: 12, color: AppColors.textSecondary)),
                  ],
                ),
              ),
            ),
            const SizedBox(height: 12),
            const InfoDisclaimerBanner(text: CompanyInfo.indicativeDisclaimer),
          ],
        );
      case 9:
        return Card(
          child: Padding(
            padding: const EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                _ReviewRow('Loan Type', _product.name),
                _ReviewRow('Applicant', _nameCtrl.text),
                _ReviewRow('Mobile', _mobileCtrl.text),
                _ReviewRow('City', _cityCtrl.text),
                _ReviewRow('Employment', _employmentType),
                _ReviewRow(
                    'Net Income', formatInr(_parseInt(_incomeCtrl))),
                _ReviewRow(
                    'Requested Amount', formatInr(_parseInt(_amountCtrl))),
                _ReviewRow('Tenure', '${_parseInt(_tenureCtrl)} months'),
                _ReviewRow('PAN (Masked)', _maskPan(_panCtrl.text)),
                _ReviewRow('Documents Staged', '${_stagedDocs.length}'),
              ],
            ),
          ),
        );
      case 10:
        return Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const InfoDisclaimerBanner(
              text:
                  'DPDP Act 2023 Purpose-Based Consent: Your information will be used strictly to evaluate your loan request and route it to regulated partner lenders after verification.',
            ),
            const SizedBox(height: 14),
            Card(
              child: CheckboxListTile(
                value: _consentAccepted,
                onChanged: (v) =>
                    setState(() => _consentAccepted = v ?? false),
                controlAffinity: ListTileControlAffinity.leading,
                title: const Text(
                  'I confirm all submitted details are accurate and authorize Time Matter Digital Finance to process this application.',
                  style: TextStyle(fontSize: 13.5),
                ),
              ),
            ),
          ],
        );
      default:
        return Card(
          child: Padding(
            padding: const EdgeInsets.all(20),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Icon(Icons.rocket_launch_outlined,
                    color: AppColors.accent, size: 32),
                const SizedBox(height: 10),
                const Text(
                  'Ready to submit',
                  style: TextStyle(
                    fontSize: 18,
                    fontWeight: FontWeight.w700,
                    color: AppColors.textPrimary,
                  ),
                ),
                const SizedBox(height: 6),
                Text(
                  _consentAccepted
                      ? 'Consent confirmed. Tap Submit Application to generate your reference number and notify your assigned loan officer.'
                      : 'Please go back to Step 11 (Customer Consent) and check the consent box before submitting.',
                  style: const TextStyle(color: AppColors.textSecondary),
                ),
              ],
            ),
          ),
        );
    }
  }
}

class _ReviewRow extends StatelessWidget {
  const _ReviewRow(this.label, this.value);
  final String label;
  final String value;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 5),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(label,
              style: const TextStyle(
                  fontSize: 12.5, color: AppColors.textSecondary)),
          Flexible(
            child: Text(
              value.isEmpty ? '—' : value,
              textAlign: TextAlign.end,
              style: const TextStyle(
                  fontSize: 13,
                  fontWeight: FontWeight.w600,
                  color: AppColors.textPrimary),
            ),
          ),
        ],
      ),
    );
  }
}
