import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { LOAN_PRODUCTS } from "./loan-products.ts";
import { hashPassword } from "./security.ts";
import type {
  AuditLogEntry,
  Branch,
  ConsentRecord,
  ContactEnquiry,
  DocumentMetadata,
  GrievanceCase,
  JobPosition,
  LenderRecord,
  LoanApplication,
  LoanProductConfig,
  NotificationItem,
  OtpChallenge,
  PublicUser,
  RecruitmentApplication,
  StatusHistoryEntry,
  UserRecord,
} from "./types.ts";

export interface DatabaseSchema {
  branches: Branch[];
  users: UserRecord[];
  loanProducts: LoanProductConfig[];
  lenders: LenderRecord[];
  applications: LoanApplication[];
  statusHistory: StatusHistoryEntry[];
  consents: ConsentRecord[];
  documents: DocumentMetadata[];
  auditLogs: AuditLogEntry[];
  notifications: NotificationItem[];
  grievances: GrievanceCase[];
  enquiries: ContactEnquiry[];
  otpChallenges: OtpChallenge[];
  jobPositions: JobPosition[];
  recruitmentApplications: RecruitmentApplication[];
}

const DATA_DIR = path.join(process.cwd(), "data");
const DB_FILE = path.join(DATA_DIR, "timematter.db.json");
export const VAULT_DIR = path.join(process.cwd(), ".uploads");
export const HR_VAULT_DIR = path.join(process.cwd(), ".uploads", "hr");

export function toPublicUser(user: UserRecord): PublicUser {
  return {
    id: user.id,
    email: user.email,
    mobileNumber: user.mobileNumber,
    fullName: user.fullName,
    role: user.role,
    branchId: user.branchId,
    employeeCode: user.employeeCode,
    customerCode: user.customerCode,
    mfaEnabled: user.mfaEnabled,
    isActive: user.isActive,
    createdAt: user.createdAt,
  };
}

function buildSeedData(): DatabaseSchema {
  const now = new Date().toISOString();
  const demoPass = hashPassword("TimeMatter@2026");

  const branches: Branch[] = [
    {
      id: "br-mumbai-hq",
      code: "MUM-VKH",
      name: "Mumbai Vikhroli HQ",
      city: "Mumbai",
      state: "Maharashtra",
      address:
        "Office 212, Second Floor, E Wing, Kailash Industrial Complex, Parkside, Vikhroli West, Mumbai 400079",
      isActive: true,
    },
    {
      id: "br-pune",
      code: "PUN-BAN",
      name: "Pune Regional Desk",
      city: "Pune",
      state: "Maharashtra",
      address: "Baner Road, Pune 411045 (Sandbox Branch)",
      isActive: true,
    },
  ];

  const users: UserRecord[] = [
    {
      id: "usr-admin",
      email: "admin@timematter.local",
      mobileNumber: "9000000001",
      passwordHash: demoPass,
      fullName: "Super Admin",
      role: "SUPER_ADMIN",
      branchId: "br-mumbai-hq",
      employeeCode: "TM-EMP-001",
      mfaEnabled: true,
      isActive: true,
      failedLoginCount: 0,
      createdAt: now,
    },
    {
      id: "usr-agent-a",
      email: "agent.a@timematter.local",
      mobileNumber: "9000000002",
      passwordHash: demoPass,
      fullName: "Rohan Sharma",
      role: "LOAN_AGENT",
      branchId: "br-mumbai-hq",
      employeeCode: "TM-EMP-101",
      mfaEnabled: true,
      isActive: true,
      failedLoginCount: 0,
      createdAt: now,
    },
    {
      id: "usr-agent-b",
      email: "agent.b@timematter.local",
      mobileNumber: "9000000003",
      passwordHash: demoPass,
      fullName: "Priya Nair",
      role: "LOAN_AGENT",
      branchId: "br-pune",
      employeeCode: "TM-EMP-102",
      mfaEnabled: true,
      isActive: true,
      failedLoginCount: 0,
      createdAt: now,
    },
    {
      id: "usr-reviewer",
      email: "reviewer@timematter.local",
      mobileNumber: "9000000004",
      passwordHash: demoPass,
      fullName: "Anil Verma",
      role: "LOAN_MANAGER",
      branchId: "br-mumbai-hq",
      employeeCode: "TM-EMP-201",
      mfaEnabled: true,
      isActive: true,
      failedLoginCount: 0,
      createdAt: now,
    },
    {
      id: "usr-auditor",
      email: "auditor@timematter.local",
      mobileNumber: "9000000005",
      passwordHash: demoPass,
      fullName: "Meera Kulkarni",
      role: "AUDITOR",
      branchId: "br-mumbai-hq",
      employeeCode: "TM-EMP-301",
      mfaEnabled: true,
      isActive: true,
      failedLoginCount: 0,
      createdAt: now,
    },
    {
      id: "usr-hr",
      email: "hr@timematter.local",
      mobileNumber: "9000000006",
      passwordHash: demoPass,
      fullName: "Kavita Deshmukh",
      role: "HR_ADMIN",
      branchId: "br-mumbai-hq",
      employeeCode: "TM-EMP-401",
      mfaEnabled: true,
      isActive: true,
      failedLoginCount: 0,
      createdAt: now,
    },
    {
      id: "usr-cust-1",
      email: "customer@timematter.local",
      mobileNumber: "9876543210",
      passwordHash: demoPass,
      fullName: "Aarav Mehta",
      role: "CUSTOMER",
      customerCode: "TM-CUS-1001",
      mfaEnabled: false,
      isActive: true,
      failedLoginCount: 0,
      createdAt: now,
    },
    {
      id: "usr-cust-2",
      email: "neha.patel@timematter.local",
      mobileNumber: "9876543211",
      passwordHash: demoPass,
      fullName: "Neha Patel",
      role: "CUSTOMER",
      customerCode: "TM-CUS-1002",
      mfaEnabled: false,
      isActive: true,
      failedLoginCount: 0,
      createdAt: now,
    },
  ];

  const lenders: LenderRecord[] = [
    {
      id: "lnd-sandbox-bank",
      code: "SB-BANK-01",
      name: "Partner Bank A (Sandbox Adapter)",
      entityType: "BANK",
      vaultMode: "LENDER_CONTROLLED_VAULT",
      integrationMode: "SANDBOX_ADAPTER",
      categories: ["PERSONAL", "HOME", "CAR", "MORTGAGE_LAP", "CORPORATE"],
      isActive: true,
    },
    {
      id: "lnd-sandbox-nbfc",
      code: "SB-NBFC-02",
      name: "Partner NBFC B (Sandbox Adapter)",
      entityType: "NBFC",
      vaultMode: "LENDER_CONTROLLED_VAULT",
      integrationMode: "SANDBOX_ADAPTER",
      categories: ["PERSONAL", "BUSINESS", "MORTGAGE_LAP", "UNSECURED_OD"],
      isActive: true,
    },
  ];

  const jobPositions: JobPosition[] = [
    {
      id: "job-loan-advisor",
      code: "TM-HR-101",
      title: "Loan Advisory Executive",
      department: "Retail Lending",
      location: "Vikhroli West, Mumbai",
      employmentType: "Full-time",
      summary:
        "Guide customers through personal, home, and car loan applications using our consent-first CRM.",
      requirements: [
        "Graduate in any discipline",
        "1+ year experience in retail loan origination preferred",
        "Clear written and verbal communication in English, Hindi, or Marathi",
      ],
      isActive: true,
    },
    {
      id: "job-credit-ops",
      code: "TM-HR-102",
      title: "Document & Credit Operations Analyst",
      department: "Operations",
      location: "Vikhroli West, Mumbai",
      employmentType: "Full-time",
      summary:
        "Verify completeness of income and financial documents before lender submission.",
      requirements: [
        "Background in finance, accounting, or banking operations",
        "Familiarity with GST, ITR, and bank statement checks",
        "Strong attention to data privacy and audit hygiene",
      ],
      isActive: true,
    },
    {
      id: "job-bde",
      code: "TM-HR-103",
      title: "Business Development Associate (SME & Corporate)",
      department: "Commercial Finance",
      location: "Mumbai / Pune",
      employmentType: "Field / Hybrid",
      summary:
        "Support business loan, corporate debt, and unsecured overdraft enquiries across Maharashtra.",
      requirements: [
        "2+ years B2B financial services experience",
        "Ability to coordinate structured documentation packages",
      ],
      isActive: true,
    },
  ];

  const applications: LoanApplication[] = [
    {
      id: "app-seed-1",
      referenceNumber: "TM-2026-10001",
      customerUserId: "usr-cust-1",
      customerName: "Aarav Mehta",
      customerMobile: "9876543210",
      customerEmail: "customer@timematter.local",
      loanCategory: "PERSONAL",
      loanProductId: "prod-personal",
      requestedAmountInr: 500000,
      requestedTenureMonths: 60,
      monthlyIncomeInr: 75000,
      existingEmiInr: 8000,
      employmentType: "SALARIED",
      status: "KYC_PENDING",
      kycStatus: "PENDING",
      submissionChannel: "CUSTOMER_SELF",
      createdByUserId: "usr-cust-1",
      assignedEmployeeId: "usr-agent-a",
      assignedEmployeeName: "Rohan Sharma",
      branchId: "br-mumbai-hq",
      categoryDetails: { employerName: "Sunrise Systems Pvt Ltd", workExperienceYears: 4 },
      consentIds: ["cns-seed-1"],
      customerConfirmedAt: now,
      estimatedEligibleAmountInr: 1356750,
      estimatedEmiInr: 10871,
      notes: [
        {
          id: "note-1",
          applicationId: "app-seed-1",
          authorUserId: "usr-agent-a",
          authorName: "Rohan Sharma",
          noteText: "Requested consent-based PAN verification and last 3 salary slips.",
          createdAt: now,
        },
      ],
      followUps: [],
      submittedAt: now,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "app-seed-2",
      referenceNumber: "TM-2026-10002",
      customerUserId: "usr-cust-2",
      customerName: "Neha Patel",
      customerMobile: "9876543211",
      customerEmail: "neha.patel@timematter.local",
      loanCategory: "HOME",
      loanProductId: "prod-home",
      requestedAmountInr: 3500000,
      requestedTenureMonths: 240,
      monthlyIncomeInr: 145000,
      existingEmiInr: 12000,
      employmentType: "SALARIED",
      status: "DOCUMENTS_UNDER_REVIEW",
      kycStatus: "VERIFIED",
      submissionChannel: "AGENT_ASSISTED",
      createdByUserId: "usr-agent-b",
      assignedEmployeeId: "usr-agent-b",
      assignedEmployeeName: "Priya Nair",
      branchId: "br-pune",
      categoryDetails: { propertyLocation: "Baner, Pune", propertyValue: 4800000 },
      consentIds: ["cns-seed-2"],
      customerConfirmedAt: now,
      estimatedEligibleAmountInr: 3840000,
      estimatedEmiInr: 30930,
      notes: [],
      followUps: [],
      submittedAt: now,
      createdAt: now,
      updatedAt: now,
    },
  ];

  const statusHistory: StatusHistoryEntry[] = [
    {
      id: "hist-1",
      applicationId: "app-seed-1",
      fromStatus: "DRAFT",
      toStatus: "SUBMITTED",
      changedByUserId: "usr-cust-1",
      changedByName: "Aarav Mehta",
      changedByRole: "CUSTOMER",
      note: "Self-service application submitted with processing consent.",
      createdAt: now,
    },
    {
      id: "hist-2",
      applicationId: "app-seed-1",
      fromStatus: "SUBMITTED",
      toStatus: "KYC_PENDING",
      changedByUserId: "usr-agent-a",
      changedByName: "Rohan Sharma",
      changedByRole: "LOAN_AGENT",
      note: "Moved to KYC pending awaiting PAN and address verification.",
      createdAt: now,
    },
    {
      id: "hist-3",
      applicationId: "app-seed-2",
      fromStatus: "SUBMITTED",
      toStatus: "DOCUMENTS_UNDER_REVIEW",
      changedByUserId: "usr-agent-b",
      changedByName: "Priya Nair",
      changedByRole: "LOAN_AGENT",
      note: "Customer confirmed assisted application; documents queued for review.",
      createdAt: now,
    },
  ];

  const consents: ConsentRecord[] = [
    {
      id: "cns-seed-1",
      customerUserId: "usr-cust-1",
      applicationId: "app-seed-1",
      purposeCode: "APPLICATION_PROCESSING",
      purposeVersion: "v1.0-2026",
      granted: true,
      verificationMethod: "SIGNED_SESSION",
      grantedAt: now,
    },
    {
      id: "cns-seed-2",
      customerUserId: "usr-cust-2",
      applicationId: "app-seed-2",
      purposeCode: "ASSISTED_APPLICATION_AUTH",
      purposeVersion: "v1.0-2026",
      granted: true,
      verificationMethod: "OTP_CHALLENGE_SANDBOX",
      grantedAt: now,
    },
  ];

  return {
    branches,
    users,
    loanProducts: LOAN_PRODUCTS,
    lenders,
    applications,
    statusHistory,
    consents,
    documents: [],
    auditLogs: [
      {
        id: "aud-1",
        actorUserId: "usr-admin",
        actorName: "Super Admin",
        actorRole: "SUPER_ADMIN",
        action: "SYSTEM_INITIALIZED",
        resourceType: "PLATFORM",
        outcome: "SUCCESS",
        summary: "Sandbox initialized with 7 loan products, HR recruitment module, and RBAC accounts.",
        createdAt: now,
      },
    ],
    notifications: [
      {
        id: "not-1",
        userId: "usr-cust-1",
        title: "KYC verification pending",
        message: "Application TM-2026-10001 requires consent-based PAN verification and salary slips.",
        isRead: false,
        createdAt: now,
      },
    ],
    grievances: [],
    enquiries: [],
    otpChallenges: [],
    jobPositions,
    recruitmentApplications: [],
  };
}

function ensureDirectories() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(VAULT_DIR)) fs.mkdirSync(VAULT_DIR, { recursive: true });
  if (!fs.existsSync(HR_VAULT_DIR)) fs.mkdirSync(HR_VAULT_DIR, { recursive: true });
}

export function readDb(): DatabaseSchema {
  ensureDirectories();
  if (!fs.existsSync(DB_FILE)) {
    const seed = buildSeedData();
    writeDb(seed);
    return seed;
  }
  return JSON.parse(fs.readFileSync(DB_FILE, "utf8")) as DatabaseSchema;
}

export function writeDb(data: DatabaseSchema): void {
  ensureDirectories();
  const tempPath = `${DB_FILE}.${process.pid}.${Date.now()}.${crypto.randomInt(1000, 9999)}.tmp`;
  try {
    fs.writeFileSync(tempPath, JSON.stringify(data, null, 2), "utf8");
    fs.renameSync(tempPath, DB_FILE);
  } catch (err) {
    try {
      if (fs.existsSync(tempPath)) fs.unlinkSync(tempPath);
    } catch {
      // Ignore cleanup failure for temp file.
    }
    throw err;
  }
}

export function mutateDb<T>(fn: (db: DatabaseSchema) => T): T {
  const db = readDb();
  const result = fn(db);
  writeDb(db);
  return result;
}

export function appendAuditLog(
  db: DatabaseSchema,
  entry: Omit<AuditLogEntry, "id" | "createdAt">
): void {
  db.auditLogs.unshift({
    id: `aud-${crypto.randomUUID()}`,
    createdAt: new Date().toISOString(),
    ...entry,
  });
  if (db.auditLogs.length > 5000) db.auditLogs = db.auditLogs.slice(0, 5000);
}

export function generateApplicationRef(): string {
  return `TM-${new Date().getFullYear()}-${crypto.randomInt(10000, 99999)}`;
}
