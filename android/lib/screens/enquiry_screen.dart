import 'package:flutter/material.dart';
import 'package:url_launcher/url_launcher.dart';

import '../core/theme.dart';
import '../data/company_data.dart';
import '../models/loan_product.dart';
import '../services/api_client.dart';

class EnquiryScreen extends StatefulWidget {
  const EnquiryScreen({
    super.key,
    this.initialServiceType,
    this.initialLoanCategory,
  });

  final String? initialServiceType;
  final LoanCategory? initialLoanCategory;

  @override
  State<EnquiryScreen> createState() => _EnquiryScreenState();
}

class _EnquiryScreenState extends State<EnquiryScreen> {
  final _formKey = GlobalKey<FormState>();
  final _api = ApiClient();

  final _nameCtrl = TextEditingController();
  final _phoneCtrl = TextEditingController();
  final _emailCtrl = TextEditingController();
  final _messageCtrl = TextEditingController();

  late String _serviceType;
  LoanCategory _loanCategory = LoanCategory.personal;
  bool _submitting = false;
  SubmissionResult? _result;

  @override
  void initState() {
    super.initState();
    _serviceType = widget.initialServiceType ?? 'LOAN_QUICK_LEAD';
    _loanCategory = widget.initialLoanCategory ?? LoanCategory.personal;
  }

  @override
  void didUpdateWidget(covariant EnquiryScreen oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (widget.initialServiceType != null &&
        widget.initialServiceType != oldWidget.initialServiceType) {
      _serviceType = widget.initialServiceType!;
    }
    if (widget.initialLoanCategory != null &&
        widget.initialLoanCategory != oldWidget.initialLoanCategory) {
      _loanCategory = widget.initialLoanCategory!;
    }
  }

  @override
  void dispose() {
    _nameCtrl.dispose();
    _phoneCtrl.dispose();
    _emailCtrl.dispose();
    _messageCtrl.dispose();
    super.dispose();
  }

  Future<void> _submit() async {
    if (!(_formKey.currentState?.validate() ?? false)) return;
    setState(() => _submitting = true);

    try {
      final res = await _api.submitEnquiry({
        'serviceType': _serviceType,
        'fullName': _nameCtrl.text.trim(),
        'phone': _phoneCtrl.text.trim(),
        'email': _emailCtrl.text.trim(),
        if (_serviceType == 'LOAN_QUICK_LEAD')
          'loanCategory': _loanCategory.apiCode,
        'message': _messageCtrl.text.trim().isEmpty
            ? 'Enquiry submitted from mobile app.'
            : _messageCtrl.text.trim(),
      });
      if (!mounted) return;
      setState(() {
        _result = res;
        _nameCtrl.clear();
        _phoneCtrl.clear();
        _emailCtrl.clear();
        _messageCtrl.clear();
      });
    } finally {
      if (mounted) setState(() => _submitting = false);
    }
  }

  Future<void> _launch(String uri) async {
    final parsed = Uri.parse(uri);
    await launchUrl(parsed, mode: LaunchMode.externalApplication);
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Contact & enquiry')),
      body: ListView(
        padding: const EdgeInsets.fromLTRB(16, 8, 16, 28),
        children: [
          Card(
            child: Padding(
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Text(
                    CompanyInfo.brandName,
                    style: TextStyle(
                      fontSize: 15,
                      fontWeight: FontWeight.w600,
                      color: AppColors.textPrimary,
                    ),
                  ),
                  const SizedBox(height: 4),
                  const Text(
                    'CIN: ${CompanyInfo.cin}',
                    style: TextStyle(fontSize: 12, color: AppColors.textMuted),
                  ),
                  const SizedBox(height: 12),
                  const Text(
                    CompanyInfo.officeAddress,
                    style: TextStyle(
                      fontSize: 13,
                      height: 1.4,
                      color: AppColors.textSecondary,
                    ),
                  ),
                  const SizedBox(height: 12),
                  Wrap(
                    spacing: 8,
                    runSpacing: 8,
                    children: [
                      OutlinedButton.icon(
                        onPressed: () => _launch(CompanyInfo.phoneUri),
                        icon: const Icon(Icons.phone_outlined, size: 16),
                        label: const Text(CompanyInfo.phone),
                      ),
                      OutlinedButton.icon(
                        onPressed: () => _launch('mailto:${CompanyInfo.email}'),
                        icon: const Icon(Icons.mail_outline, size: 16),
                        label: const Text('Email'),
                      ),
                      OutlinedButton.icon(
                        onPressed: () => _launch(CompanyInfo.website),
                        icon: const Icon(Icons.language, size: 16),
                        label: const Text('Website'),
                      ),
                    ],
                  ),
                ],
              ),
            ),
          ),
          const SizedBox(height: 16),
          Card(
            child: Padding(
              padding: const EdgeInsets.all(16),
              child: _result != null
                  ? Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const Text(
                          'Enquiry recorded',
                          style: TextStyle(
                            fontSize: 16,
                            fontWeight: FontWeight.w600,
                            color: AppColors.positive,
                          ),
                        ),
                        const SizedBox(height: 6),
                        Text(
                          'Reference: ${_result!.referenceId}',
                          style: const TextStyle(fontSize: 13),
                        ),
                        if (_result!.savedOffline)
                          const Padding(
                            padding: EdgeInsets.only(top: 6),
                            child: Text(
                              'Saved locally on this device (no API server configured).',
                              style: TextStyle(
                                fontSize: 12,
                                color: AppColors.textSecondary,
                              ),
                            ),
                          ),
                        const SizedBox(height: 14),
                        OutlinedButton(
                          onPressed: () => setState(() => _result = null),
                          child: const Text('Submit another enquiry'),
                        ),
                      ],
                    )
                  : Form(
                      key: _formKey,
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          const Text(
                            'Request a callback',
                            style: TextStyle(
                              fontSize: 16,
                              fontWeight: FontWeight.w600,
                              color: AppColors.textPrimary,
                            ),
                          ),
                          const SizedBox(height: 14),
                          DropdownButtonFormField<String>(
                            initialValue: _serviceType,
                            decoration:
                                const InputDecoration(labelText: 'Service'),
                            items: const [
                              DropdownMenuItem(
                                value: 'LOAN_QUICK_LEAD',
                                child: Text('Loan enquiry'),
                              ),
                              DropdownMenuItem(
                                value: 'INSURANCE',
                                child: Text('Insurance referral'),
                              ),
                              DropdownMenuItem(
                                value: 'CREDIT_CARD',
                                child: Text('Credit card referral'),
                              ),
                            ],
                            onChanged: (v) {
                              if (v != null) setState(() => _serviceType = v);
                            },
                          ),
                          if (_serviceType == 'LOAN_QUICK_LEAD') ...[
                            const SizedBox(height: 12),
                            DropdownButtonFormField<LoanCategory>(
                              initialValue: _loanCategory,
                              decoration: const InputDecoration(
                                labelText: 'Loan category',
                              ),
                              items: loanProducts
                                  .map(
                                    (p) => DropdownMenuItem(
                                      value: p.category,
                                      child: Text(p.name),
                                    ),
                                  )
                                  .toList(),
                              onChanged: (v) {
                                if (v != null) {
                                  setState(() => _loanCategory = v);
                                }
                              },
                            ),
                          ],
                          const SizedBox(height: 12),
                          TextFormField(
                            controller: _nameCtrl,
                            decoration:
                                const InputDecoration(labelText: 'Full name'),
                            validator: (v) =>
                                (v == null || v.trim().length < 2)
                                    ? 'Enter your full name'
                                    : null,
                          ),
                          const SizedBox(height: 12),
                          TextFormField(
                            controller: _phoneCtrl,
                            keyboardType: TextInputType.phone,
                            decoration: const InputDecoration(
                              labelText: '10-digit mobile number',
                            ),
                            validator: (v) => RegExp(r'^[6-9]\d{9}$')
                                    .hasMatch((v ?? '').trim())
                                ? null
                                : 'Enter a valid 10-digit Indian mobile',
                          ),
                          const SizedBox(height: 12),
                          TextFormField(
                            controller: _emailCtrl,
                            keyboardType: TextInputType.emailAddress,
                            decoration:
                                const InputDecoration(labelText: 'Email'),
                            validator: (v) =>
                                (v != null && v.trim().contains('@'))
                                    ? null
                                    : 'Enter a valid email address',
                          ),
                          const SizedBox(height: 12),
                          TextFormField(
                            controller: _messageCtrl,
                            maxLines: 3,
                            decoration: const InputDecoration(
                              labelText: 'Note (optional)',
                            ),
                          ),
                          const SizedBox(height: 16),
                          SizedBox(
                            width: double.infinity,
                            child: FilledButton(
                              onPressed: _submitting ? null : _submit,
                              style: FilledButton.styleFrom(
                                backgroundColor: AppColors.accent,
                                foregroundColor: Colors.white,
                                padding:
                                    const EdgeInsets.symmetric(vertical: 14),
                                shape: RoundedRectangleBorder(
                                  borderRadius: BorderRadius.circular(10),
                                ),
                              ),
                              child: Text(
                                _submitting ? 'Submitting...' : 'Submit enquiry',
                              ),
                            ),
                          ),
                        ],
                      ),
                    ),
            ),
          ),
        ],
      ),
    );
  }
}
