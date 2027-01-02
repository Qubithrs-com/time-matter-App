import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:time_matter_finance/models/app_models.dart';
import 'package:time_matter_finance/models/loan_product.dart';
import 'package:time_matter_finance/services/app_store.dart';

void main() {
  setUp(() {
    SharedPreferences.setMockInitialValues({});
  });

  test('staff login requires valid MFA code', () async {
    final store = AppStore();
    await store.initialize();

    expect(
      () => store.loginStaff(
        employeeCode: 'EMP-101',
        password: 'Agent@123',
        mfaCode: '000000',
      ),
      throwsA(isA<StoreException>()),
    );

    final user = await store.loginStaff(
      employeeCode: 'EMP-101',
      password: 'Agent@123',
      mfaCode: '123456',
    );
    expect(user.role, UserRole.employee);
  });

  test('customer self-service submission enforces explicit consent', () async {
    final store = AppStore();
    await store.initialize();
    await store.loginCustomer(
      identifier: 'priya.sharma@example.com',
      password: 'Demo@123',
    );

    expect(
      () => store.saveOrSubmitApplication(
        category: LoanCategory.personal,
        requestedAmountInr: 400000,
        tenureMonths: 36,
        indicativeRatePct: 11.0,
        employmentType: 'Salaried',
        employerOrBusiness: 'Acme Corp',
        netMonthlyIncomeInr: 80000,
        existingMonthlyEmisInr: 5000,
        city: 'Mumbai',
        address: 'Andheri West',
        panMasked: 'ABCDE****F',
        currentWizardStep: 11,
        submit: true,
        consentAccepted: false,
      ),
      throwsA(isA<StoreException>()),
    );

    final submitted = await store.saveOrSubmitApplication(
      category: LoanCategory.personal,
      requestedAmountInr: 400000,
      tenureMonths: 36,
      indicativeRatePct: 11.0,
      employmentType: 'Salaried',
      employerOrBusiness: 'Acme Corp',
      netMonthlyIncomeInr: 80000,
      existingMonthlyEmisInr: 5000,
      city: 'Mumbai',
      address: 'Andheri West',
      panMasked: 'ABCDE****F',
      currentWizardStep: 11,
      submit: true,
      consentAccepted: true,
    );
    expect(submitted.status, ApplicationStatus.submitted);
    expect(submitted.consents.length, 1);
  });

  test('assisted application requires independent customer authorization',
      () async {
    final store = AppStore();
    await store.initialize();
    await store.loginStaff(
      employeeCode: 'EMP-101',
      password: 'Agent@123',
      mfaCode: '123456',
    );

    final app = await store.createAssistedApplication(
      customerName: 'Neha Verma',
      customerEmail: 'neha.verma@example.com',
      customerMobile: '9833334455',
      category: LoanCategory.car,
      requestedAmountInr: 900000,
      tenureMonths: 60,
      netMonthlyIncomeInr: 95000,
      existingMonthlyEmisInr: 0,
    );
    expect(app.source, ApplicationSource.agentAssisted);
    expect(app.assistedCustomerAuthorized, false);

    // Agent cannot authorize on customer's behalf.
    expect(
      () => store.authorizeAssistedApplication(app.id),
      throwsA(isA<StoreException>()),
    );

    // Customer independently logs in and authorizes.
    await store.logout();
    await store.loginCustomer(
      identifier: 'neha.verma@example.com',
      password: 'Demo@123',
    );
    await store.authorizeAssistedApplication(app.id);
    final updated =
        store.visibleApplications.firstWhere((a) => a.id == app.id);
    expect(updated.assistedCustomerAuthorized, true);
    expect(updated.status, ApplicationStatus.submitted);
  });

  test('cross-agent document download is denied and logged', () async {
    final store = AppStore();
    await store.initialize();
    await store.loginStaff(
      employeeCode: 'EMP-102', // Pune agent, NOT assigned to app-1001
      password: 'Agent@123',
      mfaCode: '123456',
    );

    expect(
      () => store.downloadDocumentAuthorized('doc-2'),
      throwsA(isA<StoreException>()),
    );

    await store.logout();
    await store.loginStaff(
      employeeCode: 'ADM-001',
      password: 'Admin@123',
      mfaCode: '123456',
    );
    expect(
      store.auditLogs.any(
        (l) => l.action == 'DOCUMENT_DOWNLOAD' && l.outcome == 'DENIED',
      ),
      true,
    );
  });
}
