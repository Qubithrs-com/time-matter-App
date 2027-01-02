import 'dart:convert';

import 'package:flutter/material.dart';
import 'package:shared_preferences/shared_preferences.dart';

import '../models/app_models.dart';
import '../models/loan_product.dart';
import 'financial_engine.dart';

class StoreException implements Exception {
  const StoreException(this.message);
  final String message;

  @override
  String toString() => message;
}

/// Pure-Flutter persistent state store with RBAC guards, workflow validation,
/// offline persistence (non-sensitive JSON), and immutable audit logging.
///
/// NOTE: Credentials and OTP flows in standalone mode are local sandbox
/// simulations. Connect to the authenticated `/api/v1` backend before live use.
class AppStore extends ChangeNotifier {
  static const _storageKey = 'tm_finance_store_v2';
  static const _sessionUserKey = 'tm_finance_session_user_id_v2';
  static const _themeModeKey = 'tm_finance_theme_mode_v1';
  static const _onboardedUsersKey = 'tm_finance_onboarded_users_v1';
  static const _rememberMeKey = 'tm_finance_remember_me_v1';
  static const _rememberedIdKey = 'tm_finance_remembered_id_v1';

  static const branches = <BranchInfo>[
    BranchInfo(
      id: 'br-mum-hq',
      code: 'MUM-HQ',
      name: 'Mumbai Head Office',
      city: 'Mumbai',
      address:
          'Office 212, E Wing, Kailash Industrial Complex, Vikhroli West, Mumbai 400079',
    ),
    BranchInfo(
      id: 'br-pun-01',
      code: 'PUN-01',
      name: 'Pune Regional Desk',
      city: 'Pune',
      address: 'Baner Road Financial Hub, Pune 411045',
    ),
  ];

  final List<AppUser> _users = [];
  final List<LoanApplication> _applications = [];
  final List<LoanDocument> _documents = [];
  final List<FollowUpItem> _followUps = [];
  final List<AppNotification> _notifications = [];
  final List<AuditLogEntry> _auditLogs = [];
  final Set<String> _onboardedUserIds = {};

  ThemeMode _themeMode = ThemeMode.light;
  bool _rememberMe = true;
  String _rememberedIdentifier = '';
  AppUser? _currentUser;
  bool _initialized = false;
  int _seq = 100;

  bool get initialized => _initialized;
  ThemeMode get themeMode => _themeMode;
  bool get isDarkMode => _themeMode == ThemeMode.dark;
  bool get rememberMe => _rememberMe;
  String get rememberedIdentifier => _rememberedIdentifier;
  AppUser? get currentUser => _currentUser;
  bool get isAuthenticated => _currentUser != null;

  Future<void> saveLoginPreference({
    required bool rememberMe,
    required String identifier,
  }) async {
    _rememberMe = rememberMe;
    _rememberedIdentifier = rememberMe ? identifier.trim() : '';
    try {
      final prefs = await SharedPreferences.getInstance();
      await prefs.setBool(_rememberMeKey, _rememberMe);
      if (_rememberMe && _rememberedIdentifier.isNotEmpty) {
        await prefs.setString(_rememberedIdKey, _rememberedIdentifier);
      } else {
        await prefs.remove(_rememberedIdKey);
      }
    } catch (_) {}
  }

  bool get needsCustomerOnboarding {
    final user = _currentUser;
    if (user == null || user.role != UserRole.customer) return false;
    return !_onboardedUserIds.contains(user.id);
  }

  Future<void> toggleThemeMode() async {
    _themeMode =
        _themeMode == ThemeMode.dark ? ThemeMode.light : ThemeMode.dark;
    notifyListeners();
    try {
      final prefs = await SharedPreferences.getInstance();
      await prefs.setString(
        _themeModeKey,
        _themeMode == ThemeMode.light ? 'light' : 'dark',
      );
    } catch (_) {}
  }

  Future<void> markCustomerOnboardingComplete() async {
    final user = _currentUser;
    if (user == null) return;
    _onboardedUserIds.add(user.id);
    notifyListeners();
    try {
      final prefs = await SharedPreferences.getInstance();
      await prefs.setStringList(
          _onboardedUsersKey, _onboardedUserIds.toList());
    } catch (_) {}
  }

  List<AppUser> get allUsers => List.unmodifiable(_users);
  List<AppUser> get employees =>
      _users.where((u) => u.role == UserRole.employee).toList(growable: false);
  List<AppUser> get customers =>
      _users.where((u) => u.role == UserRole.customer).toList(growable: false);

  List<LoanApplication> get visibleApplications {
    final user = _currentUser;
    if (user == null) return const [];
    if (user.role == UserRole.admin) return List.unmodifiable(_applications);
    if (user.role == UserRole.employee) {
      return _applications
          .where((a) => a.assignedEmployeeId == user.id)
          .toList(growable: false);
    }
    return _applications
        .where((a) => a.customerId == user.id)
        .toList(growable: false);
  }

  List<LoanDocument> get visibleDocuments {
    final user = _currentUser;
    if (user == null) return const [];
    if (user.role == UserRole.admin) return List.unmodifiable(_documents);
    final allowedAppIds = visibleApplications.map((a) => a.id).toSet();
    return _documents
        .where((d) => allowedAppIds.contains(d.applicationId))
        .toList(growable: false);
  }

  List<FollowUpItem> get visibleFollowUps {
    final user = _currentUser;
    if (user == null) return const [];
    if (user.role == UserRole.admin) return List.unmodifiable(_followUps);
    if (user.role == UserRole.employee) {
      return _followUps
          .where((f) => f.employeeId == user.id)
          .toList(growable: false);
    }
    return const [];
  }

  List<AppNotification> get myNotifications {
    final user = _currentUser;
    if (user == null) return const [];
    return _notifications
        .where((n) => n.userId == user.id)
        .toList(growable: false);
  }

  int get unreadNotificationsCount =>
      myNotifications.where((n) => !n.read).length;

  List<AuditLogEntry> get auditLogs {
    if (_currentUser?.role != UserRole.admin) return const [];
    return List.unmodifiable(_auditLogs);
  }

  /// Lightweight deterministic hash for standalone sandbox auth only.
  /// Production MUST use backend scrypt/Argon2id with per-user random salt.
  static String hashDemoPassword(String raw) {
    var acc = 0x811c9dc5;
    for (final unit in utf8.encode('tm::$raw')) {
      acc ^= unit;
      acc = (acc * 0x01000193) & 0xffffffff;
    }
    return 'demo_h_${acc.toRadixString(16).padLeft(8, '0')}';
  }

  Future<void> initialize() async {
    if (_initialized) return;
    try {
      final prefs = await SharedPreferences.getInstance();
      final raw = prefs.getString(_storageKey);
      if (raw != null && raw.isNotEmpty) {
        final data = jsonDecode(raw) as Map<String, dynamic>;
        _users
          ..clear()
          ..addAll((data['users'] as List<dynamic>? ?? [])
              .map((e) => AppUser.fromJson(e as Map<String, dynamic>)));
        _applications
          ..clear()
          ..addAll((data['applications'] as List<dynamic>? ?? [])
              .map((e) => LoanApplication.fromJson(e as Map<String, dynamic>)));
        _documents
          ..clear()
          ..addAll((data['documents'] as List<dynamic>? ?? [])
              .map((e) => LoanDocument.fromJson(e as Map<String, dynamic>)));
        _followUps
          ..clear()
          ..addAll((data['followUps'] as List<dynamic>? ?? [])
              .map((e) => FollowUpItem.fromJson(e as Map<String, dynamic>)));
        _notifications
          ..clear()
          ..addAll((data['notifications'] as List<dynamic>? ?? [])
              .map((e) => AppNotification.fromJson(e as Map<String, dynamic>)));
        _auditLogs
          ..clear()
          ..addAll((data['auditLogs'] as List<dynamic>? ?? [])
              .map((e) => AuditLogEntry.fromJson(e as Map<String, dynamic>)));
        _seq = (data['seq'] as num?)?.toInt() ?? 100;
      }

      if (_users.isEmpty) {
        _seedInitialData();
        await _persist();
      }

      final savedTheme = prefs.getString(_themeModeKey);
      if (savedTheme == 'light') {
        _themeMode = ThemeMode.light;
      } else if (savedTheme == 'dark') {
        _themeMode = ThemeMode.dark;
      }
      final savedOnboarded = prefs.getStringList(_onboardedUsersKey);
      if (savedOnboarded != null) {
        _onboardedUserIds
          ..clear()
          ..addAll(savedOnboarded);
      }

      _rememberMe = prefs.getBool(_rememberMeKey) ?? true;
      _rememberedIdentifier =
          _rememberMe ? (prefs.getString(_rememberedIdKey) ?? '') : '';

      final sessionId = prefs.getString(_sessionUserKey);
      if (sessionId != null) {
        _currentUser = _users.cast<AppUser?>().firstWhere(
              (u) => u?.id == sessionId && (u?.isActive ?? false),
              orElse: () => null,
            );
      }
    } catch (_) {
      if (_users.isEmpty) _seedInitialData();
    }
    _initialized = true;
    notifyListeners();
  }

  void _seedInitialData() {
    final now = DateTime.now();
    final admin = AppUser(
      id: 'usr-admin-1',
      fullName: 'Rohan Deshmukh',
      email: 'admin@timematterdigitalfinance.com',
      mobile: '9820000001',
      role: UserRole.admin,
      passwordHash: hashDemoPassword('Admin@123'),
      employeeCode: 'ADM-001',
      branchId: 'br-mum-hq',
      branchName: 'Mumbai Head Office',
      department: 'Executive Operations',
      mfaEnabled: true,
      createdAt: now.subtract(const Duration(days: 120)),
    );
    final agent1 = AppUser(
      id: 'usr-emp-1',
      fullName: 'Aarav Mehta',
      email: 'aarav.mehta@timematterdigitalfinance.com',
      mobile: '9820000011',
      role: UserRole.employee,
      passwordHash: hashDemoPassword('Agent@123'),
      employeeCode: 'EMP-101',
      branchId: 'br-mum-hq',
      branchName: 'Mumbai Head Office',
      department: 'Retail Lending',
      mfaEnabled: true,
      createdAt: now.subtract(const Duration(days: 90)),
    );
    final agent2 = AppUser(
      id: 'usr-emp-2',
      fullName: 'Sneha Kulkarni',
      email: 'sneha.kulkarni@timematterdigitalfinance.com',
      mobile: '9820000012',
      role: UserRole.employee,
      passwordHash: hashDemoPassword('Agent@123'),
      employeeCode: 'EMP-102',
      branchId: 'br-pun-01',
      branchName: 'Pune Regional Desk',
      department: 'SME & Mortgage',
      mfaEnabled: true,
      createdAt: now.subtract(const Duration(days: 60)),
    );
    final customer1 = AppUser(
      id: 'usr-cus-1',
      fullName: 'Priya Sharma',
      email: 'priya.sharma@example.com',
      mobile: '9811112233',
      role: UserRole.customer,
      passwordHash: hashDemoPassword('Demo@123'),
      assignedAgentId: agent1.id,
      createdAt: now.subtract(const Duration(days: 14)),
    );
    final customer2 = AppUser(
      id: 'usr-cus-2',
      fullName: 'Vikram Patel',
      email: 'vikram.patel@example.com',
      mobile: '9822223344',
      role: UserRole.customer,
      passwordHash: hashDemoPassword('Demo@123'),
      assignedAgentId: agent1.id,
      createdAt: now.subtract(const Duration(days: 8)),
    );

    _users.addAll([admin, agent1, agent2, customer1, customer2]);

    final plElig = estimateEligibility(
      category: LoanCategory.personal,
      netMonthlyIncome: 85000,
      existingMonthlyEmis: 12000,
      annualInterestRatePct: 11.0,
      tenureMonths: 60,
    );
    final app1 = LoanApplication(
      id: 'app-1001',
      referenceNumber: 'TM-2026-1001',
      customerId: customer1.id,
      customerName: customer1.fullName,
      customerMobile: customer1.mobile,
      category: LoanCategory.personal,
      status: ApplicationStatus.documentsUnderReview,
      source: ApplicationSource.selfService,
      requestedAmountInr: 800000,
      tenureMonths: 60,
      indicativeRatePct: 11.0,
      employmentType: 'Salaried',
      employerOrBusiness: 'Apex Systems India Pvt Ltd',
      netMonthlyIncomeInr: 85000,
      existingMonthlyEmisInr: 12000,
      city: 'Mumbai',
      address: 'Powai, Mumbai 400076',
      panMasked: 'ABCDE****F',
      assignedEmployeeId: agent1.id,
      assignedEmployeeName: agent1.fullName,
      estimatedEligibleInr: plElig.estimatedEligibleAmount,
      estimatedEmiInr: calculateEmi(
        principal: 800000,
        annualInterestRatePct: 11.0,
        tenureMonths: 60,
        includeSchedule: false,
      ).monthlyEmi,
      policyVersion: plElig.policyVersion,
      affordabilityBand: plElig.affordabilityBand,
      currentWizardStep: 11,
      consents: [
        ConsentRecord(
          id: 'cns-1',
          purpose: 'Loan application processing & privacy notice',
          grantedByUserId: customer1.id,
          grantedAt: now.subtract(const Duration(days: 5)),
          version: 'DPDP-2026.1',
        ),
      ],
      history: [
        StatusHistoryEntry(
          fromStatus: 'DRAFT',
          toStatus: 'SUBMITTED',
          actorId: customer1.id,
          actorName: customer1.fullName,
          actorRole: 'CUSTOMER',
          reason: 'Customer completed self-service submission.',
          timestamp: now.subtract(const Duration(days: 5)),
        ),
        StatusHistoryEntry(
          fromStatus: 'SUBMITTED',
          toStatus: 'DOCUMENTS_UNDER_REVIEW',
          actorId: agent1.id,
          actorName: agent1.fullName,
          actorRole: 'EMPLOYEE',
          reason: 'Initial documents received for officer review.',
          timestamp: now.subtract(const Duration(days: 2)),
        ),
      ],
      createdAt: now.subtract(const Duration(days: 5)),
      updatedAt: now.subtract(const Duration(days: 2)),
    );

    final hlElig = estimateEligibility(
      category: LoanCategory.home,
      netMonthlyIncome: 185000,
      existingMonthlyEmis: 25000,
      annualInterestRatePct: 8.75,
      tenureMonths: 240,
      collateralValueInr: 9500000,
    );
    final app2 = LoanApplication(
      id: 'app-1002',
      referenceNumber: 'TM-2026-1002',
      customerId: customer2.id,
      customerName: customer2.fullName,
      customerMobile: customer2.mobile,
      category: LoanCategory.home,
      status: ApplicationStatus.eligibilityAssessment,
      source: ApplicationSource.agentAssisted,
      requestedAmountInr: 6500000,
      tenureMonths: 240,
      indicativeRatePct: 8.75,
      employmentType: 'Salaried',
      employerOrBusiness: 'Meridian Logistics Ltd',
      netMonthlyIncomeInr: 185000,
      existingMonthlyEmisInr: 25000,
      city: 'Thane',
      address: 'Hiranandani Estate, Thane 400607',
      panMasked: 'FGHIJ****K',
      collateralValueInr: 9500000,
      assignedEmployeeId: agent1.id,
      assignedEmployeeName: agent1.fullName,
      estimatedEligibleInr: hlElig.estimatedEligibleAmount,
      estimatedEmiInr: calculateEmi(
        principal: 6500000,
        annualInterestRatePct: 8.75,
        tenureMonths: 240,
        includeSchedule: false,
      ).monthlyEmi,
      policyVersion: hlElig.policyVersion,
      affordabilityBand: hlElig.affordabilityBand,
      currentWizardStep: 11,
      consents: [
        ConsentRecord(
          id: 'cns-2',
          purpose: 'Assisted application authorization & processing',
          grantedByUserId: customer2.id,
          grantedAt: now.subtract(const Duration(days: 3)),
          version: 'DPDP-2026.1',
        ),
      ],
      history: [
        StatusHistoryEntry(
          fromStatus: 'DRAFT',
          toStatus: 'SUBMITTED',
          actorId: customer2.id,
          actorName: customer2.fullName,
          actorRole: 'CUSTOMER',
          reason: 'Customer reviewed and authorized assisted application.',
          timestamp: now.subtract(const Duration(days: 3)),
        ),
        StatusHistoryEntry(
          fromStatus: 'SUBMITTED',
          toStatus: 'ELIGIBILITY_ASSESSMENT',
          actorId: agent1.id,
          actorName: agent1.fullName,
          actorRole: 'EMPLOYEE',
          reason: 'FOIR & LTV assessment initiated.',
          timestamp: now.subtract(const Duration(days: 1)),
        ),
      ],
      createdAt: now.subtract(const Duration(days: 3)),
      updatedAt: now.subtract(const Duration(days: 1)),
    );

    _applications.addAll([app1, app2]);

    _documents.addAll([
      LoanDocument(
        id: 'doc-1',
        applicationId: app1.id,
        customerId: customer1.id,
        name: 'PAN Verification Record',
        documentType: 'PAN',
        category: DocumentCategory.identity,
        status: DocumentStatus.verified,
        fileName: 'pan_masked_priya.pdf',
        fileSizeKb: 248,
        uploadedAt: now.subtract(const Duration(days: 5)),
        reviewedByName: agent1.fullName,
        reviewedAt: now.subtract(const Duration(days: 2)),
      ),
      LoanDocument(
        id: 'doc-2',
        applicationId: app1.id,
        customerId: customer1.id,
        name: 'Salary Slip (Latest Month)',
        documentType: 'SALARY_SLIP',
        category: DocumentCategory.income,
        status: DocumentStatus.uploaded,
        fileName: 'salary_slip_dec_2026.pdf',
        fileSizeKb: 412,
        uploadedAt: now.subtract(const Duration(days: 4)),
      ),
      LoanDocument(
        id: 'doc-3',
        applicationId: app2.id,
        customerId: customer2.id,
        name: 'Bank Statement (6 Months)',
        documentType: 'BANK_STATEMENT',
        category: DocumentCategory.income,
        status: DocumentStatus.uploaded,
        fileName: 'bank_stmt_6m_vikram.pdf',
        fileSizeKb: 1180,
        uploadedAt: now.subtract(const Duration(days: 2)),
      ),
    ]);

    _followUps.add(
      FollowUpItem(
        id: 'fu-1',
        applicationId: app1.id,
        customerName: customer1.fullName,
        employeeId: agent1.id,
        note: 'Confirm latest salary slip verification and lender slot.',
        dueDate: now.add(const Duration(hours: 6)),
      ),
    );

    _notifications.addAll([
      AppNotification(
        id: 'ntf-1',
        userId: customer1.id,
        title: 'Application Under Review',
        message: 'TM-2026-1001 is being reviewed by Aarav Mehta.',
        category: 'STATUS',
        timestamp: now.subtract(const Duration(days: 2)),
        applicationId: app1.id,
      ),
      AppNotification(
        id: 'ntf-2',
        userId: agent1.id,
        title: 'Salary Slip Awaiting Review',
        message: 'Priya Sharma uploaded a salary slip on TM-2026-1001.',
        category: 'DOCUMENT',
        timestamp: now.subtract(const Duration(days: 1)),
        applicationId: app1.id,
      ),
    ]);

    _auditLogs.add(
      AuditLogEntry(
        id: 'aud-seed-1',
        actorId: 'SYSTEM',
        actorName: 'Time Matter Sandbox',
        actorRole: 'SYSTEM',
        action: 'STORE_INITIALIZED',
        resourceType: 'SYSTEM',
        resourceId: 'LOCAL_SANDBOX',
        outcome: 'ALLOWED',
        details: 'Initialized sandbox dataset with sample RBAC roles.',
        timestamp: now,
      ),
    );
  }

  String _nextId(String prefix) {
    _seq += 1;
    return '$prefix-$_seq';
  }

  Future<void> _persist() async {
    try {
      final prefs = await SharedPreferences.getInstance();
      await prefs.setString(
        _storageKey,
        jsonEncode({
          'seq': _seq,
          'users': _users.map((e) => e.toJson()).toList(),
          'applications': _applications.map((e) => e.toJson()).toList(),
          'documents': _documents.map((e) => e.toJson()).toList(),
          'followUps': _followUps.map((e) => e.toJson()).toList(),
          'notifications': _notifications.map((e) => e.toJson()).toList(),
          'auditLogs': _auditLogs.take(250).map((e) => e.toJson()).toList(),
        }),
      );
      if (_currentUser != null) {
        await prefs.setString(_sessionUserKey, _currentUser!.id);
      } else {
        await prefs.remove(_sessionUserKey);
      }
    } catch (_) {
      // Safe fallback in environments without storage plugins.
    }
  }

  void _logAudit({
    required String action,
    required String resourceType,
    required String resourceId,
    required String outcome,
    required String details,
    AppUser? actor,
  }) {
    final u = actor ?? _currentUser;
    _auditLogs.insert(
      0,
      AuditLogEntry(
        id: _nextId('aud'),
        actorId: u?.id ?? 'ANONYMOUS',
        actorName: u?.fullName ?? 'Anonymous',
        actorRole: u?.role.code ?? 'NONE',
        action: action,
        resourceType: resourceType,
        resourceId: resourceId,
        outcome: outcome,
        details: details,
        timestamp: DateTime.now(),
      ),
    );
  }

  void _pushNotification({
    required String userId,
    required String title,
    required String message,
    required String category,
    String? applicationId,
  }) {
    _notifications.insert(
      0,
      AppNotification(
        id: _nextId('ntf'),
        userId: userId,
        title: title,
        message: message,
        category: category,
        timestamp: DateTime.now(),
        applicationId: applicationId,
      ),
    );
  }

  AppUser? findUserById(String? id) {
    if (id == null) return null;
    return _users.cast<AppUser?>().firstWhere(
          (u) => u?.id == id,
          orElse: () => null,
        );
  }

  // ── Authentication ──────────────────────────────────────────────────────────

  /// Unified login used by the "Sign in with email" card.
  /// Detects the actual backend role strictly from the matched account.
  Future<AppUser> loginUnified({
    required String identifier,
    required String password,
    String mfaCode = '123456',
  }) async {
    final key = identifier.trim().toLowerCase();
    final user = _users.cast<AppUser?>().firstWhere(
          (u) =>
              u != null &&
              (u.email.toLowerCase() == key ||
                  u.mobile == key ||
                  (u.employeeCode ?? '').toLowerCase() == key),
          orElse: () => null,
        );
    if (user == null) {
      throw const StoreException('Invalid email or password.');
    }
    if (user.role == UserRole.customer) {
      return loginCustomer(identifier: identifier, password: password);
    }
    return loginStaff(
      employeeCode: user.employeeCode ?? user.email,
      password: password,
      mfaCode: mfaCode,
    );
  }

  Future<AppUser> loginCustomer({
    required String identifier,
    required String password,
  }) async {
    final key = identifier.trim().toLowerCase();
    final hash = hashDemoPassword(password);
    final user = _users.cast<AppUser?>().firstWhere(
          (u) =>
              u != null &&
              u.role == UserRole.customer &&
              (u.email.toLowerCase() == key || u.mobile == key),
          orElse: () => null,
        );
    if (user == null || user.passwordHash != hash) {
      _logAudit(
        action: 'AUTH_LOGIN',
        resourceType: 'SESSION',
        resourceId: key,
        outcome: 'DENIED',
        details: 'Invalid customer credentials.',
      );
      await _persist();
      throw const StoreException('Invalid email/mobile or password.');
    }
    if (!user.isActive) {
      throw const StoreException('Account is deactivated. Contact support.');
    }
    _currentUser = user;
    _logAudit(
      action: 'AUTH_LOGIN',
      resourceType: 'SESSION',
      resourceId: user.id,
      outcome: 'ALLOWED',
      details: 'Customer logged in.',
      actor: user,
    );
    await _persist();
    notifyListeners();
    return user;
  }

  Future<AppUser> loginStaff({
    required String employeeCode,
    required String password,
    required String mfaCode,
  }) async {
    final code = employeeCode.trim().toUpperCase();
    final hash = hashDemoPassword(password);
    final user = _users.cast<AppUser?>().firstWhere(
          (u) =>
              u != null &&
              (u.role == UserRole.employee || u.role == UserRole.admin) &&
              ((u.employeeCode ?? '').toUpperCase() == code ||
                  u.email.toLowerCase() == code.toLowerCase()),
          orElse: () => null,
        );
    if (user == null || user.passwordHash != hash) {
      _logAudit(
        action: 'STAFF_LOGIN',
        resourceType: 'SESSION',
        resourceId: code,
        outcome: 'DENIED',
        details: 'Invalid staff credentials.',
      );
      await _persist();
      throw const StoreException('Invalid Employee ID or password.');
    }
    if (!user.isActive) {
      throw const StoreException('Employee account is suspended.');
    }
    if (user.mfaEnabled && mfaCode.trim() != '123456') {
      throw const StoreException(
          'Invalid MFA code. (Sandbox demo MFA code: 123456)');
    }
    _currentUser = user;
    _logAudit(
      action: 'STAFF_LOGIN',
      resourceType: 'SESSION',
      resourceId: user.id,
      outcome: 'ALLOWED',
      details: '${user.role.label} logged in with MFA.',
      actor: user,
    );
    await _persist();
    notifyListeners();
    return user;
  }

  Future<AppUser> registerCustomer({
    required String fullName,
    required String email,
    required String mobile,
    required String password,
    required bool acceptedConsent,
  }) async {
    if (!acceptedConsent) {
      throw const StoreException(
          'Please accept the Terms & DPDP Privacy Notice.');
    }
    final cleanEmail = email.trim().toLowerCase();
    final cleanMobile = mobile.trim();
    if (_users.any(
        (u) => u.email.toLowerCase() == cleanEmail || u.mobile == cleanMobile)) {
      throw const StoreException(
          'An account with this email or mobile number already exists.');
    }
    final defaultAgent = employees.isNotEmpty ? employees.first : null;
    final user = AppUser(
      id: _nextId('usr-cus'),
      fullName: fullName.trim(),
      email: cleanEmail,
      mobile: cleanMobile,
      role: UserRole.customer,
      passwordHash: hashDemoPassword(password),
      assignedAgentId: defaultAgent?.id,
      createdAt: DateTime.now(),
    );
    _users.add(user);
    _currentUser = user;
    _pushNotification(
      userId: user.id,
      title: 'Welcome to Time Matter',
      message: 'Your customer account is active. Explore loans or apply online.',
      category: 'ACCOUNT',
    );
    _logAudit(
      action: 'CUSTOMER_REGISTER',
      resourceType: 'USER',
      resourceId: user.id,
      outcome: 'ALLOWED',
      details: 'Customer registered via self-service OTP workflow.',
      actor: user,
    );
    await _persist();
    notifyListeners();
    return user;
  }

  Future<void> logout() async {
    if (_currentUser != null) {
      _logAudit(
        action: 'AUTH_LOGOUT',
        resourceType: 'SESSION',
        resourceId: _currentUser!.id,
        outcome: 'ALLOWED',
        details: 'User logged out securely.',
      );
    }
    _currentUser = null;
    await _persist();
    notifyListeners();
  }

  // ── Applications & Workflow ─────────────────────────────────────────────────

  Future<LoanApplication> saveOrSubmitApplication({
    String? existingId,
    required LoanCategory category,
    required int requestedAmountInr,
    required int tenureMonths,
    required double indicativeRatePct,
    required String employmentType,
    required String employerOrBusiness,
    required int netMonthlyIncomeInr,
    required int existingMonthlyEmisInr,
    required String city,
    required String address,
    required String panMasked,
    int? collateralValueInr,
    String? vehicleModel,
    int? businessVintageYears,
    required int currentWizardStep,
    required bool submit,
    bool consentAccepted = false,
  }) async {
    final user = _currentUser;
    if (user == null || user.role != UserRole.customer) {
      throw const StoreException(
          'Only authenticated customers can submit self-service applications.');
    }
    if (submit && !consentAccepted) {
      throw const StoreException(
          'Explicit customer consent is required before submission.');
    }

    final eligibility = estimateEligibility(
      category: category,
      netMonthlyIncome: netMonthlyIncomeInr.toDouble(),
      existingMonthlyEmis: existingMonthlyEmisInr.toDouble(),
      annualInterestRatePct: indicativeRatePct,
      tenureMonths: tenureMonths,
      isSelfEmployedBusiness:
          employmentType.toLowerCase().contains('business') ||
              employmentType.toLowerCase().contains('self'),
      collateralValueInr: collateralValueInr?.toDouble(),
    );
    final emi = calculateEmi(
      principal: requestedAmountInr.toDouble(),
      annualInterestRatePct: indicativeRatePct,
      tenureMonths: tenureMonths,
      includeSchedule: false,
    );
    final agent = findUserById(user.assignedAgentId) ??
        (employees.isNotEmpty ? employees.first : null);
    final now = DateTime.now();

    final idx = existingId == null
        ? -1
        : _applications.indexWhere((a) => a.id == existingId);
    final LoanApplication app;

    if (idx >= 0) {
      final prev = _applications[idx];
      if (prev.customerId != user.id) {
        throw const StoreException('Unauthorized application modification.');
      }
      final nextStatus =
          submit ? ApplicationStatus.submitted : prev.status;
      final history = List<StatusHistoryEntry>.from(prev.history);
      final consents = List<ConsentRecord>.from(prev.consents);
      if (submit) {
        consents.add(ConsentRecord(
          id: _nextId('cns'),
          purpose: 'Loan application processing & DPDP privacy notice',
          grantedByUserId: user.id,
          grantedAt: now,
          version: 'DPDP-2026.1',
        ));
        history.add(StatusHistoryEntry(
          fromStatus: prev.status.code,
          toStatus: nextStatus.code,
          actorId: user.id,
          actorName: user.fullName,
          actorRole: user.role.code,
          reason: 'Customer reviewed and submitted application.',
          timestamp: now,
        ));
      }
      app = prev.copyWith(
        status: nextStatus,
        requestedAmountInr: requestedAmountInr,
        tenureMonths: tenureMonths,
        indicativeRatePct: indicativeRatePct,
        employmentType: employmentType,
        employerOrBusiness: employerOrBusiness,
        netMonthlyIncomeInr: netMonthlyIncomeInr,
        existingMonthlyEmisInr: existingMonthlyEmisInr,
        city: city,
        address: address,
        panMasked: panMasked,
        collateralValueInr: collateralValueInr,
        vehicleModel: vehicleModel,
        businessVintageYears: businessVintageYears,
        estimatedEligibleInr: eligibility.estimatedEligibleAmount,
        estimatedEmiInr: emi.monthlyEmi,
        policyVersion: eligibility.policyVersion,
        affordabilityBand: eligibility.affordabilityBand,
        currentWizardStep: currentWizardStep,
        consents: consents,
        history: history,
        updatedAt: now,
      );
      _applications[idx] = app;
    } else {
      final id = _nextId('app');
      final ref = 'TM-2027-${1000 + _seq}';
      final status =
          submit ? ApplicationStatus.submitted : ApplicationStatus.draft;
      app = LoanApplication(
        id: id,
        referenceNumber: ref,
        customerId: user.id,
        customerName: user.fullName,
        customerMobile: user.mobile,
        category: category,
        status: status,
        source: ApplicationSource.selfService,
        requestedAmountInr: requestedAmountInr,
        tenureMonths: tenureMonths,
        indicativeRatePct: indicativeRatePct,
        employmentType: employmentType,
        employerOrBusiness: employerOrBusiness,
        netMonthlyIncomeInr: netMonthlyIncomeInr,
        existingMonthlyEmisInr: existingMonthlyEmisInr,
        city: city,
        address: address,
        panMasked: panMasked,
        collateralValueInr: collateralValueInr,
        vehicleModel: vehicleModel,
        businessVintageYears: businessVintageYears,
        assignedEmployeeId: agent?.id,
        assignedEmployeeName: agent?.fullName,
        estimatedEligibleInr: eligibility.estimatedEligibleAmount,
        estimatedEmiInr: emi.monthlyEmi,
        policyVersion: eligibility.policyVersion,
        affordabilityBand: eligibility.affordabilityBand,
        currentWizardStep: currentWizardStep,
        consents: submit
            ? [
                ConsentRecord(
                  id: _nextId('cns'),
                  purpose: 'Loan application processing & DPDP privacy notice',
                  grantedByUserId: user.id,
                  grantedAt: now,
                  version: 'DPDP-2026.1',
                ),
              ]
            : const [],
        history: [
          StatusHistoryEntry(
            fromStatus: 'NEW',
            toStatus: status.code,
            actorId: user.id,
            actorName: user.fullName,
            actorRole: user.role.code,
            reason: submit
                ? 'Customer submitted self-service application.'
                : 'Application draft created.',
            timestamp: now,
          ),
        ],
        createdAt: now,
        updatedAt: now,
      );
      _applications.insert(0, app);
    }

    if (submit) {
      _pushNotification(
        userId: user.id,
        title: 'Application Submitted',
        message: '${app.referenceNumber} has been submitted for review.',
        category: 'APPLICATION',
        applicationId: app.id,
      );
      if (agent != null) {
        _pushNotification(
          userId: agent.id,
          title: 'New Assigned Application',
          message:
              '${user.fullName} submitted ${app.category.shortTitle} (${app.referenceNumber}).',
          category: 'ASSIGNMENT',
          applicationId: app.id,
        );
      }
      _logAudit(
        action: 'APPLICATION_SUBMIT',
        resourceType: 'APPLICATION',
        resourceId: app.id,
        outcome: 'ALLOWED',
        details: '${app.referenceNumber} submitted with DPDP consent.',
      );
    }
    await _persist();
    notifyListeners();
    return app;
  }

  /// Agent registers a customer (duplicate-checked) and starts an assisted draft
  /// that requires independent customer authorization before final submission.
  Future<LoanApplication> createAssistedApplication({
    required String customerName,
    required String customerEmail,
    required String customerMobile,
    required LoanCategory category,
    required int requestedAmountInr,
    required int tenureMonths,
    required int netMonthlyIncomeInr,
    required int existingMonthlyEmisInr,
  }) async {
    final actor = _currentUser;
    if (actor == null ||
        (actor.role != UserRole.employee && actor.role != UserRole.admin)) {
      throw const StoreException(
          'Only employees or admins can initiate assisted applications.');
    }

    final cleanEmail = customerEmail.trim().toLowerCase();
    final cleanMobile = customerMobile.trim();
    var customer = _users.cast<AppUser?>().firstWhere(
          (u) =>
              u != null &&
              u.role == UserRole.customer &&
              (u.email.toLowerCase() == cleanEmail || u.mobile == cleanMobile),
          orElse: () => null,
        );

    final now = DateTime.now();
    if (customer == null) {
      customer = AppUser(
        id: _nextId('usr-cus'),
        fullName: customerName.trim(),
        email: cleanEmail,
        mobile: cleanMobile,
        role: UserRole.customer,
        passwordHash: hashDemoPassword('Demo@123'),
        assignedAgentId: actor.id,
        createdAt: now,
      );
      _users.add(customer);
    }

    const rate = 11.0;
    final elig = estimateEligibility(
      category: category,
      netMonthlyIncome: netMonthlyIncomeInr.toDouble(),
      existingMonthlyEmis: existingMonthlyEmisInr.toDouble(),
      annualInterestRatePct: rate,
      tenureMonths: tenureMonths,
    );
    final emi = calculateEmi(
      principal: requestedAmountInr.toDouble(),
      annualInterestRatePct: rate,
      tenureMonths: tenureMonths,
      includeSchedule: false,
    );
    final id = _nextId('app');
    final ref = 'TM-2027-${1000 + _seq}';
    final app = LoanApplication(
      id: id,
      referenceNumber: ref,
      customerId: customer.id,
      customerName: customer.fullName,
      customerMobile: customer.mobile,
      category: category,
      status: ApplicationStatus.draft,
      source: ApplicationSource.agentAssisted,
      requestedAmountInr: requestedAmountInr,
      tenureMonths: tenureMonths,
      indicativeRatePct: rate,
      employmentType: 'Salaried',
      employerOrBusiness: 'Pending customer confirmation',
      netMonthlyIncomeInr: netMonthlyIncomeInr,
      existingMonthlyEmisInr: existingMonthlyEmisInr,
      assignedEmployeeId: actor.id,
      assignedEmployeeName: actor.fullName,
      assistedCustomerAuthorized: false,
      estimatedEligibleInr: elig.estimatedEligibleAmount,
      estimatedEmiInr: emi.monthlyEmi,
      policyVersion: elig.policyVersion,
      affordabilityBand: elig.affordabilityBand,
      currentWizardStep: 8,
      history: [
        StatusHistoryEntry(
          fromStatus: 'NEW',
          toStatus: 'DRAFT',
          actorId: actor.id,
          actorName: actor.fullName,
          actorRole: actor.role.code,
          reason:
              'Agent-assisted draft initiated. Waiting for independent customer consent.',
          timestamp: now,
        ),
      ],
      createdAt: now,
      updatedAt: now,
    );
    _applications.insert(0, app);
    _pushNotification(
      userId: customer.id,
      title: 'Consent Requested',
      message:
          '${actor.fullName} prepared ${app.referenceNumber}. Please review and authorize.',
      category: 'CONSENT',
      applicationId: app.id,
    );
    _logAudit(
      action: 'ASSISTED_APP_INITIATE',
      resourceType: 'APPLICATION',
      resourceId: app.id,
      outcome: 'ALLOWED',
      details: 'Assisted application created awaiting customer consent.',
    );
    await _persist();
    notifyListeners();
    return app;
  }

  /// Customer independently authorizes and submits an agent-assisted application.
  Future<void> authorizeAssistedApplication(String applicationId) async {
    final user = _currentUser;
    if (user == null || user.role != UserRole.customer) {
      throw const StoreException(
          'Only the customer can authorize and confirm their declarations.');
    }
    final idx = _applications.indexWhere((a) => a.id == applicationId);
    if (idx < 0 || _applications[idx].customerId != user.id) {
      throw const StoreException('Application not found or access denied.');
    }
    final prev = _applications[idx];
    final now = DateTime.now();
    _applications[idx] = prev.copyWith(
      status: ApplicationStatus.submitted,
      assistedCustomerAuthorized: true,
      consents: [
        ...prev.consents,
        ConsentRecord(
          id: _nextId('cns'),
          purpose: 'Assisted application authorization & declarations',
          grantedByUserId: user.id,
          grantedAt: now,
          version: 'DPDP-2026.1',
        ),
      ],
      history: [
        ...prev.history,
        StatusHistoryEntry(
          fromStatus: prev.status.code,
          toStatus: ApplicationStatus.submitted.code,
          actorId: user.id,
          actorName: user.fullName,
          actorRole: user.role.code,
          reason: 'Customer independently verified and authorized submission.',
          timestamp: now,
        ),
      ],
      updatedAt: now,
    );
    _logAudit(
      action: 'CUSTOMER_CONSENT_GRANTED',
      resourceType: 'APPLICATION',
      resourceId: applicationId,
      outcome: 'ALLOWED',
      details: 'Customer authorized assisted application ${prev.referenceNumber}.',
    );
    await _persist();
    notifyListeners();
  }

  Future<void> updateApplicationStatus({
    required String applicationId,
    required ApplicationStatus nextStatus,
    required String reason,
  }) async {
    final user = _currentUser;
    if (user == null) throw const StoreException('Authentication required.');
    final idx = _applications.indexWhere((a) => a.id == applicationId);
    if (idx < 0) throw const StoreException('Application not found.');
    final prev = _applications[idx];

    if (user.role == UserRole.customer) {
      if (prev.customerId != user.id ||
          nextStatus != ApplicationStatus.withdrawn) {
        _logAudit(
          action: 'STATUS_UPDATE',
          resourceType: 'APPLICATION',
          resourceId: applicationId,
          outcome: 'DENIED',
          details: 'Customer attempted unauthorized status change.',
        );
        await _persist();
        throw const StoreException(
            'Customers may only withdraw their own application.');
      }
    } else if (user.role == UserRole.employee) {
      if (prev.assignedEmployeeId != user.id) {
        _logAudit(
          action: 'STATUS_UPDATE',
          resourceType: 'APPLICATION',
          resourceId: applicationId,
          outcome: 'DENIED',
          details: 'Cross-agent status modification blocked.',
        );
        await _persist();
        throw const StoreException(
            'Access denied: application is assigned to another officer.');
      }
    }

    final now = DateTime.now();
    _applications[idx] = prev.copyWith(
      status: nextStatus,
      history: [
        ...prev.history,
        StatusHistoryEntry(
          fromStatus: prev.status.code,
          toStatus: nextStatus.code,
          actorId: user.id,
          actorName: user.fullName,
          actorRole: user.role.code,
          reason: reason.trim().isEmpty ? nextStatus.label : reason.trim(),
          timestamp: now,
        ),
      ],
      updatedAt: now,
    );
    _pushNotification(
      userId: prev.customerId,
      title: 'Status Updated: ${nextStatus.label}',
      message: '${prev.referenceNumber} moved to ${nextStatus.label}.',
      category: 'STATUS',
      applicationId: prev.id,
    );
    _logAudit(
      action: 'STATUS_UPDATE',
      resourceType: 'APPLICATION',
      resourceId: prev.id,
      outcome: 'ALLOWED',
      details: '${prev.status.code} -> ${nextStatus.code}: $reason',
    );
    await _persist();
    notifyListeners();
  }

  // ── Documents & Salary Intelligence ─────────────────────────────────────────

  Future<LoanDocument> uploadDocument({
    required String applicationId,
    required String name,
    required String documentType,
    required DocumentCategory category,
    required String fileName,
    int fileSizeKb = 320,
  }) async {
    final user = _currentUser;
    if (user == null) throw const StoreException('Authentication required.');
    final app = _applications.cast<LoanApplication?>().firstWhere(
          (a) => a?.id == applicationId,
          orElse: () => null,
        );
    if (app == null) throw const StoreException('Application not found.');
    if (user.role == UserRole.customer && app.customerId != user.id) {
      throw const StoreException('Access denied.');
    }
    if (user.role == UserRole.employee && app.assignedEmployeeId != user.id) {
      throw const StoreException('Access denied.');
    }

    final doc = LoanDocument(
      id: _nextId('doc'),
      applicationId: applicationId,
      customerId: app.customerId,
      name: name,
      documentType: documentType,
      category: category,
      status: DocumentStatus.uploaded,
      fileName: fileName,
      fileSizeKb: fileSizeKb,
      uploadedAt: DateTime.now(),
    );
    _documents.insert(0, doc);
    if (app.assignedEmployeeId != null) {
      _pushNotification(
        userId: app.assignedEmployeeId!,
        title: 'Document Uploaded',
        message: '$name added to ${app.referenceNumber}.',
        category: 'DOCUMENT',
        applicationId: app.id,
      );
    }
    _logAudit(
      action: 'DOCUMENT_UPLOAD',
      resourceType: 'DOCUMENT',
      resourceId: doc.id,
      outcome: 'ALLOWED',
      details: '$fileName ($fileSizeKb KB) uploaded to ${app.referenceNumber}.',
    );
    await _persist();
    notifyListeners();
    return doc;
  }

  Future<void> reviewDocument({
    required String documentId,
    required DocumentStatus decision,
    String? rejectionReason,
  }) async {
    final user = _currentUser;
    if (user == null ||
        (user.role != UserRole.employee && user.role != UserRole.admin)) {
      throw const StoreException('Only authorized staff can review documents.');
    }
    final idx = _documents.indexWhere((d) => d.id == documentId);
    if (idx < 0) throw const StoreException('Document not found.');
    final doc = _documents[idx];
    final app = _applications.firstWhere((a) => a.id == doc.applicationId);
    if (user.role == UserRole.employee && app.assignedEmployeeId != user.id) {
      throw const StoreException('Access denied: not assigned to you.');
    }
    _documents[idx] = doc.copyWith(
      status: decision,
      reviewedByName: user.fullName,
      reviewedAt: DateTime.now(),
      rejectionReason: rejectionReason,
    );
    _pushNotification(
      userId: doc.customerId,
      title: decision == DocumentStatus.verified
          ? 'Document Verified'
          : 'Document Replacement Needed',
      message: '${doc.name} on ${app.referenceNumber}: ${decision.label}.',
      category: 'DOCUMENT',
      applicationId: app.id,
    );
    _logAudit(
      action: 'DOCUMENT_REVIEW',
      resourceType: 'DOCUMENT',
      resourceId: doc.id,
      outcome: 'ALLOWED',
      details: 'Decision=${decision.code}. ${rejectionReason ?? ''}',
    );
    await _persist();
    notifyListeners();
  }

  Future<String> downloadDocumentAuthorized(String documentId) async {
    final user = _currentUser;
    if (user == null) throw const StoreException('Authentication required.');
    final doc = _documents.cast<LoanDocument?>().firstWhere(
          (d) => d?.id == documentId,
          orElse: () => null,
        );
    if (doc == null) throw const StoreException('Document not found.');
    final app = _applications.firstWhere((a) => a.id == doc.applicationId);

    final allowed = user.role == UserRole.admin ||
        (user.role == UserRole.customer && app.customerId == user.id) ||
        (user.role == UserRole.employee && app.assignedEmployeeId == user.id);
    if (!allowed) {
      _logAudit(
        action: 'DOCUMENT_DOWNLOAD',
        resourceType: 'DOCUMENT',
        resourceId: doc.id,
        outcome: 'DENIED',
        details: 'Unauthorized document download attempt blocked.',
      );
      await _persist();
      throw const StoreException(
          'Access denied: you are not authorized to download this document.');
    }

    _logAudit(
      action: 'DOCUMENT_DOWNLOAD',
      resourceType: 'DOCUMENT',
      resourceId: doc.id,
      outcome: 'ALLOWED',
      details: 'Time-limited access granted for ${doc.fileName}.',
    );
    await _persist();
    notifyListeners();
    return 'Authorized download token issued (60s TTL, audited) for ${doc.fileName}.';
  }

  Future<SalaryExtraction> runSalaryExtraction(String documentId) async {
    final idx = _documents.indexWhere((d) => d.id == documentId);
    if (idx < 0) throw const StoreException('Document not found.');
    final doc = _documents[idx];
    final app = _applications.firstWhere((a) => a.id == doc.applicationId);
    final gross = (app.netMonthlyIncomeInr * 1.18).round();
    final allowances = (gross * 0.22).round();
    final deductions = gross - app.netMonthlyIncomeInr;
    final extraction = SalaryExtraction(
      employeeName: app.customerName,
      employerName: app.employerOrBusiness.isEmpty
          ? 'Employer on file'
          : app.employerOrBusiness,
      salaryMonth: 'December 2026',
      grossSalaryInr: gross,
      netSalaryInr: app.netMonthlyIncomeInr,
      allowancesInr: allowances,
      deductionsInr: deductions,
      confidencePct: 92.4,
      verifiedByReviewer: false,
    );
    _documents[idx] = doc.copyWith(salaryExtraction: extraction);
    _logAudit(
      action: 'SALARY_EXTRACTION',
      resourceType: 'DOCUMENT',
      resourceId: doc.id,
      outcome: 'ALLOWED',
      details: 'Simulated OCR extraction generated (requires human review).',
    );
    await _persist();
    notifyListeners();
    return extraction;
  }

  Future<void> verifySalaryExtraction({
    required String documentId,
    required SalaryExtraction verified,
  }) async {
    final idx = _documents.indexWhere((d) => d.id == documentId);
    if (idx < 0) return;
    _documents[idx] = _documents[idx].copyWith(salaryExtraction: verified);
    _logAudit(
      action: 'SALARY_EXTRACTION_VERIFIED',
      resourceType: 'DOCUMENT',
      resourceId: documentId,
      outcome: 'ALLOWED',
      details:
          'Reviewer confirmed net salary ₹${verified.netSalaryInr} (${verified.salaryMonth}).',
    );
    await _persist();
    notifyListeners();
  }

  // ── Follow-ups & Notifications ──────────────────────────────────────────────

  Future<void> addFollowUp({
    required String applicationId,
    required String customerName,
    required String note,
    required DateTime dueDate,
  }) async {
    final user = _currentUser;
    if (user == null) return;
    _followUps.insert(
      0,
      FollowUpItem(
        id: _nextId('fu'),
        applicationId: applicationId,
        customerName: customerName,
        employeeId: user.id,
        note: note.trim(),
        dueDate: dueDate,
      ),
    );
    await _persist();
    notifyListeners();
  }

  Future<void> toggleFollowUp(String id) async {
    final idx = _followUps.indexWhere((f) => f.id == id);
    if (idx < 0) return;
    _followUps[idx] =
        _followUps[idx].copyWith(completed: !_followUps[idx].completed);
    await _persist();
    notifyListeners();
  }

  Future<void> markNotificationRead(String id) async {
    final idx = _notifications.indexWhere((n) => n.id == id);
    if (idx < 0) return;
    _notifications[idx] = _notifications[idx].copyWith(read: true);
    await _persist();
    notifyListeners();
  }

  Future<void> markAllNotificationsRead() async {
    final uid = _currentUser?.id;
    if (uid == null) return;
    for (var i = 0; i < _notifications.length; i++) {
      if (_notifications[i].userId == uid) {
        _notifications[i] = _notifications[i].copyWith(read: true);
      }
    }
    await _persist();
    notifyListeners();
  }

  // ── Admin Operations ────────────────────────────────────────────────────────

  Future<void> createEmployee({
    required String fullName,
    required String email,
    required String mobile,
    required String employeeCode,
    required String branchId,
    required String department,
  }) async {
    if (_currentUser?.role != UserRole.admin) {
      throw const StoreException('Administrator permission required.');
    }
    final branch = branches.firstWhere((b) => b.id == branchId);
    final emp = AppUser(
      id: _nextId('usr-emp'),
      fullName: fullName.trim(),
      email: email.trim().toLowerCase(),
      mobile: mobile.trim(),
      role: UserRole.employee,
      passwordHash: hashDemoPassword('Agent@123'),
      employeeCode: employeeCode.trim().toUpperCase(),
      branchId: branch.id,
      branchName: branch.name,
      department: department.trim(),
      mfaEnabled: true,
      createdAt: DateTime.now(),
    );
    _users.add(emp);
    _logAudit(
      action: 'EMPLOYEE_CREATE',
      resourceType: 'USER',
      resourceId: emp.id,
      outcome: 'ALLOWED',
      details: 'Created ${emp.employeeCode} in ${branch.code}.',
    );
    await _persist();
    notifyListeners();
  }

  Future<void> toggleUserActive(String userId) async {
    if (_currentUser?.role != UserRole.admin) {
      throw const StoreException('Administrator permission required.');
    }
    final idx = _users.indexWhere((u) => u.id == userId);
    if (idx < 0) return;
    final next = !_users[idx].isActive;
    _users[idx] = _users[idx].copyWith(isActive: next);
    _logAudit(
      action: next ? 'USER_ACTIVATE' : 'USER_SUSPEND',
      resourceType: 'USER',
      resourceId: userId,
      outcome: 'ALLOWED',
      details: '${_users[idx].fullName} active=$next.',
    );
    await _persist();
    notifyListeners();
  }

  Future<void> reassignApplication({
    required String applicationId,
    required String employeeId,
  }) async {
    if (_currentUser?.role != UserRole.admin) {
      throw const StoreException('Administrator permission required.');
    }
    final appIdx = _applications.indexWhere((a) => a.id == applicationId);
    final emp = findUserById(employeeId);
    if (appIdx < 0 || emp == null) return;
    final prev = _applications[appIdx];
    _applications[appIdx] = prev.copyWith(
      assignedEmployeeId: emp.id,
      assignedEmployeeName: emp.fullName,
      updatedAt: DateTime.now(),
    );
    _pushNotification(
      userId: emp.id,
      title: 'Application Reassigned',
      message: '${prev.referenceNumber} assigned to you by Admin.',
      category: 'ASSIGNMENT',
      applicationId: prev.id,
    );
    _logAudit(
      action: 'APPLICATION_REASSIGN',
      resourceType: 'APPLICATION',
      resourceId: prev.id,
      outcome: 'ALLOWED',
      details: 'Assigned to ${emp.fullName} (${emp.employeeCode}).',
    );
    await _persist();
    notifyListeners();
  }
}
