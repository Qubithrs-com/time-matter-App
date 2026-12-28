import { useEffect } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { GradientBars } from "@/components/ui/gradient-bars-background";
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

export function App() {
  useEffect(() => {
    document.getElementById("tm-studio-overrides")?.remove();
    try {
      window.localStorage.removeItem("tm_visual_studio_v1");
    } catch {
      // Ignore storage access errors in restricted contexts.
    }
  }, []);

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
        <BrowserRouter>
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
          </Routes>
        </BrowserRouter>
      </div>
    </div>
  );
}

export default App;
