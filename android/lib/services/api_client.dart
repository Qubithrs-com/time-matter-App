import 'dart:convert';

import 'package:http/http.dart' as http;
import 'package:shared_preferences/shared_preferences.dart';

/// Optional backend origin configured at build time via:
/// `flutter run --dart-define=API_BASE_URL=https://api.example.com`
/// When omitted or unreachable, enquiries queue safely on device.
const String _apiBaseUrl = String.fromEnvironment('API_BASE_URL', defaultValue: '');

class SubmissionResult {
  const SubmissionResult({
    required this.referenceId,
    required this.savedOffline,
  });

  final String referenceId;
  final bool savedOffline;
}

class ApiClient {
  static const _offlineEnquiriesKey = 'tm_offline_enquiries_v1';
  static const _offlineGrievancesKey = 'tm_offline_grievances_v1';

  bool get hasRemoteApi => _apiBaseUrl.trim().isNotEmpty;

  String get _base => _apiBaseUrl.trim().replaceAll(RegExp(r'/+$'), '');

  Future<SubmissionResult> submitEnquiry(Map<String, dynamic> payload) async {
    if (hasRemoteApi) {
      try {
        final res = await http
            .post(
              Uri.parse('$_base/api/v1/public/enquiry'),
              headers: const {'Content-Type': 'application/json'},
              body: jsonEncode(payload),
            )
            .timeout(const Duration(seconds: 10));
        if (res.statusCode >= 200 && res.statusCode < 300) {
          final data = jsonDecode(res.body) as Map<String, dynamic>;
          final enquiry = data['enquiry'] as Map<String, dynamic>?;
          return SubmissionResult(
            referenceId: (enquiry?['id'] ?? 'SUBMITTED').toString(),
            savedOffline: false,
          );
        }
      } catch (_) {
        // Fall through to local offline queue.
      }
    }

    final ref = 'LOCAL-ENQ-${DateTime.now().millisecondsSinceEpoch}';
    await _saveOffline(_offlineEnquiriesKey, {
      ...payload,
      'id': ref,
      'createdAt': DateTime.now().toIso8601String(),
    });
    return SubmissionResult(referenceId: ref, savedOffline: true);
  }

  Future<SubmissionResult> submitGrievance(Map<String, dynamic> payload) async {
    if (hasRemoteApi) {
      try {
        final res = await http
            .post(
              Uri.parse('$_base/api/v1/public/grievance'),
              headers: const {'Content-Type': 'application/json'},
              body: jsonEncode(payload),
            )
            .timeout(const Duration(seconds: 10));
        if (res.statusCode >= 200 && res.statusCode < 300) {
          final data = jsonDecode(res.body) as Map<String, dynamic>;
          final grv = data['grievance'] as Map<String, dynamic>?;
          return SubmissionResult(
            referenceId: (grv?['ticketNumber'] ?? 'SUBMITTED').toString(),
            savedOffline: false,
          );
        }
      } catch (_) {
        // Fall through to local offline queue.
      }
    }

    final stamp = DateTime.now().millisecondsSinceEpoch.toString();
    final ref = 'GRV-LOCAL-${stamp.substring(stamp.length - 4)}';
    await _saveOffline(_offlineGrievancesKey, {
      ...payload,
      'ticketNumber': ref,
      'createdAt': DateTime.now().toIso8601String(),
    });
    return SubmissionResult(referenceId: ref, savedOffline: true);
  }

  Future<void> _saveOffline(String key, Map<String, dynamic> record) async {
    final prefs = await SharedPreferences.getInstance();
    final raw = prefs.getString(key);
    final list = raw != null
        ? (jsonDecode(raw) as List<dynamic>)
        : <dynamic>[];
    list.insert(0, record);
    await prefs.setString(key, jsonEncode(list.take(50).toList()));
  }
}
