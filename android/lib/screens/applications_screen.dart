import 'package:flutter/material.dart';

import '../core/formatters.dart';
import '../core/theme.dart';
import '../models/app_models.dart';
import '../services/app_store.dart';
import '../widgets/common_widgets.dart';
import 'loan_wizard_screen.dart';

class ApplicationsScreen extends StatelessWidget {
  const ApplicationsScreen({super.key, required this.store});
  final AppStore store;

  @override
  Widget build(BuildContext context) {
    final apps = store.visibleApplications;
    return Scaffold(
      appBar: AppBar(
        title: const Text('My Applications'),
        actions: [
          IconButton(
            tooltip: 'New Application',
            onPressed: () => Navigator.push(
              context,
              MaterialPageRoute(
                builder: (_) => LoanWizardScreen(store: store),
              ),
            ),
            icon: const Icon(Icons.add),
          ),
        ],
      ),
      body: apps.isEmpty
          ? Padding(
              padding: const EdgeInsets.all(20),
              child: EmptyStateCard(
                icon: Icons.description_outlined,
                title: 'No applications yet',
                subtitle: 'Apply for a loan to track every stage here.',
                actionLabel: 'Apply Now',
                onAction: () => Navigator.push(
                  context,
                  MaterialPageRoute(
                    builder: (_) => LoanWizardScreen(store: store),
                  ),
                ),
              ),
            )
          : ListView.separated(
              padding: const EdgeInsets.all(16),
              itemCount: apps.length,
              separatorBuilder: (_, __) => const SizedBox(height: 10),
              itemBuilder: (context, index) {
                final app = apps[index];
                return Card(
                  child: ListTile(
                    onTap: () => Navigator.push(
                      context,
                      MaterialPageRoute(
                        builder: (_) => ApplicationDetailScreen(
                          store: store,
                          applicationId: app.id,
                        ),
                      ),
                    ),
                    title: Row(
                      children: [
                        Expanded(
                          child: Text(
                            '${app.category.shortTitle} Loan',
                            style: const TextStyle(
                              fontWeight: FontWeight.w600,
                              color: AppColors.textPrimary,
                            ),
                          ),
                        ),
                        StatusBadge.forApplication(app.status),
                      ],
                    ),
                    subtitle: Padding(
                      padding: const EdgeInsets.only(top: 6),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            '${app.referenceNumber} · ${formatInr(app.requestedAmountInr)} · ${app.tenureMonths}m',
                            style: const TextStyle(
                                fontSize: 12.5, color: AppColors.textSecondary),
                          ),
                          const SizedBox(height: 2),
                          Text(
                            'Source: ${app.source.label}',
                            style: const TextStyle(
                                fontSize: 11.5, color: AppColors.textMuted),
                          ),
                        ],
                      ),
                    ),
                  ),
                );
              },
            ),
    );
  }
}

class ApplicationDetailScreen extends StatelessWidget {
  const ApplicationDetailScreen({
    super.key,
    required this.store,
    required this.applicationId,
  });

  final AppStore store;
  final String applicationId;

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: store,
      builder: (context, _) {
        final app = store.visibleApplications
            .cast<LoanApplication?>()
            .firstWhere((a) => a?.id == applicationId, orElse: () => null);
        if (app == null) {
          return Scaffold(
            appBar: AppBar(title: const Text('Application')),
            body: const Center(
              child: Text('Application not found or access denied.'),
            ),
          );
        }
        final user = store.currentUser!;
        final docs = store.visibleDocuments
            .where((d) => d.applicationId == app.id)
            .toList();
        final isCustomer = user.role == UserRole.customer;

        return Scaffold(
          appBar: AppBar(title: Text(app.referenceNumber)),
          body: ListView(
            padding: const EdgeInsets.fromLTRB(16, 12, 16, 30),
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
                          Text(
                            '${app.category.shortTitle} Loan',
                            style: const TextStyle(
                              fontSize: 18,
                              fontWeight: FontWeight.w700,
                              color: AppColors.textPrimary,
                            ),
                          ),
                          StatusBadge.forApplication(app.status),
                        ],
                      ),
                      const SizedBox(height: 6),
                      Text(
                        app.status.customerDescription,
                        style: const TextStyle(
                            fontSize: 13, color: AppColors.textSecondary),
                      ),
                      const Divider(height: 22),
                      _DetailLine('Customer', app.customerName),
                      _DetailLine(
                          'Requested Amount', formatInr(app.requestedAmountInr)),
                      _DetailLine('Tenure', '${app.tenureMonths} months'),
                      _DetailLine('Indicative EMI',
                          '${formatInr(app.estimatedEmiInr)}/mo'),
                      _DetailLine('Est. Eligibility',
                          formatInr(app.estimatedEligibleInr)),
                      _DetailLine('Policy Version', app.policyVersion),
                      _DetailLine('Source', app.source.label),
                      _DetailLine('Assigned Officer',
                          app.assignedEmployeeName ?? 'Unassigned'),
                    ],
                  ),
                ),
              ),
              if (isCustomer &&
                  app.source == ApplicationSource.agentAssisted &&
                  !app.assistedCustomerAuthorized) ...[
                const SizedBox(height: 12),
                Card(
                  color: AppColors.accentSoft,
                  child: Padding(
                    padding: const EdgeInsets.all(16),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const Text(
                          'Independent Customer Authorization Required',
                          style: TextStyle(
                            fontWeight: FontWeight.w700,
                            color: AppColors.textPrimary,
                          ),
                        ),
                        const SizedBox(height: 6),
                        const Text(
                          'Your officer prepared this assisted application. Please review all values and authorize submission yourself.',
                          style: TextStyle(
                              fontSize: 12.5, color: AppColors.textSecondary),
                        ),
                        const SizedBox(height: 12),
                        SizedBox(
                          width: double.infinity,
                          child: FilledButton(
                            onPressed: () async {
                              await store.authorizeAssistedApplication(app.id);
                              if (context.mounted) {
                                ScaffoldMessenger.of(context).showSnackBar(
                                  const SnackBar(
                                    content: Text(
                                        'Consent recorded & application submitted.'),
                                  ),
                                );
                              }
                            },
                            style: FilledButton.styleFrom(
                              backgroundColor: AppColors.accent,
                              foregroundColor: Colors.white,
                            ),
                            child: const Text('Authorize & Submit'),
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
              ],
              if (!isCustomer && !app.status.isTerminal) ...[
                const SizedBox(height: 12),
                Card(
                  child: Padding(
                    padding: const EdgeInsets.all(14),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        const Text('Update Workflow Status',
                            style: TextStyle(
                                fontWeight: FontWeight.w600,
                                color: AppColors.textPrimary)),
                        const SizedBox(height: 10),
                        Wrap(
                          spacing: 8,
                          runSpacing: 8,
                          children: [
                            ApplicationStatus.documentsUnderReview,
                            ApplicationStatus.eligibilityAssessment,
                            ApplicationStatus.readyForLender,
                            ApplicationStatus.submittedToLender,
                            ApplicationStatus.moreInfoRequired,
                          ]
                              .where((s) => s != app.status)
                              .map(
                                (s) => ActionChip(
                                  label: Text(s.label),
                                  onPressed: () async {
                                    try {
                                      await store.updateApplicationStatus(
                                        applicationId: app.id,
                                        nextStatus: s,
                                        reason: 'Updated by ${user.fullName}.',
                                      );
                                      if (context.mounted) {
                                        ScaffoldMessenger.of(context)
                                            .showSnackBar(
                                          SnackBar(
                                              content:
                                                  Text('Moved to ${s.label}')),
                                        );
                                      }
                                    } on StoreException catch (e) {
                                      if (context.mounted) {
                                        ScaffoldMessenger.of(context)
                                            .showSnackBar(
                                          SnackBar(content: Text(e.message)),
                                        );
                                      }
                                    }
                                  },
                                ),
                              )
                              .toList(),
                        ),
                      ],
                    ),
                  ),
                ),
              ],
              const SizedBox(height: 18),
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  const Text(
                    'Documents',
                    style: TextStyle(
                      fontSize: 16,
                      fontWeight: FontWeight.w600,
                      color: AppColors.textPrimary,
                    ),
                  ),
                  TextButton.icon(
                    onPressed: () async {
                      await store.uploadDocument(
                        applicationId: app.id,
                        name: 'Supporting Document',
                        documentType: 'SUPPORTING',
                        category: DocumentCategory.income,
                        fileName:
                            'doc_${DateTime.now().millisecondsSinceEpoch}.pdf',
                      );
                      if (context.mounted) {
                        ScaffoldMessenger.of(context).showSnackBar(
                          const SnackBar(
                              content: Text('Document uploaded securely.')),
                        );
                      }
                    },
                    icon: const Icon(Icons.upload_file, size: 16),
                    label: const Text('Upload'),
                  ),
                ],
              ),
              if (docs.isEmpty)
                const Text(
                  'No documents uploaded yet.',
                  style: TextStyle(color: AppColors.textMuted),
                )
              else
                ...docs.map(
                  (d) => Padding(
                    padding: const EdgeInsets.only(bottom: 8),
                    child: Card(
                      child: ListTile(
                        title: Text(d.name,
                            style: const TextStyle(
                                fontSize: 13.5, fontWeight: FontWeight.w600)),
                        subtitle: Text(
                          '${d.fileName} · ${d.fileSizeKb} KB',
                          style: const TextStyle(
                              fontSize: 12, color: AppColors.textSecondary),
                        ),
                        trailing: StatusBadge.forDocument(d.status),
                      ),
                    ),
                  ),
                ),
              const SizedBox(height: 18),
              const Text(
                'Status Timeline',
                style: TextStyle(
                  fontSize: 16,
                  fontWeight: FontWeight.w600,
                  color: AppColors.textPrimary,
                ),
              ),
              const SizedBox(height: 8),
              ...app.history.reversed.map(
                (h) => Padding(
                  padding: const EdgeInsets.only(bottom: 8),
                  child: Card(
                    child: ListTile(
                      dense: true,
                      leading: const Icon(Icons.history,
                          size: 18, color: AppColors.accentText),
                      title: Text('${h.fromStatus} → ${h.toStatus}',
                          style: const TextStyle(
                              fontSize: 12.5, fontWeight: FontWeight.w600)),
                      subtitle: Text(
                        '${h.actorName} (${h.actorRole}) · ${h.reason}',
                        style: const TextStyle(
                            fontSize: 11.5, color: AppColors.textSecondary),
                      ),
                    ),
                  ),
                ),
              ),
              if (isCustomer && app.status == ApplicationStatus.draft) ...[
                const SizedBox(height: 14),
                FilledButton.icon(
                  onPressed: () => Navigator.push(
                    context,
                    MaterialPageRoute(
                      builder: (_) =>
                          LoanWizardScreen(store: store, draft: app),
                    ),
                  ),
                  icon: const Icon(Icons.edit_outlined),
                  label: const Text('Resume Draft Wizard'),
                  style: FilledButton.styleFrom(
                    backgroundColor: AppColors.accent,
                    foregroundColor: Colors.white,
                  ),
                ),
              ],
            ],
          ),
        );
      },
    );
  }
}

class _DetailLine extends StatelessWidget {
  const _DetailLine(this.label, this.value);
  final String label;
  final String value;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 4),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(label,
              style: const TextStyle(
                  fontSize: 12.5, color: AppColors.textSecondary)),
          Text(value,
              style: const TextStyle(
                  fontSize: 12.5,
                  fontWeight: FontWeight.w600,
                  color: AppColors.textPrimary)),
        ],
      ),
    );
  }
}
