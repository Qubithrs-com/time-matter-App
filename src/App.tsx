import { Component, type ReactNode, useEffect } from "react";
import { BrowserRouter, HashRouter, Route, Routes, useLocation } from "react-router-dom";
import { MobileAppShell } from "@/components/MobileAppShell";
import { GradientBars } from "@/components/ui/gradient-bars-background";
import { OriginButton } from "@/components/ui/origin-button";
import { ORIGIN_BTN_SIGNAL } from "@/lib/button-presets";
import { HomePage } from "./pages/HomePage";
import {
  CalculatorPage,
  LoanProductPage,
  ServiceEnquiryPage,
  ServicesPage,
} from "./pages/CatalogPages";
import {
  AboutPage,
  ContactPage,
  FaqsPage,
  GrievancePage,
  HowItWorksPage,
  JoinUsPage,
  PrivacyPage,
  TermsPage,
} from "./pages/InfoPages";
import { ApplyPage, LoginPage, RegisterPage } from "./pages/AuthPages";
import {
  AdminPortalPage,
  CustomerPortalPage,
  EmployeePortalPage,
  HrDashboardPage,
} from "./pages/Portals";

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

class AppErrorBoundary extends Component<{ children: ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, message: "" };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error?.message || "Unexpected rendering error." };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center px-4 text-[#fcfcfd]">
          <div className="w-full max-w-md rounded-[22px] border border-white/12 bg-[#101218]/90 p-6 text-center shadow-2xl backdrop-blur-xl">
            <h1 className="text-lg font-semibold">Unable to display view</h1>
            <p className="mt-2 text-xs text-[#8b8d98]">{this.state.message}</p>
            <OriginButton
              type="button"
              onClick={() => window.location.reload()}
              className={`mt-5 h-10 rounded-xl px-5 text-xs font-semibold ${ORIGIN_BTN_SIGNAL}`}
            >
              Reload page
            </OriginButton>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function ScrollToTop() {
  const { pathname, search } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, [pathname, search]);

  return null;
}

export function App() {
  useEffect(() => {
    document.getElementById("tm-studio-overrides")?.remove();
    try {
      window.localStorage.removeItem("tm_visual_studio_v1");
    } catch {
      // Ignore storage access errors in restricted contexts.
    }
  }, []);

  const isGitHubPages =
    typeof window !== "undefined" && window.location.hostname.endsWith(".github.io");
  const RouterComponent = isGitHubPages ? HashRouter : BrowserRouter;

  return (
    <div className="relative min-h-screen bg-[rgb(10,10,10)] text-[#fcfcfd]">
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[rgb(10,10,10)]">
        <GradientBars
          numBars={15}
          gradientFrom="rgb(255, 60, 0)"
          gradientTo="transparent"
          animationDuration={2}
        />
      </div>

      <div className="relative z-10">
        <AppErrorBoundary>
          <RouterComponent>
            <ScrollToTop />
            <MobileAppShell>
              <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/services" element={<ServicesPage />} />
              <Route path="/loans/:slug" element={<LoanProductPage />} />
              <Route path="/services/insurance" element={<ServiceEnquiryPage slug="insurance" />} />
              <Route path="/services/credit-cards" element={<ServiceEnquiryPage slug="credit-cards" />} />
              <Route path="/emi-calculator" element={<CalculatorPage mode="EMI" />} />
              <Route path="/eligibility-calculator" element={<CalculatorPage mode="ELIGIBILITY" />} />
              <Route path="/how-it-works" element={<HowItWorksPage />} />
              <Route path="/faqs" element={<FaqsPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/join-us" element={<JoinUsPage />} />
              <Route path="/grievance" element={<GrievancePage />} />
              <Route path="/privacy" element={<PrivacyPage />} />
              <Route path="/terms" element={<TermsPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/apply" element={<ApplyPage />} />
              <Route path="/portal" element={<CustomerPortalPage />} />
              <Route path="/employee" element={<EmployeePortalPage />} />
              <Route path="/admin" element={<AdminPortalPage />} />
              <Route path="/hr" element={<HrDashboardPage />} />
              <Route path="*" element={<HomePage />} />
              </Routes>
            </MobileAppShell>
          </RouterComponent>
        </AppErrorBoundary>
      </div>
    </div>
  );
}

export default App;
