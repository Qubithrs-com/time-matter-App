# Time Matter Finance (Flutter App)

Native Flutter 3.x / Dart 3.x mobile app for **Time Matter Digital Finance Private Limited** (CIN: `U66190MH2024PTC433112`).

## Structure

- `lib/core/` — Material 3 graphite theme (`#1c1d20` / `#24262b` / `#ff3d00`) and INR formatter.
- `lib/models/` — Loan product and service models.
- `lib/data/` — Real verified company details and 7 loan categories + Insurance & Credit Cards from `timematterdigitalfinance.com`.
- `lib/services/financial_engine.dart` — Pure Dart EMI, amortization, and FOIR/LTV eligibility engine (runs 100% offline).
- `lib/services/api_client.dart` — Optional REST client (`--dart-define=API_BASE_URL=...`) with automatic `shared_preferences` offline queue.
- `lib/screens/` — Home, Loans (+ Detail), Calculators (EMI & Eligibility), and Contact / Enquiry.
- `test/financial_engine_test.dart` — Unit tests for EMI, LTV caps, and INR formatting.

## Run on Android

Once the [Flutter SDK](https://docs.flutter.dev/get-started/install/windows) is installed:

```bash
cd android
flutter create --platforms=android --org com.timematter --project-name time_matter_finance .
flutter pub get
flutter test
flutter run
```

To connect to your live backend API:

```bash
flutter run --dart-define=API_BASE_URL=https://your-api.example.com
```
