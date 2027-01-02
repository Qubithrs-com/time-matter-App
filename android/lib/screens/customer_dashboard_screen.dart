import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import '../core/formatters.dart';
import '../core/theme.dart';
import '../data/company_data.dart';
import '../models/app_models.dart';
import '../models/loan_product.dart';
import '../services/app_store.dart';
import '../widgets/common_widgets.dart';
import 'applications_screen.dart';
import 'loan_wizard_screen.dart';
import 'notifications_screen.dart';

/// Apple HIG inspired landing screen:
/// - Clean grouped background with high-contrast Large Title
/// - Hero summary card (Wallet aesthetic) with primary/secondary actions
/// - Inset grouped list rows with tinted icon squircles & hairlines
class CustomerDashboardScreen extends StatelessWidget {
  const CustomerDashboardScreen({
    super.key,
    required this.store,
    required this.onOpenTab,
    required this.onOpenCalculator,
  });

  final AppStore store;
  final ValueChanged<int> onOpenTab;
  final ValueChanged<LoanCategory> onOpenCalculator;

  @override
  Widget build(BuildContext context) {
    final cs = Theme.of(context).colorScheme;
    final isDark = Theme.of(context).brightness == Brightness.dark;
    final user = store.currentUser!;
    final apps = store.visibleApplications;
    final docs = store.visibleDocuments;
    final pendingDocs = docs
        .where((d) =>
            d.status == DocumentStatus.pendingUpload ||
            d.status == DocumentStatus.replacementRequired)
        .length;
    final latestApp = apps.isNotEmpty ? apps.first : null;
    final unread = store.unreadNotificationsCount;
    final agent = store.findUserById(user.assignedAgentId) ??
        (store.employees.isNotEmpty ? store.employees.first : null);

    return Scaffold(
      appBar: AppBar(
        title: const Text('Time Matter'),
        actions: [
          IconButton(
            tooltip: store.isDarkMode ? 'Light mode' : 'Dark mode',
            onPressed: () {
              HapticFeedback.selectionClick();
              store.toggleThemeMode();
            },
            icon: Icon(
              store.isDarkMode
                  ? Icons.light_mode_outlined
                  : Icons.dark_mode_outlined,
            ),
          ),
          IconButton(
            tooltip: 'Notifications',
            onPressed: () => Navigator.push(
              context,
              MaterialPageRoute(
                builder: (_) => NotificationsScreen(store: store),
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
            onPressed: store.logout,
            icon: const Icon(Icons.logout_rounded),
          ),
        ],
      ),
      body: ListView(
        padding: const EdgeInsets.fromLTRB(16, 4, 16, 108),
        children: [
          Text(
            'Hi, ${user.fullName.split(' ').first}',
            style: TextStyle(
              fontSize: 30,
              fontWeight: FontWeight.w800,
              letterSpacing: -0.8,
              color: cs.onSurface,
            ),
          ),
          const SizedBox(height: 16),
          // Wallet-style Hero Card
          Container(
            padding: const EdgeInsets.all(20),
            decoration: BoxDecoration(
              borderRadius: BorderRadius.circular(22),
              gradient: LinearGradient(
                begin: Alignment.topLeft,
                end: Alignment.bottomRight,
                colors: isDark
                    ? const [Color(0xFF28282C), Color(0xFF17171A)]
                    : const [Color(0xFF1C1C1E), Color(0xFF2D2E34)],
              ),
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Text(
                      latestApp != null
                          ? 'EST. ELIGIBILITY'
                          : 'LOAN READINESS',
                      style: const TextStyle(
                        fontSize: 11,
                        fontWeight: FontWeight.w600,
                        letterSpacing: 1.2,
                        color: Color(0xFFAEAEB2),
                      ),
                    ),
                    if (latestApp != null)
                      StatusBadge.forApplication(latestApp.status),
                  ],
                ),
                const SizedBox(height: 8),
                Text(
                  latestApp != null
                      ? formatInr(latestApp.estimatedEligibleInr)
                      : 'Up to ₹50,00,000',
                  style: const TextStyle(
                    fontSize: 32,
                    fontWeight: FontWeight.w800,
                    letterSpacing: -1.0,
                    color: Colors.white,
                  ),
                ),
                if (latestApp != null) ...[
                  const SizedBox(height: 4),
                  Text(
                    '${latestApp.referenceNumber} · ${formatInr(latestApp.estimatedEmiInr)}/mo',
                    style: const TextStyle(
                      fontSize: 13,
                      color: Color(0xFFAEAEB2),
                    ),
                  ),
                ],
                const SizedBox(height: 18),
                Row(
                  children: [
                    Expanded(
                      child: FilledButton.icon(
                        onPressed: () {
                          HapticFeedback.selectionClick();
                          Navigator.push(
                            context,
                            MaterialPageRoute(
                              builder: (_) => LoanWizardScreen(store: store),
                            ),
                          );
                        },
                        icon: const Icon(Icons.add_rounded, size: 19),
                        label: const Text('Apply'),
                        style: FilledButton.styleFrom(
                          backgroundColor: AppColors.accent,
                          foregroundColor: Colors.white,
                          padding: const EdgeInsets.symmetric(vertical: 12),
                        ),
                      ),
                    ),
                    const SizedBox(width: 10),
                    Expanded(
                      child: OutlinedButton.icon(
                        onPressed: () {
                          HapticFeedback.selectionClick();
                          onOpenCalculator(LoanCategory.personal);
                        },
                        icon: const Icon(Icons.calculate_outlined, size: 18),
                        label: const Text('EMI'),
                        style: OutlinedButton.styleFrom(
                          foregroundColor: Colors.white,
                          side: const BorderSide(color: Color(0x44FFFFFF)),
                          padding: const EdgeInsets.symmetric(vertical: 12),
                        ),
                      ),
                    ),
                  ],
                ),
              ],
            ),
          ),
          const SizedBox(height: 14),
          // Metrics row
          GridView.count(
            crossAxisCount: 2,
            shrinkWrap: true,
            physics: const NeverScrollableScrollPhysics(),
            mainAxisSpacing: 10,
            crossAxisSpacing: 10,
            childAspectRatio: 1.55,
            children: [
              KpiCard(
                label: 'Applications',
                value: '${apps.length}',
                icon: Icons.description_outlined,
                color: AppColors.info,
              ),
              KpiCard(
                label: 'Pending Docs',
                value: '$pendingDocs',
                icon: Icons.upload_file_outlined,
                color: pendingDocs > 0 ? AppColors.warning : AppColors.positive,
              ),
            ],
          ),
          const SizedBox(height: 22),
          // Inset-grouped Loan Categories
          _SectionTitle('Loan Categories', cs),
          const SizedBox(height: 8),
          Card(
            child: Column(
              children: [
                for (var i = 0; i < 5; i++) ...[
                  if (i > 0)
                    const Divider(indent: 60, height: 1),
                  GroupedRowTile(
                    icon: _categoryIcon(loanProducts[i].category),
                    iconColor: _categoryColor(loanProducts[i].category),
                    title: loanProducts[i].name,
                    subtitle:
                        '${loanProducts[i].indicativeRateMin}% – ${loanProducts[i].indicativeRateMax}% p.a.',
                    onTap: () {
                      HapticFeedback.selectionClick();
                      Navigator.push(
                        context,
                        MaterialPageRoute(
                          builder: (_) => LoanWizardScreen(
                            store: store,
                            initialCategory: loanProducts[i].category,
                          ),
                        ),
                      );
                    },
                  ),
                ],
              ],
            ),
          ),
          if (apps.isNotEmpty) ...[
            const SizedBox(height: 22),
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                _SectionTitle('Recent', cs),
                TextButton(
                  onPressed: () => onOpenTab(2),
                  child: const Text('See all'),
                ),
              ],
            ),
            const SizedBox(height: 4),
            Card(
              child: Column(
                children: [
                  for (var i = 0; i < apps.take(3).length; i++) ...[
                    if (i > 0) const Divider(indent: 60, height: 1),
                    GroupedRowTile(
                      icon: Icons.receipt_long_outlined,
                      iconColor: AppColors.info,
                      title: '${apps[i].category.shortTitle} Loan',
                      subtitle:
                          '${apps[i].referenceNumber} · ${formatInr(apps[i].requestedAmountInr)}',
                      trailing: StatusBadge.forApplication(apps[i].status),
                      onTap: () => Navigator.push(
                        context,
                        MaterialPageRoute(
                          builder: (_) => ApplicationDetailScreen(
                            store: store,
                            applicationId: apps[i].id,
                          ),
                        ),
                      ),
                    ),
                  ],
                ],
              ),
            ),
          ],
          if (agent != null) ...[
            const SizedBox(height: 22),
            _SectionTitle('Officer', cs),
            const SizedBox(height: 8),
            Card(
              child: GroupedRowTile(
                icon: Icons.support_agent_rounded,
                iconColor: AppColors.accent,
                title: agent.fullName,
                subtitle: agent.branchName ?? 'Time Matter',
                trailing: TextButton(
                  onPressed: () => onOpenTab(4),
                  child: const Text('Contact'),
                ),
                onTap: () => onOpenTab(4),
              ),
            ),
          ],
        ],
      ),
    );
  }

  static IconData _categoryIcon(LoanCategory c) => switch (c) {
        LoanCategory.personal => Icons.person_outline_rounded,
        LoanCategory.business => Icons.business_center_outlined,
        LoanCategory.home => Icons.home_outlined,
        LoanCategory.mortgageLap => Icons.apartment_outlined,
        LoanCategory.car => Icons.directions_car_outlined,
        _ => Icons.account_balance_outlined,
      };

  static Color _categoryColor(LoanCategory c) => switch (c) {
        LoanCategory.personal => AppColors.info,
        LoanCategory.business => const Color(0xFF5856D6),
        LoanCategory.home => AppColors.positive,
        LoanCategory.mortgageLap => AppColors.warning,
        LoanCategory.car => AppColors.accent,
        _ => AppColors.info,
      };
}

class _SectionTitle extends StatelessWidget {
  const _SectionTitle(this.text, this.cs);
  final String text;
  final ColorScheme cs;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.only(left: 4),
      child: Text(
        text,
        style: TextStyle(
          fontSize: 17,
          fontWeight: FontWeight.w700,
          letterSpacing: -0.3,
          color: cs.onSurface,
        ),
      ),
    );
  }
}
