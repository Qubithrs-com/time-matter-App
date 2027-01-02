import type { FinancialServiceConfig, LoanCategory, LoanProductConfig } from "./types.ts";

export const COMPANY_INFO = {
  brandName: "Time Matter Digital Finance Private Limited",
  shortName: "Time Matter",
  cin: "U66190MH2024PTC433112",
  website: "https://www.timematterdigitalfinance.com",
  email: "support@timematterdigitalfinance.com",
  phone: "+91 88985 76593",
  phoneHref: "tel:8898576593",
  officeAddress:
    "Office 212, Second Floor, E Wing, Kailash Industrial Complex, Parkside, Vikhroli West, Mumbai - 400079, India",
  processingTime: "24–48 hours",
  hours: "Contact us by phone or email for desk availability",
};

export const LOAN_PRODUCTS: LoanProductConfig[] = [
  {
    id: "prod-personal",
    code: "TM-PL-01",
    category: "PERSONAL",
    slug: "personal",
    name: "Personal Loan",
    shortTitle: "Personal",
    tagline: "Unsecured financing for planned expenses, education, or debt consolidation.",
    description:
      "Submit your application online or through a consent-authorized advisor for routing to regulated banks and NBFCs. Terms and pricing remain configurable per lender policy.",
    minAmountInr: 50000,
    maxAmountInr: 4000000,
    minTenureMonths: 12,
    maxTenureMonths: 72,
    indicativeRateMin: 10.5,
    indicativeRateMax: 18.0,
    defaultRate: 11.0,
    defaultFoirPct: 50,
    useCases: [
      "Medical or family needs",
      "Higher education and certification",
      "Home renovation",
      "Consolidating existing obligations",
    ],
    eligibilityCriteria: [
      "Salaried or self-employed resident individual",
      "Verifiable income via bank statements",
      "Credit profile assessed by the regulated lender",
      "Consent-based PAN and permitted KYC",
    ],
    requiredDocuments: [
      "PAN verification (consent-based)",
      "Permitted offline e-KYC or accepted address proof",
      "Latest 3 months salary slips",
      "Last 6 months bank statement",
    ],
    faqs: [
      {
        question: "Is the eligibility calculator result a loan approval?",
        answer:
          "No. Calculator outputs are indicative estimates based on configurable FOIR assumptions. Final pricing, APR, and sanction come from the regulated lender.",
      },
      {
        question: "Can an advisor help complete my application?",
        answer:
          "Yes. Our assisted workflow requires your independent OTP consent before submission and never asks for your passwords.",
      },
    ],
    isActive: true,
  },
  {
    id: "prod-business",
    code: "TM-BL-01",
    category: "BUSINESS",
    slug: "business",
    name: "Business Loan",
    shortTitle: "Business",
    tagline: "Working capital, expansion, and equipment funding for SMEs.",
    description:
      "Structured business financing for proprietorships, partnerships, LLPs, and private limited firms with secure financial document review.",
    minAmountInr: 100000,
    maxAmountInr: 10000000,
    minTenureMonths: 12,
    maxTenureMonths: 60,
    indicativeRateMin: 12.0,
    indicativeRateMax: 20.0,
    defaultRate: 13.5,
    defaultFoirPct: 55,
    useCases: [
      "Inventory and working capital",
      "Equipment upgrades",
      "Branch or retail expansion",
      "Seasonal cash flow management",
    ],
    eligibilityCriteria: [
      "Established business with verifiable vintage",
      "GST registration where applicable",
      "ITR and active business bank account",
      "Promoter consent-based KYC",
    ],
    requiredDocuments: [
      "Business registration and GST certificate",
      "Last 2 to 3 years ITR and financials",
      "Last 12 months business bank statements",
      "Promoter PAN and address proof",
    ],
    faqs: [
      {
        question: "How is a Business Loan different from a Corporate Loan?",
        answer:
          "Business Loans typically serve SMEs and proprietorships, while Corporate Loans cover larger structured credit requirements with audited balance sheet underwriting.",
      },
    ],
    isActive: true,
  },
  {
    id: "prod-home",
    code: "TM-HL-01",
    category: "HOME",
    slug: "home",
    name: "Home Loan",
    shortTitle: "Home",
    tagline: "Long-tenure financing for purchasing, constructing, or refinancing a home.",
    description:
      "Connect with regulated banks and housing finance companies for residential property purchases, construction, or balance transfers.",
    minAmountInr: 500000,
    maxAmountInr: 50000000,
    minTenureMonths: 60,
    maxTenureMonths: 360,
    indicativeRateMin: 8.5,
    indicativeRateMax: 11.5,
    defaultRate: 8.75,
    defaultFoirPct: 55,
    useCases: [
      "Ready or under-construction home purchase",
      "Home construction or extension",
      "Balance transfer from existing lender",
      "Top-up financing for eligible borrowers",
    ],
    eligibilityCriteria: [
      "Stable salaried or self-employed income",
      "Clear property title and lender valuation",
      "Down payment per RBI LTV norms",
      "Applicant age within tenure limit",
    ],
    requiredDocuments: [
      "PAN and permitted identity/address verification",
      "Income proofs (salary slips, Form 16, or ITR)",
      "6 to 12 months bank statements",
      "Property agreement and allotment records",
    ],
    faqs: [
      {
        question: "What LTV assumption does the estimator use?",
        answer:
          "The indicative engine caps Home Loan LTV at 80% for planning. Regulated lenders apply exact slab-based LTV rules.",
      },
    ],
    isActive: true,
  },
  {
    id: "prod-mortgage",
    code: "TM-LAP-01",
    category: "MORTGAGE_LAP",
    slug: "mortgage",
    name: "Mortgage / Loan Against Property",
    shortTitle: "Mortgage / LAP",
    tagline: "Raise capital secured against residential or commercial property ownership.",
    description:
      "Unlike a Home Loan (used to buy or build a residence), Mortgage / LAP unlocks funding against property you already own for business, education, or restructuring.",
    minAmountInr: 500000,
    maxAmountInr: 50000000,
    minTenureMonths: 36,
    maxTenureMonths: 180,
    indicativeRateMin: 9.25,
    indicativeRateMax: 13.5,
    defaultRate: 9.75,
    defaultFoirPct: 55,
    useCases: [
      "Long-term business capital",
      "Consolidation of multiple liabilities",
      "Commercial property refinancing",
      "Major planned expenses",
    ],
    eligibilityCriteria: [
      "Clear and marketable property ownership",
      "Independent property valuation",
      "Sufficient FOIR repayment capacity",
      "Disclosure of any existing encumbrance",
    ],
    requiredDocuments: [
      "Applicant and co-applicant KYC and income proof",
      "Bank statements (6 to 12 months)",
      "Title deed, tax receipts, and approved plan",
      "Existing loan statement (if refinancing)",
    ],
    faqs: [
      {
        question: "How does Mortgage / LAP differ from a Home Loan?",
        answer:
          "A Home Loan finances the purchase or construction of a house. Loan Against Property uses an existing owned property as collateral to raise funds for other lawful purposes.",
      },
    ],
    isActive: true,
  },
  {
    id: "prod-car",
    code: "TM-CL-01",
    category: "CAR",
    slug: "car",
    name: "Car Loan",
    shortTitle: "Car",
    tagline: "Financing for new and pre-owned passenger vehicles.",
    description:
      "Estimate EMIs for new or certified used cars and upload your dealer quotation securely through the application portal.",
    minAmountInr: 100000,
    maxAmountInr: 10000000,
    minTenureMonths: 12,
    maxTenureMonths: 84,
    indicativeRateMin: 8.9,
    indicativeRateMax: 13.5,
    defaultRate: 9.5,
    defaultFoirPct: 50,
    useCases: [
      "New passenger car purchase",
      "Pre-owned vehicle financing",
      "Electric vehicle financing",
    ],
    eligibilityCriteria: [
      "Salaried or self-employed applicant",
      "Valid dealer quotation or invoice",
      "Down payment per lender LTV policy",
    ],
    requiredDocuments: [
      "PAN and permitted identity/address verification",
      "Income proofs and bank statements",
      "Dealer proforma invoice",
      "RC and insurance copy (used vehicles)",
    ],
    faqs: [
      {
        question: "Can I apply for a used car loan?",
        answer: "Yes. Choose 'Used' inside the Car Loan application step. Vehicle age and valuation norms apply.",
      },
    ],
    isActive: true,
  },
  {
    id: "prod-corporate",
    code: "TM-CORP-01",
    category: "CORPORATE",
    slug: "corporate",
    name: "Corporate Loan",
    shortTitle: "Corporate",
    tagline: "Structured credit facilities for mid-market and corporate entities.",
    description:
      "Tailored term loans and structured debt origination evaluated on audited financial statements, debt service coverage, and corporate documentation.",
    minAmountInr: 2500000,
    maxAmountInr: 100000000,
    minTenureMonths: 12,
    maxTenureMonths: 84,
    indicativeRateMin: 10.0,
    indicativeRateMax: 16.0,
    defaultRate: 11.5,
    defaultFoirPct: 55,
    useCases: [
      "Capital expenditure and plant expansion",
      "Structured working capital",
      "Refinancing existing institutional debt",
      "Project financing advisory",
    ],
    eligibilityCriteria: [
      "Registered company, LLP, or partnership entity",
      "Audited balance sheets and P&L statements",
      "Authorized board resolution for borrowing",
      "Satisfactory banking and debt history",
    ],
    requiredDocuments: [
      "Certificate of incorporation, MOA/AOA, and PAN",
      "Last 3 years audited financials and tax returns",
      "12 months primary banking statements",
      "Existing debt schedule and sanction letters",
    ],
    faqs: [
      {
        question: "How are Corporate Loan applications handled?",
        answer:
          "Corporate enquiries are routed to a senior manager for structured documentation review before submission to appropriate regulated lending desks.",
      },
    ],
    isActive: true,
  },
  {
    id: "prod-od",
    code: "TM-OD-01",
    category: "UNSECURED_OD",
    slug: "overdraft",
    name: "Unsecured Overdraft",
    shortTitle: "Unsecured OD",
    tagline: "Revolving credit line allowing interest only on utilized funds.",
    description:
      "Flexible overdraft limits designed for businesses and professionals who experience periodic cash-flow gaps without pledging property collateral.",
    minAmountInr: 200000,
    maxAmountInr: 10000000,
    minTenureMonths: 12,
    maxTenureMonths: 36,
    indicativeRateMin: 12.5,
    indicativeRateMax: 21.0,
    defaultRate: 14.0,
    defaultFoirPct: 50,
    useCases: [
      "Managing receivable delays",
      "Vendor payment flexibility",
      "Short-term seasonal liquidity",
      "Emergency business reserve",
    ],
    eligibilityCriteria: [
      "Active business or professional practice",
      "Healthy bank account credit turnover",
      "Consistent GST and ITR filings",
    ],
    requiredDocuments: [
      "KYC and entity registration documents",
      "12 months current account statements",
      "GST returns and latest 2 years ITR",
    ],
    faqs: [
      {
        question: "Do I pay interest on the full overdraft limit?",
        answer:
          "Overdraft facilities generally charge interest on the utilized balance rather than the entire sanctioned limit, subject to the lender's terms and annual renewal fees.",
      },
    ],
    isActive: true,
  },
];

export const FINANCIAL_SERVICES: FinancialServiceConfig[] = [
  {
    id: "svc-insurance",
    slug: "insurance",
    name: "Insurance Advisory",
    tagline: "Separate enquiry and referral workflow for life, health, motor, and commercial coverage.",
    description:
      "Time Matter assists customers with insurance discovery and referral enquiries. Insurance is handled independently from loan underwriting and is never mandatory to request a loan estimate.",
    highlights: [
      "Term life and family health protection enquiries",
      "Commercial property and business asset coverage",
      "Motor insurance renewals and new vehicle referrals",
    ],
    disclaimer:
      "Insurance policies are underwritten solely by licensed insurers. Verify policy wording, exclusions, and IRDAI disclosures directly with the insurer before purchase.",
  },
  {
    id: "svc-credit-cards",
    slug: "credit-cards",
    name: "Credit Cards",
    tagline: "Compare card options through a dedicated referral enquiry rather than a loan form.",
    description:
      "Explore credit card categories suited to travel, cashback, or business expenses through our separate referral enquiry workflow.",
    highlights: [
      "Salaried and self-employed card enquiry routing",
      "Separate consent workflow without mixing loan records",
      "Transparent reminder to check card issuer APR and fees",
    ],
    disclaimer:
      "Card approval, credit limit, annual fee, and interest rate are decided solely by the regulated issuing bank.",
  },
];

export function getLoanProductBySlug(slug: string): LoanProductConfig | undefined {
  return LOAN_PRODUCTS.find((p) => p.slug === slug);
}

export function getLoanProductByCategory(category: LoanCategory): LoanProductConfig | undefined {
  return LOAN_PRODUCTS.find((p) => p.category === category);
}
