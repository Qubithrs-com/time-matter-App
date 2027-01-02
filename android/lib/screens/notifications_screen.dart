import 'package:flutter/material.dart';

import '../core/theme.dart';
import '../services/app_store.dart';
import '../widgets/common_widgets.dart';

class NotificationsScreen extends StatelessWidget {
  const NotificationsScreen({super.key, required this.store});
  final AppStore store;

  @override
  Widget build(BuildContext context) {
    final items = store.myNotifications;
    return Scaffold(
      appBar: AppBar(
        title: const Text('Notifications'),
        actions: [
          if (items.any((n) => !n.read))
            TextButton(
              onPressed: store.markAllNotificationsRead,
              child: const Text('Mark all read'),
            ),
        ],
      ),
      body: items.isEmpty
          ? const Padding(
              padding: EdgeInsets.all(20),
              child: EmptyStateCard(
                icon: Icons.notifications_none,
                title: 'All caught up',
                subtitle:
                    'Updates about applications, consent requests, and document reviews will appear here.',
              ),
            )
          : ListView.separated(
              padding: const EdgeInsets.all(16),
              itemCount: items.length,
              separatorBuilder: (_, __) => const SizedBox(height: 10),
              itemBuilder: (context, index) {
                final n = items[index];
                return Card(
                  color: n.read ? AppColors.surface : AppColors.surfaceRaised,
                  child: ListTile(
                    onTap: () => store.markNotificationRead(n.id),
                    leading: CircleAvatar(
                      backgroundColor: n.read
                          ? AppColors.border
                          : AppColors.accentSoft,
                      child: Icon(
                        Icons.notifications_outlined,
                        size: 20,
                        color: n.read
                            ? AppColors.textMuted
                            : AppColors.accentText,
                      ),
                    ),
                    title: Text(
                      n.title,
                      style: TextStyle(
                        fontSize: 14,
                        fontWeight:
                            n.read ? FontWeight.w500 : FontWeight.w700,
                        color: AppColors.textPrimary,
                      ),
                    ),
                    subtitle: Text(
                      n.message,
                      style: const TextStyle(
                        fontSize: 12.5,
                        color: AppColors.textSecondary,
                      ),
                    ),
                    trailing: n.read
                        ? null
                        : Container(
                            width: 8,
                            height: 8,
                            decoration: const BoxDecoration(
                              color: AppColors.accent,
                              shape: BoxShape.circle,
                            ),
                          ),
                  ),
                );
              },
            ),
    );
  }
}
