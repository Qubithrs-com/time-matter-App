import 'loan_product.dart';

enum UserRole {
  customer('CUSTOMER', 'Customer'),
  employee('EMPLOYEE', 'Loan Officer'),
  admin('ADMIN', 'Administrator');

  const UserRole(this.code, this.label);
  final String code;
  final String label;
}

class AppUser {
  const AppUser({
    required this.id,
    required this.fullName,
    required this.email,
    required this.mobile,
    required this.role,
    required this.passwordHash,
    this.employeeCode,
    this.branchId,
    this.branchName,
    this.department,
    this.isActive = true,
    this.mfaEnabled = false,
    this.assignedAgentId,
    required this.createdAt,
  });

  final String id;
  final String fullName;
  final String email;
  final String mobile;
  final UserRole role;
  final String passwordHash;
  final String? employeeCode;
  final String? branchId;
  final String? branchName;
  final String? department;
  final bool isActive;
  final bool mfaEnabled;
  final String? assignedAgentId;
  final DateTime createdAt;

  AppUser copyWith({
    String? fullName,
    String? email,
    String? mobile,
    bool? isActive,
    String? branchId,
    String? branchName,
    String? assignedAgentId,
  }) {
    return AppUser(
      id: id,
      fullName: fullName ?? this.fullName,
      email: email ?? this.email,
      mobile: mobile ?? this.mobile,
      role: role,
      passwordHash: passwordHash,
      employeeCode: employeeCode,
      branchId: branchId ?? this.branchId,
      branchName: branchName ?? this.branchName,
      department: department,
      isActive: isActive ?? this.isActive,
      mfaEnabled: mfaEnabled,
      assignedAgentId: assignedAgentId ?? this.assignedAgentId,
      createdAt: createdAt,
    );
  }

  Map<String, dynamic> toJson() => {
        'id': id,
        'fullName': fullName,
        'email': email,
        'mobile': mobile,
        'role': role.code,
        'passwordHash': passwordHash,
        'employeeCode': employeeCode,
        'branchId': branchId,
        'branchName': branchName,
        'department': department,
        'isActive': isActive,
        'mfaEnabled': mfaEnabled,
        'assignedAgentId': assignedAgentId,
        'createdAt': createdAt.toIso8601String(),
      };

  factory AppUser.fromJson(Map<String, dynamic> j) => AppUser(
        id: j['id'] as String,
        fullName: j['fullName'] as String,
        email: j['email'] as String,
        mobile: j['mobile'] as String,
        role: UserRole.values.firstWhere(
          (r) => r.code == j['role'],
          orElse: () => UserRole.customer,
        ),
        passwordHash: j['passwordHash'] as String,
        employeeCode: j['employeeCode'] as String?,
        branchId: j['branchId'] as String?,
        branchName: j['branchName'] as String?,
        department: j['department'] as String?,
        isActive: j['isActive'] as bool? ?? true,
        mfaEnabled: j['mfaEnabled'] as bool? ?? false,
        assignedAgentId: j['assignedAgentId'] as String?,
        createdAt: DateTime.parse(j['createdAt'] as String),
      );
}

enum ApplicationStatus {
  draft('DRAFT', 'Draft', 'Saved locally — complete and submit when ready.'),
  submitted('SUBMITTED', 'Submitted', 'Received by Time Matter Digital Finance.'),
  kycPending('KYC_PENDING', 'KYC Pending', 'Identity verification is pending.'),
  documentsPending(
      'DOCUMENTS_PENDING', 'Documents Pending', 'Upload required documents.'),
  documentsUnderReview('DOCUMENTS_UNDER_REVIEW', 'Docs Under Review',
      'Officer is reviewing your submitted documents.'),
  eligibilityAssessment('ELIGIBILITY_ASSESSMENT', 'Eligibility Assessment',
      'Evaluating income, FOIR, and repayment capacity.'),
  readyForLender('READY_FOR_LENDER', 'Ready for Lender',
      'Application package verified for lender routing.'),
  submittedToLender('SUBMITTED_TO_LENDER', 'Submitted to Lender',
      'Forwarded to partner bank/NBFC for underwriting.'),
  lenderProcessing('LENDER_PROCESSING', 'Lender Processing',
      'Under review by the regulated lender.'),
  approved('APPROVED', 'Approved', 'Lender approval recorded.'),
  rejected('REJECTED', 'Rejected', 'Application declined by lender.'),
  disbursementPending('DISBURSEMENT_PENDING', 'Disbursement Pending',
      'Final agreement and payout pending.'),
  disbursed('DISBURSED', 'Disbursed', 'Loan amount disbursed.'),
  moreInfoRequired('MORE_INFO_REQUIRED', 'More Info Required',
      'Additional details or replacement documents requested.'),
  onHold('ON_HOLD', 'On Hold', 'Temporarily paused pending clarification.'),
  withdrawn('WITHDRAWN', 'Withdrawn', 'Withdrawn by the customer.');

  const ApplicationStatus(this.code, this.label, this.customerDescription);
  final String code;
  final String label;
  final String customerDescription;

  bool get isTerminal =>
      this == rejected || this == disbursed || this == withdrawn;
}

enum ApplicationSource {
  selfService('SELF_SERVICE', 'Customer Self-Service'),
  agentAssisted('AGENT_ASSISTED', 'Agent Assisted'),
  externalIntegration('EXTERNAL_INTEGRATION', 'External Integration');

  const ApplicationSource(this.code, this.label);
  final String code;
  final String label;
}

class StatusHistoryEntry {
  const StatusHistoryEntry({
    required this.fromStatus,
    required this.toStatus,
    required this.actorId,
    required this.actorName,
    required this.actorRole,
    required this.reason,
    required this.timestamp,
  });

  final String fromStatus;
  final String toStatus;
  final String actorId;
  final String actorName;
  final String actorRole;
  final String reason;
  final DateTime timestamp;

  Map<String, dynamic> toJson() => {
        'fromStatus': fromStatus,
        'toStatus': toStatus,
        'actorId': actorId,
        'actorName': actorName,
        'actorRole': actorRole,
        'reason': reason,
        'timestamp': timestamp.toIso8601String(),
      };

  factory StatusHistoryEntry.fromJson(Map<String, dynamic> j) =>
      StatusHistoryEntry(
        fromStatus: j['fromStatus'] as String,
        toStatus: j['toStatus'] as String,
        actorId: j['actorId'] as String,
        actorName: j['actorName'] as String,
        actorRole: j['actorRole'] as String,
        reason: j['reason'] as String,
        timestamp: DateTime.parse(j['timestamp'] as String),
      );
}

class ConsentRecord {
  const ConsentRecord({
    required this.id,
    required this.purpose,
    required this.grantedByUserId,
    required this.grantedAt,
    required this.version,
    this.withdrawn = false,
  });

  final String id;
  final String purpose;
  final String grantedByUserId;
  final DateTime grantedAt;
  final String version;
  final bool withdrawn;

  Map<String, dynamic> toJson() => {
        'id': id,
        'purpose': purpose,
        'grantedByUserId': grantedByUserId,
        'grantedAt': grantedAt.toIso8601String(),
        'version': version,
        'withdrawn': withdrawn,
      };

  factory ConsentRecord.fromJson(Map<String, dynamic> j) => ConsentRecord(
        id: j['id'] as String,
        purpose: j['purpose'] as String,
        grantedByUserId: j['grantedByUserId'] as String,
        grantedAt: DateTime.parse(j['grantedAt'] as String),
        version: j['version'] as String,
        withdrawn: j['withdrawn'] as bool? ?? false,
      );
}

enum DocumentCategory {
  identity('IDENTITY', 'Identity / KYC'),
  income('INCOME', 'Income Proof'),
  business('BUSINESS', 'Business Records'),
  propertyVehicle('PROPERTY_VEHICLE', 'Property / Vehicle');

  const DocumentCategory(this.code, this.label);
  final String code;
  final String label;
}

enum DocumentStatus {
  pendingUpload('PENDING_UPLOAD', 'Pending'),
  uploaded('UPLOADED', 'Uploaded'),
  verified('VERIFIED', 'Verified'),
  replacementRequired('REPLACEMENT_REQUIRED', 'Replace Required');

  const DocumentStatus(this.code, this.label);
  final String code;
  final String label;
}

class SalaryExtraction {
  const SalaryExtraction({
    required this.employeeName,
    required this.employerName,
    required this.salaryMonth,
    required this.grossSalaryInr,
    required this.netSalaryInr,
    required this.allowancesInr,
    required this.deductionsInr,
    required this.confidencePct,
    required this.verifiedByReviewer,
  });

  final String employeeName;
  final String employerName;
  final String salaryMonth;
  final int grossSalaryInr;
  final int netSalaryInr;
  final int allowancesInr;
  final int deductionsInr;
  final double confidencePct;
  final bool verifiedByReviewer;

  Map<String, dynamic> toJson() => {
        'employeeName': employeeName,
        'employerName': employerName,
        'salaryMonth': salaryMonth,
        'grossSalaryInr': grossSalaryInr,
        'netSalaryInr': netSalaryInr,
        'allowancesInr': allowancesInr,
        'deductionsInr': deductionsInr,
        'confidencePct': confidencePct,
        'verifiedByReviewer': verifiedByReviewer,
      };

  factory SalaryExtraction.fromJson(Map<String, dynamic> j) => SalaryExtraction(
        employeeName: j['employeeName'] as String,
        employerName: j['employerName'] as String,
        salaryMonth: j['salaryMonth'] as String,
        grossSalaryInr: (j['grossSalaryInr'] as num).toInt(),
        netSalaryInr: (j['netSalaryInr'] as num).toInt(),
        allowancesInr: (j['allowancesInr'] as num).toInt(),
        deductionsInr: (j['deductionsInr'] as num).toInt(),
        confidencePct: (j['confidencePct'] as num).toDouble(),
        verifiedByReviewer: j['verifiedByReviewer'] as bool? ?? false,
      );
}

class LoanDocument {
  const LoanDocument({
    required this.id,
    required this.applicationId,
    required this.customerId,
    required this.name,
    required this.documentType,
    required this.category,
    required this.status,
    required this.fileName,
    required this.fileSizeKb,
    required this.uploadedAt,
    this.reviewedByName,
    this.reviewedAt,
    this.rejectionReason,
    this.salaryExtraction,
  });

  final String id;
  final String applicationId;
  final String customerId;
  final String name;
  final String documentType;
  final DocumentCategory category;
  final DocumentStatus status;
  final String fileName;
  final int fileSizeKb;
  final DateTime uploadedAt;
  final String? reviewedByName;
  final DateTime? reviewedAt;
  final String? rejectionReason;
  final SalaryExtraction? salaryExtraction;

  LoanDocument copyWith({
    DocumentStatus? status,
    String? fileName,
    int? fileSizeKb,
    DateTime? uploadedAt,
    String? reviewedByName,
    DateTime? reviewedAt,
    String? rejectionReason,
    SalaryExtraction? salaryExtraction,
  }) {
    return LoanDocument(
      id: id,
      applicationId: applicationId,
      customerId: customerId,
      name: name,
      documentType: documentType,
      category: category,
      status: status ?? this.status,
      fileName: fileName ?? this.fileName,
      fileSizeKb: fileSizeKb ?? this.fileSizeKb,
      uploadedAt: uploadedAt ?? this.uploadedAt,
      reviewedByName: reviewedByName ?? this.reviewedByName,
      reviewedAt: reviewedAt ?? this.reviewedAt,
      rejectionReason: rejectionReason,
      salaryExtraction: salaryExtraction ?? this.salaryExtraction,
    );
  }

  Map<String, dynamic> toJson() => {
        'id': id,
        'applicationId': applicationId,
        'customerId': customerId,
        'name': name,
        'documentType': documentType,
        'category': category.code,
        'status': status.code,
        'fileName': fileName,
        'fileSizeKb': fileSizeKb,
        'uploadedAt': uploadedAt.toIso8601String(),
        'reviewedByName': reviewedByName,
        'reviewedAt': reviewedAt?.toIso8601String(),
        'rejectionReason': rejectionReason,
        'salaryExtraction': salaryExtraction?.toJson(),
      };

  factory LoanDocument.fromJson(Map<String, dynamic> j) => LoanDocument(
        id: j['id'] as String,
        applicationId: j['applicationId'] as String,
        customerId: j['customerId'] as String,
        name: j['name'] as String,
        documentType: j['documentType'] as String,
        category: DocumentCategory.values.firstWhere(
          (c) => c.code == j['category'],
          orElse: () => DocumentCategory.identity,
        ),
        status: DocumentStatus.values.firstWhere(
          (s) => s.code == j['status'],
          orElse: () => DocumentStatus.uploaded,
        ),
        fileName: j['fileName'] as String,
        fileSizeKb: (j['fileSizeKb'] as num).toInt(),
        uploadedAt: DateTime.parse(j['uploadedAt'] as String),
        reviewedByName: j['reviewedByName'] as String?,
        reviewedAt: j['reviewedAt'] != null
            ? DateTime.parse(j['reviewedAt'] as String)
            : null,
        rejectionReason: j['rejectionReason'] as String?,
        salaryExtraction: j['salaryExtraction'] != null
            ? SalaryExtraction.fromJson(
                j['salaryExtraction'] as Map<String, dynamic>)
            : null,
      );
}

class LoanApplication {
  const LoanApplication({
    required this.id,
    required this.referenceNumber,
    required this.customerId,
    required this.customerName,
    required this.customerMobile,
    required this.category,
    required this.status,
    required this.source,
    required this.requestedAmountInr,
    required this.tenureMonths,
    required this.indicativeRatePct,
    required this.employmentType,
    required this.employerOrBusiness,
    required this.netMonthlyIncomeInr,
    required this.existingMonthlyEmisInr,
    this.city = '',
    this.address = '',
    this.panMasked = '',
    this.collateralValueInr,
    this.vehicleModel,
    this.businessVintageYears,
    this.assignedEmployeeId,
    this.assignedEmployeeName,
    this.assistedCustomerAuthorized = true,
    this.estimatedEligibleInr = 0,
    this.estimatedEmiInr = 0,
    this.policyVersion = 'POL-2026.1',
    this.affordabilityBand = 'PENDING',
    this.currentWizardStep = 0,
    this.consents = const [],
    this.history = const [],
    this.extraFields = const {},
    required this.createdAt,
    required this.updatedAt,
  });

  final String id;
  final String referenceNumber;
  final String customerId;
  final String customerName;
  final String customerMobile;
  final LoanCategory category;
  final ApplicationStatus status;
  final ApplicationSource source;
  final int requestedAmountInr;
  final int tenureMonths;
  final double indicativeRatePct;
  final String employmentType;
  final String employerOrBusiness;
  final int netMonthlyIncomeInr;
  final int existingMonthlyEmisInr;
  final String city;
  final String address;
  final String panMasked;
  final int? collateralValueInr;
  final String? vehicleModel;
  final int? businessVintageYears;
  final String? assignedEmployeeId;
  final String? assignedEmployeeName;
  final bool assistedCustomerAuthorized;
  final int estimatedEligibleInr;
  final int estimatedEmiInr;
  final String policyVersion;
  final String affordabilityBand;
  final int currentWizardStep;
  final List<ConsentRecord> consents;
  final List<StatusHistoryEntry> history;
  final Map<String, String> extraFields;
  final DateTime createdAt;
  final DateTime updatedAt;

  LoanApplication copyWith({
    ApplicationStatus? status,
    int? requestedAmountInr,
    int? tenureMonths,
    double? indicativeRatePct,
    String? employmentType,
    String? employerOrBusiness,
    int? netMonthlyIncomeInr,
    int? existingMonthlyEmisInr,
    String? city,
    String? address,
    String? panMasked,
    int? collateralValueInr,
    String? vehicleModel,
    int? businessVintageYears,
    String? assignedEmployeeId,
    String? assignedEmployeeName,
    bool? assistedCustomerAuthorized,
    int? estimatedEligibleInr,
    int? estimatedEmiInr,
    String? policyVersion,
    String? affordabilityBand,
    int? currentWizardStep,
    List<ConsentRecord>? consents,
    List<StatusHistoryEntry>? history,
    Map<String, String>? extraFields,
    DateTime? updatedAt,
  }) {
    return LoanApplication(
      id: id,
      referenceNumber: referenceNumber,
      customerId: customerId,
      customerName: customerName,
      customerMobile: customerMobile,
      category: category,
      status: status ?? this.status,
      source: source,
      requestedAmountInr: requestedAmountInr ?? this.requestedAmountInr,
      tenureMonths: tenureMonths ?? this.tenureMonths,
      indicativeRatePct: indicativeRatePct ?? this.indicativeRatePct,
      employmentType: employmentType ?? this.employmentType,
      employerOrBusiness: employerOrBusiness ?? this.employerOrBusiness,
      netMonthlyIncomeInr: netMonthlyIncomeInr ?? this.netMonthlyIncomeInr,
      existingMonthlyEmisInr:
          existingMonthlyEmisInr ?? this.existingMonthlyEmisInr,
      city: city ?? this.city,
      address: address ?? this.address,
      panMasked: panMasked ?? this.panMasked,
      collateralValueInr: collateralValueInr ?? this.collateralValueInr,
      vehicleModel: vehicleModel ?? this.vehicleModel,
      businessVintageYears: businessVintageYears ?? this.businessVintageYears,
      assignedEmployeeId: assignedEmployeeId ?? this.assignedEmployeeId,
      assignedEmployeeName: assignedEmployeeName ?? this.assignedEmployeeName,
      assistedCustomerAuthorized:
          assistedCustomerAuthorized ?? this.assistedCustomerAuthorized,
      estimatedEligibleInr: estimatedEligibleInr ?? this.estimatedEligibleInr,
      estimatedEmiInr: estimatedEmiInr ?? this.estimatedEmiInr,
      policyVersion: policyVersion ?? this.policyVersion,
      affordabilityBand: affordabilityBand ?? this.affordabilityBand,
      currentWizardStep: currentWizardStep ?? this.currentWizardStep,
      consents: consents ?? this.consents,
      history: history ?? this.history,
      extraFields: extraFields ?? this.extraFields,
      createdAt: createdAt,
      updatedAt: updatedAt ?? this.updatedAt,
    );
  }

  Map<String, dynamic> toJson() => {
        'id': id,
        'referenceNumber': referenceNumber,
        'customerId': customerId,
        'customerName': customerName,
        'customerMobile': customerMobile,
        'category': category.apiCode,
        'status': status.code,
        'source': source.code,
        'requestedAmountInr': requestedAmountInr,
        'tenureMonths': tenureMonths,
        'indicativeRatePct': indicativeRatePct,
        'employmentType': employmentType,
        'employerOrBusiness': employerOrBusiness,
        'netMonthlyIncomeInr': netMonthlyIncomeInr,
        'existingMonthlyEmisInr': existingMonthlyEmisInr,
        'city': city,
        'address': address,
        'panMasked': panMasked,
        'collateralValueInr': collateralValueInr,
        'vehicleModel': vehicleModel,
        'businessVintageYears': businessVintageYears,
        'assignedEmployeeId': assignedEmployeeId,
        'assignedEmployeeName': assignedEmployeeName,
        'assistedCustomerAuthorized': assistedCustomerAuthorized,
        'estimatedEligibleInr': estimatedEligibleInr,
        'estimatedEmiInr': estimatedEmiInr,
        'policyVersion': policyVersion,
        'affordabilityBand': affordabilityBand,
        'currentWizardStep': currentWizardStep,
        'consents': consents.map((e) => e.toJson()).toList(),
        'history': history.map((e) => e.toJson()).toList(),
        'extraFields': extraFields,
        'createdAt': createdAt.toIso8601String(),
        'updatedAt': updatedAt.toIso8601String(),
      };

  factory LoanApplication.fromJson(Map<String, dynamic> j) => LoanApplication(
        id: j['id'] as String,
        referenceNumber: j['referenceNumber'] as String,
        customerId: j['customerId'] as String,
        customerName: j['customerName'] as String,
        customerMobile: j['customerMobile'] as String,
        category: LoanCategory.values.firstWhere(
          (c) => c.apiCode == j['category'],
          orElse: () => LoanCategory.personal,
        ),
        status: ApplicationStatus.values.firstWhere(
          (s) => s.code == j['status'],
          orElse: () => ApplicationStatus.draft,
        ),
        source: ApplicationSource.values.firstWhere(
          (s) => s.code == j['source'],
          orElse: () => ApplicationSource.selfService,
        ),
        requestedAmountInr: (j['requestedAmountInr'] as num).toInt(),
        tenureMonths: (j['tenureMonths'] as num).toInt(),
        indicativeRatePct: (j['indicativeRatePct'] as num).toDouble(),
        employmentType: j['employmentType'] as String? ?? 'Salaried',
        employerOrBusiness: j['employerOrBusiness'] as String? ?? '',
        netMonthlyIncomeInr: (j['netMonthlyIncomeInr'] as num).toInt(),
        existingMonthlyEmisInr: (j['existingMonthlyEmisInr'] as num).toInt(),
        city: j['city'] as String? ?? '',
        address: j['address'] as String? ?? '',
        panMasked: j['panMasked'] as String? ?? '',
        collateralValueInr: (j['collateralValueInr'] as num?)?.toInt(),
        vehicleModel: j['vehicleModel'] as String?,
        businessVintageYears: (j['businessVintageYears'] as num?)?.toInt(),
        assignedEmployeeId: j['assignedEmployeeId'] as String?,
        assignedEmployeeName: j['assignedEmployeeName'] as String?,
        assistedCustomerAuthorized:
            j['assistedCustomerAuthorized'] as bool? ?? true,
        estimatedEligibleInr: (j['estimatedEligibleInr'] as num?)?.toInt() ?? 0,
        estimatedEmiInr: (j['estimatedEmiInr'] as num?)?.toInt() ?? 0,
        policyVersion: j['policyVersion'] as String? ?? 'POL-2026.1',
        affordabilityBand: j['affordabilityBand'] as String? ?? 'PENDING',
        currentWizardStep: (j['currentWizardStep'] as num?)?.toInt() ?? 0,
        consents: (j['consents'] as List<dynamic>? ?? [])
            .map((e) => ConsentRecord.fromJson(e as Map<String, dynamic>))
            .toList(),
        history: (j['history'] as List<dynamic>? ?? [])
            .map((e) => StatusHistoryEntry.fromJson(e as Map<String, dynamic>))
            .toList(),
        extraFields: Map<String, String>.from(
            (j['extraFields'] as Map<String, dynamic>?) ?? {}),
        createdAt: DateTime.parse(j['createdAt'] as String),
        updatedAt: DateTime.parse(j['updatedAt'] as String),
      );
}

class FollowUpItem {
  const FollowUpItem({
    required this.id,
    required this.applicationId,
    required this.customerName,
    required this.employeeId,
    required this.note,
    required this.dueDate,
    this.completed = false,
  });

  final String id;
  final String applicationId;
  final String customerName;
  final String employeeId;
  final String note;
  final DateTime dueDate;
  final bool completed;

  FollowUpItem copyWith({bool? completed}) => FollowUpItem(
        id: id,
        applicationId: applicationId,
        customerName: customerName,
        employeeId: employeeId,
        note: note,
        dueDate: dueDate,
        completed: completed ?? this.completed,
      );

  Map<String, dynamic> toJson() => {
        'id': id,
        'applicationId': applicationId,
        'customerName': customerName,
        'employeeId': employeeId,
        'note': note,
        'dueDate': dueDate.toIso8601String(),
        'completed': completed,
      };

  factory FollowUpItem.fromJson(Map<String, dynamic> j) => FollowUpItem(
        id: j['id'] as String,
        applicationId: j['applicationId'] as String,
        customerName: j['customerName'] as String,
        employeeId: j['employeeId'] as String,
        note: j['note'] as String,
        dueDate: DateTime.parse(j['dueDate'] as String),
        completed: j['completed'] as bool? ?? false,
      );
}

class AppNotification {
  const AppNotification({
    required this.id,
    required this.userId,
    required this.title,
    required this.message,
    required this.category,
    required this.timestamp,
    this.read = false,
    this.applicationId,
  });

  final String id;
  final String userId;
  final String title;
  final String message;
  final String category;
  final DateTime timestamp;
  final bool read;
  final String? applicationId;

  AppNotification copyWith({bool? read}) => AppNotification(
        id: id,
        userId: userId,
        title: title,
        message: message,
        category: category,
        timestamp: timestamp,
        read: read ?? this.read,
        applicationId: applicationId,
      );

  Map<String, dynamic> toJson() => {
        'id': id,
        'userId': userId,
        'title': title,
        'message': message,
        'category': category,
        'timestamp': timestamp.toIso8601String(),
        'read': read,
        'applicationId': applicationId,
      };

  factory AppNotification.fromJson(Map<String, dynamic> j) => AppNotification(
        id: j['id'] as String,
        userId: j['userId'] as String,
        title: j['title'] as String,
        message: j['message'] as String,
        category: j['category'] as String,
        timestamp: DateTime.parse(j['timestamp'] as String),
        read: j['read'] as bool? ?? false,
        applicationId: j['applicationId'] as String?,
      );
}

class AuditLogEntry {
  const AuditLogEntry({
    required this.id,
    required this.actorId,
    required this.actorName,
    required this.actorRole,
    required this.action,
    required this.resourceType,
    required this.resourceId,
    required this.outcome,
    required this.details,
    required this.timestamp,
  });

  final String id;
  final String actorId;
  final String actorName;
  final String actorRole;
  final String action;
  final String resourceType;
  final String resourceId;
  final String outcome;
  final String details;
  final DateTime timestamp;

  Map<String, dynamic> toJson() => {
        'id': id,
        'actorId': actorId,
        'actorName': actorName,
        'actorRole': actorRole,
        'action': action,
        'resourceType': resourceType,
        'resourceId': resourceId,
        'outcome': outcome,
        'details': details,
        'timestamp': timestamp.toIso8601String(),
      };

  factory AuditLogEntry.fromJson(Map<String, dynamic> j) => AuditLogEntry(
        id: j['id'] as String,
        actorId: j['actorId'] as String,
        actorName: j['actorName'] as String,
        actorRole: j['actorRole'] as String,
        action: j['action'] as String,
        resourceType: j['resourceType'] as String,
        resourceId: j['resourceId'] as String,
        outcome: j['outcome'] as String,
        details: j['details'] as String,
        timestamp: DateTime.parse(j['timestamp'] as String),
      );
}

class BranchInfo {
  const BranchInfo({
    required this.id,
    required this.code,
    required this.name,
    required this.city,
    required this.address,
  });

  final String id;
  final String code;
  final String name;
  final String city;
  final String address;
}
