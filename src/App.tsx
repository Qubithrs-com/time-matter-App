import { BrowserRouter, Route, Routes } from "react-router-dom";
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
  return (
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
  );
}

export default App;
