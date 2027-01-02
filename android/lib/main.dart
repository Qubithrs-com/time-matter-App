import 'dart:ui';

import 'package:flutter/material.dart';

import 'core/theme.dart';
import 'models/app_models.dart';
import 'models/loan_product.dart';
import 'screens/admin_dashboard_screen.dart';
import 'screens/applications_screen.dart';
import 'screens/auth_screen.dart';
import 'screens/calculator_screen.dart';
import 'screens/customer_dashboard_screen.dart';
import 'screens/customer_onboarding_screen.dart';
import 'screens/employee_dashboard_screen.dart';
import 'screens/employee_documents_screen.dart';
import 'screens/enquiry_screen.dart';
import 'screens/loan_wizard_screen.dart';
import 'screens/loans_screen.dart';
import 'screens/splash_screen.dart';
import 'services/app_store.dart';
import 'widgets/fluid_motion.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();
  runApp(TimeMatterApp());
}

class TimeMatterApp extends StatefulWidget {
  TimeMatterApp({super.key, AppStore? store}) : store = store ?? AppStore();

  final AppStore store;

  @override
  State<TimeMatterApp> createState() => _TimeMatterAppState();
}

class _TimeMatterAppState extends State<TimeMatterApp> {
  bool _splashDone = false;

  @override
  void initState() {
    super.initState();
    widget.store.initialize();
  }

  @override
  Widget build(BuildContext context) {
    return ListenableBuilder(
      listenable: widget.store,
      builder: (context, _) {
        return MaterialApp(
          title: 'Time Matter Finance',
          debugShowCheckedModeBanner: false,
          scrollBehavior: const FluidScrollBehavior(),
          theme: buildLightTheme(),
          darkTheme: buildDarkTheme(),
          themeMode: widget.store.themeMode,
          home: !_splashDone || !widget.store.initialized
              ? SplashScreen(
                  onComplete: () => setState(() => _splashDone = true),
                )
              : _resolveHome(),
        );
      },
    );
  }

  Widget _resolveHome() {
    final user = widget.store.currentUser;
    if (user == null) {
      return AuthFlowScreen(store: widget.store);
    }
    return switch (user.role) {
      UserRole.customer => widget.store.needsCustomerOnboarding
          ? CustomerOnboardingScreen(store: widget.store)
          : CustomerShell(store: widget.store),
      UserRole.employee => EmployeeShell(store: widget.store),
      UserRole.admin => AdminDashboardScreen(store: widget.store),
    };
  }
}

class CustomerShell extends StatefulWidget {
  const CustomerShell({super.key, required this.store});
  final AppStore store;

  @override
  State<CustomerShell> createState() => _CustomerShellState();
}

class _CustomerShellState extends State<CustomerShell> {
  int _index = 0;
  LoanCategory _calculatorCategory = LoanCategory.personal;
  String? _enquiryServiceType;
  LoanCategory? _enquiryLoanCategory;

  void _openCalculator(LoanCategory category) {
    setState(() {
      _calculatorCategory = category;
      _index = 3;
    });
  }

  void _openEnquiry({String? serviceType, LoanCategory? loanCategory}) {
    setState(() {
      _enquiryServiceType = serviceType ?? 'LOAN_QUICK_LEAD';
      _enquiryLoanCategory = loanCategory;
      _index = 4;
    });
  }

  @override
  Widget build(BuildContext context) {
    final screens = [
      CustomerDashboardScreen(
        store: widget.store,
        onOpenTab: (i) => setState(() => _index = i),
        onOpenCalculator: _openCalculator,
      ),
      LoansScreen(
        onOpenCalculator: _openCalculator,
        onOpenEnquiry: ({serviceType, loanCategory}) {
          if (serviceType == null && loanCategory != null) {
            Navigator.push(
              context,
              MaterialPageRoute(
                builder: (_) => LoanWizardScreen(
                  store: widget.store,
                  initialCategory: loanCategory,
                ),
              ),
            );
          } else {
            _openEnquiry(serviceType: serviceType, loanCategory: loanCategory);
          }
        },
      ),
      ApplicationsScreen(store: widget.store),
      CalculatorScreen(
        initialCategory: _calculatorCategory,
        onApplyEnquiry: (cat) => Navigator.push(
          context,
          MaterialPageRoute(
            builder: (_) => LoanWizardScreen(
              store: widget.store,
              initialCategory: cat,
            ),
          ),
        ),
      ),
      EnquiryScreen(
        initialServiceType: _enquiryServiceType,
        initialLoanCategory: _enquiryLoanCategory,
      ),
    ];

    return Scaffold(
      extendBody: true,
      body: IndexedStack(index: _index, children: screens),
      bottomNavigationBar: _FrostedNavBar(
        selectedIndex: _index,
        onSelected: (i) => setState(() => _index = i),
        destinations: const [
          NavigationDestination(
            icon: Icon(Icons.home_outlined),
            selectedIcon: Icon(Icons.home_rounded),
            label: 'Home',
          ),
          NavigationDestination(
            icon: Icon(Icons.account_balance_outlined),
            selectedIcon: Icon(Icons.account_balance_rounded),
            label: 'Loans',
          ),
          NavigationDestination(
            icon: Icon(Icons.assignment_outlined),
            selectedIcon: Icon(Icons.assignment_rounded),
            label: 'Track',
          ),
          NavigationDestination(
            icon: Icon(Icons.calculate_outlined),
            selectedIcon: Icon(Icons.calculate_rounded),
            label: 'EMI',
          ),
          NavigationDestination(
            icon: Icon(Icons.support_agent_outlined),
            selectedIcon: Icon(Icons.support_agent_rounded),
            label: 'Support',
          ),
        ],
      ),
    );
  }
}

class EmployeeShell extends StatefulWidget {
  const EmployeeShell({super.key, required this.store});
  final AppStore store;

  @override
  State<EmployeeShell> createState() => _EmployeeShellState();
}

class _EmployeeShellState extends State<EmployeeShell> {
  int _index = 0;

  @override
  Widget build(BuildContext context) {
    final screens = [
      EmployeeDashboardScreen(store: widget.store),
      EmployeeDocumentsScreen(store: widget.store),
      CalculatorScreen(
        initialCategory: LoanCategory.personal,
        onApplyEnquiry: (_) {},
      ),
    ];

    return Scaffold(
      extendBody: true,
      body: IndexedStack(index: _index, children: screens),
      bottomNavigationBar: _FrostedNavBar(
        selectedIndex: _index,
        onSelected: (i) => setState(() => _index = i),
        destinations: const [
          NavigationDestination(
            icon: Icon(Icons.dashboard_outlined),
            selectedIcon: Icon(Icons.dashboard_rounded),
            label: 'CRM',
          ),
          NavigationDestination(
            icon: Icon(Icons.folder_outlined),
            selectedIcon: Icon(Icons.folder_rounded),
            label: 'Docs',
          ),
          NavigationDestination(
            icon: Icon(Icons.calculate_outlined),
            selectedIcon: Icon(Icons.calculate_rounded),
            label: 'EMI',
          ),
        ],
      ),
    );
  }
}

/// Apple HIG frosted translucent tab bar adapting to Light & Dark mode.
class _FrostedNavBar extends StatelessWidget {
  const _FrostedNavBar({
    required this.selectedIndex,
    required this.onSelected,
    required this.destinations,
  });

  final int selectedIndex;
  final ValueChanged<int> onSelected;
  final List<NavigationDestination> destinations;

  @override
  Widget build(BuildContext context) {
    final cs = Theme.of(context).colorScheme;
    final isDark = Theme.of(context).brightness == Brightness.dark;
    return ClipRect(
      child: BackdropFilter(
        filter: ImageFilter.blur(sigmaX: 22, sigmaY: 22),
        child: Container(
          decoration: BoxDecoration(
            color: (isDark ? const Color(0xFF1C1C1E) : Colors.white)
                .withValues(alpha: isDark ? 0.80 : 0.84),
            border: Border(top: BorderSide(color: cs.outline, width: 0.6)),
          ),
          child: NavigationBar(
            selectedIndex: selectedIndex,
            onDestinationSelected: onSelected,
            destinations: destinations,
          ),
        ),
      ),
    );
  }
}
