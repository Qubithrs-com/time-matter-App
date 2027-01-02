import 'package:flutter/material.dart';

import '../core/formatters.dart';
import '../core/theme.dart';
import '../models/app_models.dart';
import '../models/loan_product.dart';
import '../services/app_store.dart';
import '../widgets/common_widgets.dart';
import 'applications_screen.dart';
import 'notifications_screen.dart';

class EmployeeDashboardScreen extends StatefulWidget {
  const EmployeeDashboardScreen({super.key, required this.store});
  final AppStore store;

  @override
  State<EmployeeDashboardScreen> createState() =>
      _EmployeeDashboardScreenState();
}

class _EmployeeDashboardScreenState extends State<EmployeeDashboardScreen> {
  String _query = '';

  Future<void> _openAssistedDialog() async {
    final nameCtrl = TextEditingController();
    final emailCtrl = TextEditingController();
    final mobileCtrl = TextEditingController();
    final amountCtrl = TextEditingController(text: '500000');
    final incomeCtrl = TextEditingController(text: '70000');
    LoanCategory cat = LoanCategory.personal;

    final created = await showDialog<bool>(
      context: context,
      builder: (ctx) => StatefulBuilder(
        builder: (ctx, setModalState) => AlertDialog(
          backgroundColor: AppColors.surface,
          title: const Text('New Assisted Application'),
          content: SingleChildScrollView(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                const InfoDisclaimerBanner(
                  text:
                      'Creates an assisted draft that the customer must independently review and authorize before submission.',
                ),
                const SizedBox(height: 12),
                TextField(
                  controller: nameCtrl,
                  decoration: const InputDecoration(labelText: 'Customer Name'),
                ),
                const SizedBox(height: 8),
                TextField(
                  controller: mobileCtrl,
                  keyboardType: TextInputType.phone,
                  decoration: const InputDecoration(labelText: 'Mobile Number'),
                ),
                const SizedBox(height: 8),
                TextField(
                  controller: emailCtrl,
                  keyboardType: TextInputType.emailAddress,
                  decoration: const InputDecoration(labelText: 'Email Address'),
                ),
                const SizedBox(height: 8),
                DropdownButtonFormField<LoanCategory>(
                  initialValue: cat,
                  decoration: const InputDecoration(labelText: 'Loan Category'),
                  items: LoanCategory.values
                      .map((c) =>
                          DropdownMenuItem(value: c, child: Text(c.shortTitle)))
                      .toList(),
                  onChanged: (v) {
                    if (v != null) setModalState(() => cat = v);
                  },
                ),
                const SizedBox(height: 8),
                TextField(
                  controller: amountCtrl,
                  keyboardType: TextInputType.number,
                  decoration:
                      const InputDecoration(labelText: 'Requested Amount (INR)'),
                ),
                const SizedBox(height: 8),
                TextField(
                  controller: incomeCtrl,
                  keyboardType: TextInputType.number,
                  decoration:
                      const InputDecoration(labelText: 'Net Monthly Income'),
                ),
              ],
            ),
          ),
          actions: [
            TextButton(
              onPressed: () => Navigator.pop(ctx, false),
              child: const Text('Cancel'),
            ),
            FilledButton(
              onPressed: () => Navigator.pop(ctx, true),
              style: FilledButton.styleFrom(
                backgroundColor: AppColors.accent,
                foregroundColor: Colors.white,
              ),
              child: const Text('Create Draft'),
            ),
          ],
        ),
      ),
    );

    if (created == true &&
        nameCtrl.text.trim().isNotEmpty &&
        mobileCtrl.text.trim().length >= 8) {
      final app = await widget.store.createAssistedApplication(
        customerName: nameCtrl.text,
        customerEmail: emailCtrl.text.trim().isEmpty
            ? '${mobileCtrl.text.trim()}@customer.local'
            : emailCtrl.text,
        customerMobile: mobileCtrl.text,
        category: cat,
        requestedAmountInr: int.tryParse(amountCtrl.text) ?? 500000,
        tenureMonths: 60,
        netMonthlyIncomeInr: int.tryParse(incomeCtrl.text) ?? 70000,
        existingMonthlyEmisInr: 0,
      );
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text(
                'Created ${app.referenceNumber} — consent notification sent.'),
          ),
        );
      }
    }
    nameCtrl.dispose();
    emailCtrl.dispose();
    mobileCtrl.dispose();
    amountCtrl.dispose();
    incomeCtrl.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final user = widget.store.currentUser!;
    final apps = widget.store.visibleApplications;
    final docs = widget.store.visibleDocuments;
    final followUps = widget.store.visibleFollowUps;
    final unread = widget.store.unreadNotificationsCount;

    final docsToReview =
        docs.where((d) => d.status == DocumentStatus.uploaded).length;
    final submittedToLender = apps
        .where((a) =>
            a.status == ApplicationStatus.submittedToLender ||
            a.status == ApplicationStatus.lenderProcessing)
        .length;
    final dueFollowUps = followUps.where((f) => !f.completed).length;

    final filtered = apps.where((a) {
      if (_query.isEmpty) return true;
      final q = _query.toLowerCase();
      return a.customerName.toLowerCase().contains(q) ||
          a.referenceNumber.toLowerCase().contains(q) ||
          a.customerMobile.contains(q);
    }).toList();

    return Scaffold(
      appBar: AppBar(
        title: const Text('Officer CRM'),
        actions: [
          IconButton(
            tooltip: 'Notifications',
            onPressed: () => Navigator.push(
              context,
              MaterialPageRoute(
                builder: (_) => NotificationsScreen(store: widget.store),
              ),
            ),
            icon: Badge.count(
              count: unread,
              isLabelVisible: unread > 0,
              child: const Icon(Icons.notifications_outlined),
            ),
          ),
          IconButton(
            tooltip: 'Sign out',
            onPressed: widget.store.logout,
            icon: const Icon(Icons.logout),
          ),
        ],
      ),
      floatingActionButton: FloatingActionButton.extended(
        onPressed: _openAssistedDialog,
        backgroundColor: AppColors.accent,
        foregroundColor: Colors.white,
        icon: const Icon(Icons.person_add_alt_1),
        label: const Text('Assisted App'),
      ),
      body: ListView(
        padding: const EdgeInsets.fromLTRB(16, 8, 16, 88),
        children: [
          Text(
            user.fullName,
            style: const TextStyle(
              fontSize: 22,
              fontWeight: FontWeight.w700,
              color: AppColors.textPrimary,
            ),
          ),
          Text(
            '${user.employeeCode ?? 'STAFF'} · ${user.branchName ?? 'Time Matter'}',
            style: const TextStyle(fontSize: 12.5, color: AppColors.textSecondary),
          ),
          const SizedBox(height: 14),
          GridView.count(
            crossAxisCount: 2,
            shrinkWrap: true,
            physics: const NeverScrollableScrollPhysics(),
            mainAxisSpacing: 10,
            crossAxisSpacing: 10,
            childAspectRatio: 1.5,
            children: [
              KpiCard(
                label: 'Assigned Apps',
                value: '${apps.length}',
                icon: Icons.assignment_outlined,
                color: AppColors.info,
              ),
              KpiCard(
                label: 'Docs to Review',
                value: '$docsToReview',
                icon: Icons.fact_check_outlined,
                color: const Color(0xFFF5A623),
              ),
              KpiCard(
                label: 'With Lender',
                value: '$submittedToLender',
                icon: Icons.account_balance_outlined,
                color: AppColors.positive,
              ),
              KpiCard(
                label: 'Follow-ups Due',
                value: '$dueFollowUps',
                icon: Icons.schedule_outlined,
                color: AppColors.accent,
              ),
            ],
          ),
          const SizedBox(height: 18),
          TextField(
            onChanged: (v) => setState(() => _query = v),
            decoration: const InputDecoration(
              hintText: 'Search customer, mobile, or ref ID...',
              prefixIcon: Icon(Icons.search),
            ),
          ),
          const SizedBox(height: 14),
          const Text(
            'Assigned Applications',
            style: TextStyle(
              fontSize: 16,
              fontWeight: FontWeight.w600,
              color: AppColors.textPrimary,
            ),
          ),
          const SizedBox(height: 8),
          if (filtered.isEmpty)
            const EmptyStateCard(
              icon: Icons.inbox_outlined,
              title: 'No matching applications',
              subtitle:
                  'Try adjusting your search or create an assisted application.',
            )
          else
            ...filtered.map(
              (app) => Padding(
                padding: const EdgeInsets.only(bottom: 10),
                child: Card(
                  child: ListTile(
                    onTap: () => Navigator.push(
                      context,
                      MaterialPageRoute(
                        builder: (_) => ApplicationDetailScreen(
                          store: widget.store,
                          applicationId: app.id,
                        ),
                      ),
                    ),
                    title: Row(
                      children: [
                        Expanded(
                          child: Text(
                            app.customerName,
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
                      padding: const EdgeInsets.only(top: 5),
                      child: Text(
                        '${app.referenceNumber} · ${app.category.shortTitle} · ${formatInr(app.requestedAmountInr)}',
                        style: const TextStyle(
                            fontSize: 12.5, color: AppColors.textSecondary),
                      ),
                    ),
                  ),
                ),
              ),
            ),
          if (followUps.isNotEmpty) ...[
            const SizedBox(height: 16),
            const Text(
              'Follow-ups',
              style: TextStyle(
                fontSize: 16,
                fontWeight: FontWeight.w600,
                color: AppColors.textPrimary,
              ),
            ),
            const SizedBox(height: 8),
            ...followUps.map(
              (f) => Card(
                margin: const EdgeInsets.only(bottom: 8),
                child: CheckboxListTile(
                  value: f.completed,
                  onChanged: (_) => widget.store.toggleFollowUp(f.id),
                  title: Text(
                    f.customerName,
                    style: TextStyle(
                      fontSize: 13.5,
                      fontWeight: FontWeight.w600,
                      decoration: f.completed
                          ? TextDecoration.lineThrough
                          : TextDecoration.none,
                    ),
                  ),
                  subtitle: Text(
                    f.note,
                    style: const TextStyle(
                        fontSize: 12, color: AppColors.textSecondary),
                  ),
                ),
              ),
            ),
          ],
        ],
      ),
    );
  }
}
