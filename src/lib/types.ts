export type LoanCategory =
  | "PERSONAL"
  | "BUSINESS"
  | "HOME"
  | "MORTGAGE_LAP"
  | "CAR"
  | "CORPORATE"
  | "UNSECURED_OD";

export type UserRole =
  | "CUSTOMER"
  | "LOAN_AGENT"
  | "DOCUMENT_REVIEWER"
  | "LOAN_MANAGER"
  | "BRANCH_MANAGER"
  | "COMPLIANCE_OFFICER"
  | "AUDITOR"
  | "HR_ADMIN"
  | "SUPER_ADMIN";

export type ApplicationStatus =
  | "DRAFT"
  | "SUBMITTED"
  | "KYC_PENDING"
  | "DOCUMENTS_PENDING"
  | "DOCUMENTS_UNDER_REVIEW"
  | "ELIGIBILITY_ASSESSMENT"
  | "READY_FOR_LENDER"
  | "SUBMITTED_TO_LENDER"
  | "LENDER_PROCESSING"
  | "APPROVED"
  | "REJECTED"
  | "DISBURSEMENT_PENDING"
  | "DISBURSED"
  | "MORE_INFO_REQUIRED"
  | "ON_HOLD"
  | "WITHDRAWN"
  | "EXPIRED"
  | "CANCELLED";

export type SubmissionChannel = "CUSTOMER_SELF" | "AGENT_ASSISTED";

export interface Branch {
  id: string;
  code: string;
  name: string;
  city: string;
  state: string;
  address: string;
  isActive: boolean;
}

export interface UserRecord {
  id: string;
  email: string;
  mobileNumber: string;
  passwordHash: string;
  fullName: string;
  role: UserRole;
  branchId?: string;
  employeeCode?: string;
  customerCode?: string;
  mfaEnabled: boolean;
  isActive: boolean;
  failedLoginCount: number;
  lockedUntil?: string | null;
  createdAt: string;
}

export interface PublicUser {
  id: string;
  email: string;
  mobileNumber: string;
  fullName: string;
  role: UserRole;
  branchId?: string;
  employeeCode?: string;
  customerCode?: string;
  mfaEnabled: boolean;
  isActive: boolean;
  createdAt: string;
}

export interface LoanProductConfig {
  id: string;
  code: string;
  category: LoanCategory;
  slug: string;
  name: string;
  shortTitle: string;
  tagline: string;
  description: string;
  minAmountInr: number;
  maxAmountInr: number;
  minTenureMonths: number;
  maxTenureMonths: number;
  indicativeRateMin: number;
  indicativeRateMax: number;
  defaultRate: number;
  defaultFoirPct: number;
  useCases: string[];
  eligibilityCriteria: string[];
  requiredDocuments: string[];
  faqs: Array<{ question: string; answer: string }>;
  isActive: boolean;
}

export interface FinancialServiceConfig {
  id: string;
  slug: "insurance" | "credit-cards";
  name: string;
  tagline: string;
  description: string;
  highlights: string[];
  disclaimer: string;
}

export interface LenderRecord {
  id: string;
  code: string;
  name: string;
  entityType: "BANK" | "NBFC" | "HFC";
  vaultMode: "LENDER_CONTROLLED_VAULT" | "SANDBOX_PRIVATE_STORE";
  integrationMode: "SANDBOX_ADAPTER" | "LIVE_API";
  categories: LoanCategory[];
  isActive: boolean;
}

export interface ConsentRecord {
  id: string;
  customerUserId: string;
  applicationId?: string;
  purposeCode:
    | "APPLICATION_PROCESSING"
    | "ASSISTED_APPLICATION_AUTH"
    | "CKYC_FETCH"
    | "BUREAU_CHECK"
    | "LENDER_SHARING";
  purposeVersion: string;
  granted: boolean;
  verificationMethod: "OTP_CHALLENGE_SANDBOX" | "SIGNED_SESSION";
  grantedAt: string;
  withdrawnAt?: string | null;
}

export interface StatusHistoryEntry {
  id: string;
  applicationId: string;
  fromStatus: ApplicationStatus | null;
  toStatus: ApplicationStatus;
  changedByUserId: string;
  changedByName: string;
  changedByRole: UserRole;
  note: string;
  createdAt: string;
}

export interface DocumentMetadata {
  id: string;
  applicationId: string;
  customerUserId: string;
  documentType: string;
  originalFilename: string;
  mimeType: string;
  fileSizeBytes: number;
  sha256Checksum: string;
  vaultProvider: "LENDER_VAULT_SANDBOX" | "PRIVATE_STORE_SANDBOX";
  malwareScanStatus: "CLEAN" | "PENDING" | "QUARANTINED";
  verificationStatus: "PENDING" | "APPROVED" | "REJECTED" | "REUPLOAD_REQUIRED";
  rejectionReason?: string;
  ocrExtractedSummary?: {
    note: string;
    requiresHumanReview: boolean;
  };
  uploadedByUserId: string;
  reviewedByUserId?: string;
  reviewedAt?: string;
  createdAt: string;
}

export interface CustomerNote {
  id: string;
  applicationId: string;
  authorUserId: string;
  authorName: string;
  noteText: string;
  createdAt: string;
}

export interface FollowUpItem {
  id: string;
  applicationId: string;
  employeeUserId: string;
  dueDate: string;
  summary: string;
  status: "OPEN" | "COMPLETED";
  createdAt: string;
}

export interface LoanApplication {
  id: string;
  referenceNumber: string;
  customerUserId: string;
  customerName: string;
  customerMobile: string;
  customerEmail: string;
  loanCategory: LoanCategory;
  loanProductId: string;
  requestedAmountInr: number;
  requestedTenureMonths: number;
  monthlyIncomeInr: number;
  existingEmiInr: number;
  employmentType: string;
  status: ApplicationStatus;
  kycStatus: "PENDING" | "IN_PROGRESS" | "VERIFIED";
  submissionChannel: SubmissionChannel;
  createdByUserId: string;
  assignedEmployeeId?: string;
  assignedEmployeeName?: string;
  branchId?: string;
  categoryDetails: Record<string, string | number | boolean>;
  consentIds: string[];
  customerConfirmedAt?: string | null;
  estimatedEligibleAmountInr?: number;
  estimatedEmiInr?: number;
  notes: CustomerNote[];
  followUps: FollowUpItem[];
  submittedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuditLogEntry {
  id: string;
  actorUserId?: string;
  actorName?: string;
  actorRole?: string;
  action: string;
  resourceType: string;
  resourceId?: string;
  outcome: "SUCCESS" | "DENIED" | "FAILURE";
  summary: string;
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  userId: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface GrievanceCase {
  id: string;
  ticketNumber: string;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  subject: string;
  description: string;
  status: "OPEN" | "IN_PROGRESS" | "RESOLVED";
  createdAt: string;
}

export interface ContactEnquiry {
  id: string;
  serviceType: "LOAN_QUICK_LEAD" | "INSURANCE" | "CREDIT_CARD" | "GENERAL";
  fullName: string;
  age?: number;
  gender?: string;
  email: string;
  phone: string;
  monthlySalaryInr?: number;
  loanCategory?: LoanCategory;
  approximateLoanAmountInr?: number;
  message: string;
  createdAt: string;
}

export interface JobPosition {
  id: string;
  code: string;
  title: string;
  department: string;
  location: string;
  employmentType: "Full-time" | "Part-time" | "Field / Hybrid";
  summary: string;
  requirements: string[];
  isActive: boolean;
}

export type RecruitmentStatus =
  | "NEW"
  | "UNDER_REVIEW"
  | "SHORTLISTED"
  | "INTERVIEW_SCHEDULED"
  | "SELECTED"
  | "REJECTED"
  | "ONBOARDING_PENDING";

export interface RecruitmentApplication {
  id: string;
  applicationCode: string;
  positionId: string;
  positionTitle: string;
  fullName: string;
  mobileNumber: string;
  alternateMobile?: string;
  personalEmail: string;
  residentialAddress: string;
  highestQualification: string;
  workExperienceYears: string;
  lastOrganization?: string;
  previousEndDate?: string;
  proposedJoiningDate?: string;
  references: Array<{ name: string; contact: string; relationship: string }>;
  resumeFilename?: string;
  resumeMimeType?: string;
  resumeStoredKey?: string;
  status: RecruitmentStatus;
  interviewDate?: string;
  hrNotes: Array<{ id: string; authorName: string; noteText: string; createdAt: string }>;
  createdAt: string;
  updatedAt: string;
}

export interface OtpChallenge {
  id: string;
  mobileNumber: string;
  purpose: "REGISTER" | "LOGIN" | "ASSISTED_CONSENT";
  codeHash: string;
  sandboxPreviewCode: string;
  expiresAt: string;
  consumedAt?: string | null;
  attempts: number;
}
