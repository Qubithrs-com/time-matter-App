enum LoanCategory {
  personal('PERSONAL', 'Personal'),
  business('BUSINESS', 'Business'),
  home('HOME', 'Home'),
  mortgageLap('MORTGAGE_LAP', 'Mortgage / LAP'),
  car('CAR', 'Car'),
  corporate('CORPORATE', 'Corporate'),
  unsecuredOd('UNSECURED_OD', 'Unsecured OD');

  const LoanCategory(this.apiCode, this.shortTitle);
  final String apiCode;
  final String shortTitle;
}

class LoanProduct {
  const LoanProduct({
    required this.id,
    required this.category,
    required this.name,
    required this.tagline,
    required this.description,
    required this.minAmountInr,
    required this.maxAmountInr,
    required this.minTenureMonths,
    required this.maxTenureMonths,
    required this.indicativeRateMin,
    required this.indicativeRateMax,
    required this.defaultRate,
    required this.useCases,
    required this.eligibility,
    required this.documents,
  });

  final String id;
  final LoanCategory category;
  final String name;
  final String tagline;
  final String description;
  final double minAmountInr;
  final double maxAmountInr;
  final int minTenureMonths;
  final int maxTenureMonths;
  final double indicativeRateMin;
  final double indicativeRateMax;
  final double defaultRate;
  final List<String> useCases;
  final List<String> eligibility;
  final List<String> documents;
}

class ServiceOffering {
  const ServiceOffering({
    required this.id,
    required this.name,
    required this.serviceType,
    required this.tagline,
    required this.description,
    required this.disclaimer,
  });

  final String id;
  final String name;
  final String serviceType;
  final String tagline;
  final String description;
  final String disclaimer;
}
