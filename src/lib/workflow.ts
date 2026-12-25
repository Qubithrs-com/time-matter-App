import type { ApplicationStatus, LoanApplication, PublicUser, UserRole } from "./types.ts";

export const STATUS_LABELS: Record<ApplicationStatus, string> = {
  DRAFT: "Draft",
  SUBMITTED: "Submitted",
  KYC_PENDING: "KYC pending",
  DOCUMENTS_PENDING: "Documents pending",
  DOCUMENTS_UNDER_REVIEW: "Under review",
  ELIGIBILITY_ASSESSMENT: "Eligibility assessment",
  READY_FOR_LENDER: "Ready for lender",
  SUBMITTED_TO_LENDER: "Sent to lender",
  LENDER_PROCESSING: "Lender processing",
  APPROVED: "Approved",
  REJECTED: "Rejected",
  DISBURSEMENT_PENDING: "Disbursement pending",
  DISBURSED: "Disbursed",
  MORE_INFO_REQUIRED: "More info required",
  ON_HOLD: "On hold",
  WITHDRAWN: "Withdrawn",
  EXPIRED: "Expired",
  CANCELLED: "Cancelled",
};

export const ALLOWED_STATUS_TRANSITIONS: Record<ApplicationStatus, ApplicationStatus[]> = {
  DRAFT: ["SUBMITTED", "WITHDRAWN", "CANCELLED"],
  SUBMITTED: ["KYC_PENDING", "DOCUMENTS_PENDING", "MORE_INFO_REQUIRED", "ON_HOLD", "WITHDRAWN"],
  KYC_PENDING: ["DOCUMENTS_PENDING", "DOCUMENTS_UNDER_REVIEW", "MORE_INFO_REQUIRED", "ON_HOLD", "WITHDRAWN"],
  DOCUMENTS_PENDING: ["DOCUMENTS_UNDER_REVIEW", "MORE_INFO_REQUIRED", "ON_HOLD", "WITHDRAWN"],
  DOCUMENTS_UNDER_REVIEW: ["ELIGIBILITY_ASSESSMENT", "DOCUMENTS_PENDING", "MORE_INFO_REQUIRED", "ON_HOLD", "WITHDRAWN"],
  ELIGIBILITY_ASSESSMENT: ["READY_FOR_LENDER", "MORE_INFO_REQUIRED", "ON_HOLD", "REJECTED", "WITHDRAWN"],
  READY_FOR_LENDER: ["SUBMITTED_TO_LENDER", "ON_HOLD", "WITHDRAWN"],
  SUBMITTED_TO_LENDER: ["LENDER_PROCESSING", "MORE_INFO_REQUIRED", "ON_HOLD"],
  LENDER_PROCESSING: ["APPROVED", "REJECTED", "MORE_INFO_REQUIRED", "ON_HOLD"],
  APPROVED: ["DISBURSEMENT_PENDING", "DISBURSED", "CANCELLED"],
  REJECTED: [],
  DISBURSEMENT_PENDING: ["DISBURSED", "ON_HOLD", "CANCELLED"],
  DISBURSED: [],
  MORE_INFO_REQUIRED: ["KYC_PENDING", "DOCUMENTS_PENDING", "DOCUMENTS_UNDER_REVIEW", "WITHDRAWN"],
  ON_HOLD: ["KYC_PENDING", "DOCUMENTS_PENDING", "DOCUMENTS_UNDER_REVIEW", "ELIGIBILITY_ASSESSMENT", "LENDER_PROCESSING", "WITHDRAWN", "CANCELLED"],
  WITHDRAWN: [],
  EXPIRED: [],
  CANCELLED: [],
};

export function isValidStatusTransition(from: ApplicationStatus, to: ApplicationStatus): boolean {
  return from !== to && (ALLOWED_STATUS_TRANSITIONS[from]?.includes(to) ?? false);
}

export function isEmployeeRole(role: UserRole): boolean {
  return [
    "LOAN_AGENT",
    "DOCUMENT_REVIEWER",
    "LOAN_MANAGER",
    "BRANCH_MANAGER",
    "COMPLIANCE_OFFICER",
    "AUDITOR",
    "HR_ADMIN",
    "SUPER_ADMIN",
  ].includes(role);
}

export function canAccessApplication(
  user: Pick<PublicUser, "id" | "role" | "branchId">,
  application: Pick<LoanApplication, "customerUserId" | "assignedEmployeeId" | "branchId">
): boolean {
  if (user.role === "SUPER_ADMIN" || user.role === "AUDITOR" || user.role === "COMPLIANCE_OFFICER") {
    return true;
  }
  if (user.role === "HR_ADMIN") {
    // Separation of duties: HR cannot access customer loan files.
    return false;
  }
  if (user.role === "CUSTOMER") {
    return application.customerUserId === user.id;
  }
  if (user.role === "BRANCH_MANAGER") {
    return Boolean(user.branchId && application.branchId === user.branchId) || application.assignedEmployeeId === user.id;
  }
  if (user.role === "LOAN_MANAGER") {
    return true;
  }
  return application.assignedEmployeeId === user.id;
}

export function canReviewDocuments(role: UserRole): boolean {
  return ["DOCUMENT_REVIEWER", "LOAN_MANAGER", "BRANCH_MANAGER", "SUPER_ADMIN"].includes(role);
}

export function canManageOrganization(role: UserRole): boolean {
  return role === "SUPER_ADMIN";
}

export function canViewAuditLogs(role: UserRole): boolean {
  return ["SUPER_ADMIN", "AUDITOR", "COMPLIANCE_OFFICER"].includes(role);
}

export function canManageHr(role: UserRole): boolean {
  return role === "HR_ADMIN" || role === "SUPER_ADMIN";
}

export function canUpdateStatus(
  user: Pick<PublicUser, "id" | "role" | "branchId">,
  application: LoanApplication,
  targetStatus: ApplicationStatus
): boolean {
  if (user.role === "CUSTOMER") {
    return (
      application.customerUserId === user.id &&
      targetStatus === "WITHDRAWN" &&
      isValidStatusTransition(application.status, targetStatus)
    );
  }
  if (["AUDITOR", "COMPLIANCE_OFFICER", "HR_ADMIN"].includes(user.role)) return false;
  return canAccessApplication(user, application) && isValidStatusTransition(application.status, targetStatus);
}
