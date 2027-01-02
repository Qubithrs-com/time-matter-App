import test from "node:test";
import assert from "node:assert/strict";
import {
  hashPassword,
  verifyPassword,
  signDocumentToken,
  verifyDocumentToken,
  signSessionToken,
  verifySessionToken,
  sanitizeFilename,
  maskMobileNumber,
} from "../src/lib/security.ts";
import {
  canAccessApplication,
  canManageHr,
  canUpdateStatus,
  isValidStatusTransition,
} from "../src/lib/workflow.ts";

test("password hashing verifies valid and rejects invalid passwords", () => {
  const h = hashPassword("TimeMatter@2026");
  assert.equal(verifyPassword("TimeMatter@2026", h), true);
  assert.equal(verifyPassword("wrong", h), false);
});

test("short-lived document tokens verify and reject expired tokens", () => {
  const valid = signDocumentToken({ documentId: "d1", userId: "u1", action: "download", exp: Date.now() + 30000 });
  assert.equal(verifyDocumentToken(valid)?.documentId, "d1");

  const expired = signDocumentToken({ documentId: "d1", userId: "u1", action: "download", exp: Date.now() - 10 });
  assert.equal(verifyDocumentToken(expired), null);
});

test("IDOR and HR separation of duties", () => {
  const app = { customerUserId: "c1", assignedEmployeeId: "agent-b", branchId: "br-pune" };
  assert.equal(canAccessApplication({ id: "agent-a", role: "LOAN_AGENT" }, app), false);
  assert.equal(canAccessApplication({ id: "hr-1", role: "HR_ADMIN" }, app), false);
  assert.equal(canManageHr("HR_ADMIN"), true);
  assert.equal(canManageHr("LOAN_AGENT"), false);
});

test("workflow transitions and mobile masking", () => {
  assert.equal(isValidStatusTransition("DRAFT", "SUBMITTED"), true);
  assert.equal(isValidStatusTransition("DRAFT", "DISBURSED"), false);
  assert.equal(maskMobileNumber("9876543210"), "******3210");
});

test("session tokens verify valid payloads and reject tampered or expired tokens", () => {
  const valid = signSessionToken({ userId: "u1", role: "CUSTOMER", exp: Date.now() + 60_000 });
  assert.equal(verifySessionToken(valid)?.userId, "u1");
  assert.equal(verifySessionToken(`${valid}x`), null);

  const expired = signSessionToken({ userId: "u1", role: "CUSTOMER", exp: Date.now() - 10 });
  assert.equal(verifySessionToken(expired), null);
});

test("sanitizeFilename strips path traversal and unsafe characters", () => {
  const cleaned = sanitizeFilename("../../etc/passwd<script>.pdf");
  assert.equal(cleaned.includes(".."), false);
  assert.equal(cleaned.includes("/"), false);
  assert.equal(cleaned.includes("<"), false);
  assert.ok(cleaned.endsWith(".pdf"));
});

test("customers can only withdraw their own applications and auditors are read-only", () => {
  const app = {
    id: "a1",
    referenceNumber: "TM-2026-1",
    customerUserId: "c1",
    customerName: "Test",
    customerMobile: "9876543210",
    customerEmail: "c1@example.com",
    loanCategory: "PERSONAL" as const,
    loanProductId: "prod-personal",
    requestedAmountInr: 100000,
    requestedTenureMonths: 12,
    monthlyIncomeInr: 50000,
    existingEmiInr: 0,
    employmentType: "SALARIED",
    status: "SUBMITTED" as const,
    kycStatus: "PENDING" as const,
    submissionChannel: "CUSTOMER_SELF" as const,
    createdByUserId: "c1",
    categoryDetails: {},
    consentIds: [],
    notes: [],
    followUps: [],
    createdAt: "",
    updatedAt: "",
  };
  assert.equal(canUpdateStatus({ id: "c1", role: "CUSTOMER" }, app, "WITHDRAWN"), true);
  assert.equal(canUpdateStatus({ id: "c1", role: "CUSTOMER" }, app, "APPROVED"), false);
  assert.equal(canUpdateStatus({ id: "aud1", role: "AUDITOR" }, app, "KYC_PENDING"), false);
});
