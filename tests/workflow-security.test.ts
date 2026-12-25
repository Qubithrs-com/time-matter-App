import test from "node:test";
import assert from "node:assert/strict";
import {
  hashPassword,
  verifyPassword,
  signDocumentToken,
  verifyDocumentToken,
  maskMobileNumber,
} from "../src/lib/security.ts";
import { canAccessApplication, canManageHr, isValidStatusTransition } from "../src/lib/workflow.ts";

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
