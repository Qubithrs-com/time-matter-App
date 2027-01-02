import 'package:flutter/material.dart';

import '../core/formatters.dart';
import '../core/theme.dart';
import '../models/app_models.dart';
import '../services/app_store.dart';
import '../widgets/common_widgets.dart';

class EmployeeDocumentsScreen extends StatelessWidget {
  const EmployeeDocumentsScreen({super.key, required this.store});
  final AppStore store;

  Future<void> _showSalaryModal(BuildContext context, LoanDocument doc) async {
    final ext = doc.salaryExtraction ??
        await store.runSalaryExtraction(doc.id);
    if (!context.mounted) return;
    final netCtrl = TextEditingController(text: '${ext.netSalaryInr}');
    final grossCtrl = TextEditingController(text: '${ext.grossSalaryInr}');
    await showDialog<void>(
      context: context,
      builder: (ctx) => AlertDialog(
        backgroundColor: AppColors.surface,
        title: const Text('Salary Slip Extraction Review'),
        content: SingleChildScrollView(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              InfoDisclaimerBanner(
                text:
                    'Simulated OCR (${ext.confidencePct}% confidence). Reviewer verification is required before financial use.',
              ),
              const SizedBox(height: 12),
              Text('Employee: ${ext.employeeName}'),
              Text('Employer: ${ext.employerName}'),
              Text('Month: ${ext.salaryMonth}'),
              const SizedBox(height: 12),
              TextField(
                controller: grossCtrl,
                keyboardType: TextInputType.number,
                decoration:
                    const InputDecoration(labelText: 'Gross Salary (INR)'),
              ),
              const SizedBox(height: 10),
              TextField(
                controller: netCtrl,
                keyboardType: TextInputType.number,
                decoration:
                    const InputDecoration(labelText: 'Net Salary (INR)'),
              ),
            ],
          ),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(ctx),
            child: const Text('Close'),
          ),
          FilledButton(
            onPressed: () async {
              await store.verifySalaryExtraction(
                documentId: doc.id,
                verified: SalaryExtraction(
                  employeeName: ext.employeeName,
                  employerName: ext.employerName,
                  salaryMonth: ext.salaryMonth,
                  grossSalaryInr:
                      int.tryParse(grossCtrl.text) ?? ext.grossSalaryInr,
                  netSalaryInr: int.tryParse(netCtrl.text) ?? ext.netSalaryInr,
                  allowancesInr: ext.allowancesInr,
                  deductionsInr: ext.deductionsInr,
                  confidencePct: ext.confidencePct,
                  verifiedByReviewer: true,
                ),
              );
              if (ctx.mounted) Navigator.pop(ctx);
            },
            style: FilledButton.styleFrom(
              backgroundColor: AppColors.accent,
              foregroundColor: Colors.white,
            ),
            child: const Text('Confirm Verified'),
          ),
        ],
      ),
    );
    netCtrl.dispose();
    grossCtrl.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final docs = store.visibleDocuments;
    return Scaffold(
      appBar: AppBar(title: const Text('Document Workspace')),
      body: docs.isEmpty
          ? const Padding(
              padding: EdgeInsets.all(20),
              child: EmptyStateCard(
                icon: Icons.folder_off_outlined,
                title: 'No documents in queue',
                subtitle:
                    'Documents uploaded on assigned applications will appear here.',
              ),
            )
          : ListView.separated(
              padding: const EdgeInsets.all(16),
              itemCount: docs.length,
              separatorBuilder: (_, __) => const SizedBox(height: 10),
              itemBuilder: (context, index) {
                final doc = docs[index];
                return Card(
                  child: Padding(
                    padding: const EdgeInsets.all(14),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Row(
                          children: [
                            Expanded(
                              child: Text(
                                doc.name,
                                style: const TextStyle(
                                  fontSize: 14.5,
                                  fontWeight: FontWeight.w600,
                                  color: AppColors.textPrimary,
                                ),
                              ),
                            ),
                            StatusBadge.forDocument(doc.status),
                          ],
                        ),
                        const SizedBox(height: 4),
                        Text(
                          '${doc.fileName} · ${doc.fileSizeKb} KB · ${doc.category.label}',
                          style: const TextStyle(
                              fontSize: 12, color: AppColors.textSecondary),
                        ),
                        if (doc.salaryExtraction != null) ...[
                          const SizedBox(height: 6),
                          Text(
                            'OCR Net Salary: ${formatInr(doc.salaryExtraction!.netSalaryInr)} (${doc.salaryExtraction!.verifiedByReviewer ? 'Verified' : 'Needs Review'})',
                            style: const TextStyle(
                                fontSize: 12, color: AppColors.accentText),
                          ),
                        ],
                        const SizedBox(height: 10),
                        Wrap(
                          spacing: 8,
                          runSpacing: 6,
                          children: [
                            ActionChip(
                              avatar: const Icon(Icons.download, size: 16),
                              label: const Text('Download'),
                              onPressed: () async {
                                try {
                                  final msg = await store
                                      .downloadDocumentAuthorized(doc.id);
                                  if (context.mounted) {
                                    ScaffoldMessenger.of(context).showSnackBar(
                                      SnackBar(content: Text(msg)),
                                    );
                                  }
                                } on StoreException catch (e) {
                                  if (context.mounted) {
                                    ScaffoldMessenger.of(context).showSnackBar(
                                      SnackBar(content: Text(e.message)),
                                    );
                                  }
                                }
                              },
                            ),
                            if (doc.status != DocumentStatus.verified)
                              ActionChip(
                                avatar: const Icon(Icons.check_circle_outline,
                                    size: 16, color: AppColors.positive),
                                label: const Text('Verify'),
                                onPressed: () => store.reviewDocument(
                                  documentId: doc.id,
                                  decision: DocumentStatus.verified,
                                ),
                              ),
                            ActionChip(
                              avatar: const Icon(Icons.refresh,
                                  size: 16, color: AppColors.negative),
                              label: const Text('Replace'),
                              onPressed: () => store.reviewDocument(
                                documentId: doc.id,
                                decision: DocumentStatus.replacementRequired,
                                rejectionReason: 'Please upload a clearer copy.',
                              ),
                            ),
                            if (doc.category == DocumentCategory.income)
                              ActionChip(
                                avatar: const Icon(Icons.document_scanner,
                                    size: 16),
                                label: const Text('Extract Salary'),
                                onPressed: () => _showSalaryModal(context, doc),
                              ),
                          ],
                        ),
                      ],
                    ),
                  ),
                );
              },
            ),
    );
  }
}
