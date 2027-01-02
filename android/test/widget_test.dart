import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'package:time_matter_finance/main.dart';
import 'package:time_matter_finance/services/app_store.dart';

void main() {
  setUp(() {
    SharedPreferences.setMockInitialValues({});
  });

  testWidgets('TimeMatterApp renders sign-in card matching design',
      (WidgetTester tester) async {
    final store = AppStore();
    await store.initialize();
    await tester.pumpWidget(TimeMatterApp(store: store));
    await tester.pump(const Duration(milliseconds: 2300));
    await tester.pumpAndSettle();

    expect(find.text('Sign in with email'), findsOneWidget);
    expect(find.text('Sign In'), findsOneWidget);
    expect(find.text('Create an account'), findsOneWidget);
  });

  testWidgets(
      'New customer login opens onboarding (Details -> PAN/Salary -> Approval)',
      (WidgetTester tester) async {
    final store = AppStore();
    await store.initialize();
    await store.loginCustomer(
      identifier: 'priya.sharma@example.com',
      password: 'Demo@123',
    );
    await tester.pumpWidget(TimeMatterApp(store: store));
    await tester.pump(const Duration(milliseconds: 2300));
    await tester.pumpAndSettle();

    expect(find.text('Your Details'), findsOneWidget);
    expect(find.text('Continue to PAN KYC & Salary Slip'), findsOneWidget);
  });

  testWidgets(
      'Onboarded customer lands on normal app with Light/Dark mode toggle',
      (WidgetTester tester) async {
    final store = AppStore();
    await store.initialize();
    await store.loginCustomer(
      identifier: 'priya.sharma@example.com',
      password: 'Demo@123',
    );
    await store.markCustomerOnboardingComplete();
    await tester.pumpWidget(TimeMatterApp(store: store));
    await tester.pump(const Duration(milliseconds: 2300));
    await tester.pumpAndSettle();

    expect(find.text('Time Matter'), findsOneWidget);
    expect(find.text('Loans'), findsOneWidget);
    expect(find.text('Track'), findsOneWidget);
    expect(find.text('EMI'), findsWidgets);
    expect(find.text('Support'), findsOneWidget);

    expect(store.themeMode, ThemeMode.light);
    await tester.tap(find.byTooltip('Dark mode'));
    await tester.pumpAndSettle();
    expect(store.themeMode, ThemeMode.dark);
  });
}
