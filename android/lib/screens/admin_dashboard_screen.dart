import 'package:flutter/material.dart';

import '../core/formatters.dart';
import '../core/theme.dart';
import '../data/company_data.dart';
import '../models/app_models.dart';
import '../services/app_store.dart';
import '../widgets/common_widgets.dart';
import 'applications_screen.dart';

class AdminDashboardScreen extends StatelessWidget {
  const AdminDashboardScreen({super.key, required this.store});
  final AppStore store;

  Future<void> _showAddEmployeeDialog(BuildContext context) async {
    final nameCtrl = TextEditingController();
    final emailCtrl = TextEditingController();
    final mobileCtrl = TextEditingController();
    final codeCtrl = TextEditingController(text: 'EMP-103');
    final deptCtrl = TextEditingController(text: 'Retail Lending');
    String branchId = AppStore.branches.first.id;

    final ok = await showDialog<bool>(
      context: context,
      builder: (ctx) => StatefulBuilder(
        builder: (ctx, setState) => AlertDialog(
          backgroundColor: AppColors.surface,
          title: const Text('Add Employee'),
          content: SingleChildScrollView(
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                TextField(
                  controller: nameCtrl,
                  decoration: const InputDecoration(labelText: 'Full Name'),
                ),
                const SizedBox(height: 8),
                TextField(
                  controller: codeCtrl,
                  decoration: const InputDecoration(labelText: 'Employee Code'),
                ),
                const SizedBox(height: 8),
                TextField(
                  controller: emailCtrl,
                  decoration: const InputDecoration(labelText: 'Email'),
                ),
                const SizedBox(height: 8),
                TextField(
                  controller: mobileCtrl,
                  decoration: const InputDecoration(labelText: 'Mobile'),
                ),
                const SizedBox(height: 8),
                TextField(
                  controller: deptCtrl,
                  decoration: const InputDecoration(labelText: 'Department'),
                ),
                const SizedBox(height: 8),
                DropdownButtonFormField<String>(
                  initialValue: branchId,
                  decoration: const InputDecoration(labelText: 'Branch'),
                  items: AppStore.branches
                      .map((b) =>
                          DropdownMenuItem(value: b.id, child: Text(b.name)))
                      .toList(),
                  onChanged: (v) {
                    if (v != null) setState(() => branchId = v);
                  },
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
              child: const Text('Create'),
            ),
          ],
        ),
      ),
    );
    if (ok == true && nameCtrl.text.trim().isNotEmpty) {
      await store.createEmployee(
        fullName: nameCtrl.text,
        email: emailCtrl.text.trim().isEmpty
            ? '${codeCtrl.text.toLowerCase()}@timematterdigitalfinance.com'
            : emailCtrl.text,
        mobile: mobileCtrl.text.trim().isEmpty ? '9820000099' : mobileCtrl.text,
        employeeCode: codeCtrl.text,
        branchId: branchId,
        department: deptCtrl.text,
      );
    }
    nameCtrl.dispose();
    emailCtrl.dispose();
    mobileCtrl.dispose();
    codeCtrl.dispose();
    deptCtrl.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final apps = store.visibleApplications;
    final emps = store.employees;
    final customers = store.customers;
    final approved = apps
        .where((a) =>
            a.status == ApplicationStatus.approved ||
            a.status == ApplicationStatus.disbursed)
        .length;

    return DefaultTabController(
      length: 4,
      child: Scaffold(
        appBar: AppBar(
          title: const Text('Admin Control Centre'),
          actions: [
            IconButton(
              tooltip: 'Sign out',
              onPressed: store.logout,
              icon: const Icon(Icons.logout),
            ),
          ],
          bottom: const TabBar(
            isScrollable: true,
            tabAlignment: TabAlignment.start,
            tabs: [
              Tab(text: 'Overview'),
              Tab(text: 'Employees'),
              Tab(text: 'Applications'),
              Tab(text: 'Audit Logs'),
            ],
          ),
        ),
        body: TabBarView(
          children: [
            // Overview
            ListView(
              padding: const EdgeInsets.all(16),
              children: [
                GridView.count(
                  crossAxisCount: 2,
                  shrinkWrap: true,
                  physics: const NeverScrollableScrollPhysics(),
                  mainAxisSpacing: 10,
                  crossAxisSpacing: 10,
                  childAspectRatio: 1.45,
                  children: [
                    KpiCard(
                      label: 'Customers',
                      value: '${customers.length}',
                      icon: Icons.people_outline,
                      color: AppColors.info,
                    ),
                    KpiCard(
                      label: 'Employees',
                      value: '${emps.length}',
                      icon: Icons.badge_outlined,
                      color: AppColors.accent,
                    ),
                    KpiCard(
                      label: 'Applications',
                      value: '${apps.length}',
                      icon: Icons.description_outlined,
                      color: const Color(0xFFF5A623),
                    ),
                    KpiCard(
                      label: 'Approved / Disb.',
                      value: '$approved',
                      icon: Icons.verified_outlined,
                      color: AppColors.positive,
                    ),
                  ],
                ),
                const SizedBox(height: 18),
                const Text(
                  'Branches',
                  style: TextStyle(fontSize: 16, fontWeight: FontWeight.w600),
                ),
                const SizedBox(height: 8),
                ...AppStore.branches.map(
                  (b) => Card(
                    margin: const EdgeInsets.only(bottom: 8),
                    child: ListTile(
                      leading: const Icon(Icons.location_city,
                          color: AppColors.accentText),
                      title: Text('${b.name} (${b.code})',
                          style: const TextStyle(fontWeight: FontWeight.w600)),
                      subtitle: Text(b.address,
                          style: const TextStyle(
                              fontSize: 12, color: AppColors.textSecondary)),
                    ),
                  ),
                ),
                const SizedBox(height: 12),
                const Text(
                  'Configured Products',
                  style: TextStyle(fontSize: 16, fontWeight: FontWeight.w600),
                ),
                const SizedBox(height: 8),
                ...loanProducts.map(
                  (p) => Card(
                    margin: const EdgeInsets.only(bottom: 8),
                    child: ListTile(
                      title: Text(p.name,
                          style: const TextStyle(
                              fontSize: 13.5, fontWeight: FontWeight.w600)),
                      subtitle: Text(
                        '${formatInr(p.minAmountInr)} – ${formatInr(p.maxAmountInr)} · ${p.indicativeRateMin}%–${p.indicativeRateMax}%',
                        style: const TextStyle(
                            fontSize: 12, color: AppColors.textSecondary),
                      ),
                    ),
                  ),
                ),
              ],
            ),
            // Employees
            ListView(
              padding: const EdgeInsets.all(16),
              children: [
                SizedBox(
                  width: double.infinity,
                  child: FilledButton.icon(
                    onPressed: () => _showAddEmployeeDialog(context),
                    icon: const Icon(Icons.person_add),
                    label: const Text('Add Employee'),
                    style: FilledButton.styleFrom(
                      backgroundColor: AppColors.accent,
                      foregroundColor: Colors.white,
                    ),
                  ),
                ),
                const SizedBox(height: 12),
                ...emps.map(
                  (e) => Card(
                    margin: const EdgeInsets.only(bottom: 10),
                    child: SwitchListTile(
                      value: e.isActive,
                      onChanged: (_) => store.toggleUserActive(e.id),
                      title: Text(
                        '${e.fullName} (${e.employeeCode ?? ''})',
                        style: const TextStyle(fontWeight: FontWeight.w600),
                      ),
                      subtitle: Text(
                        '${e.department ?? 'Lending'} · ${e.branchName ?? ''}',
                        style: const TextStyle(
                            fontSize: 12, color: AppColors.textSecondary),
                      ),
                    ),
                  ),
                ),
              ],
            ),
            // Applications
            ListView.separated(
              padding: const EdgeInsets.all(16),
              itemCount: apps.length,
              separatorBuilder: (_, __) => const SizedBox(height: 10),
              itemBuilder: (context, index) {
                final a = apps[index];
                return Card(
                  child: ListTile(
                    onTap: () => Navigator.push(
                      context,
                      MaterialPageRoute(
                        builder: (_) => ApplicationDetailScreen(
                          store: store,
                          applicationId: a.id,
                        ),
                      ),
                    ),
                    title: Row(
                      children: [
                        Expanded(
                          child: Text(
                            '${a.referenceNumber} · ${a.customerName}',
                            style: const TextStyle(
                                fontSize: 13.5, fontWeight: FontWeight.w600),
                          ),
                        ),
                        StatusBadge.forApplication(a.status),
                      ],
                    ),
                    subtitle: Text(
                      '${a.category.shortTitle} · ${formatInr(a.requestedAmountInr)} · Officer: ${a.assignedEmployeeName ?? 'Unassigned'}',
                      style: const TextStyle(
                          fontSize: 12, color: AppColors.textSecondary),
                    ),
                  ),
                );
              },
            ),
            // Audit logs
            ListView.separated(
              padding: const EdgeInsets.all(16),
              itemCount: store.auditLogs.length,
              separatorBuilder: (_, __) => const SizedBox(height: 8),
              itemBuilder: (context, index) {
                final log = store.auditLogs[index];
                final allowed = log.outcome == 'ALLOWED';
                return Card(
                  child: ListTile(
                    dense: true,
                    leading: Icon(
                      allowed
                          ? Icons.verified_user_outlined
                          : Icons.gpp_bad_outlined,
                      color: allowed ? AppColors.positive : AppColors.negative,
                      size: 20,
                    ),
                    title: Text(
                      '${log.action} · ${log.outcome}',
                      style: const TextStyle(
                          fontSize: 12.5, fontWeight: FontWeight.w600),
                    ),
                    subtitle: Text(
                      '${log.actorName} (${log.actorRole}) — ${log.details}',
                      style: const TextStyle(
                          fontSize: 11.5, color: AppColors.textSecondary),
                    ),
                  ),
                );
              },
            ),
          ],
        ),
      ),
    );
  }
}
