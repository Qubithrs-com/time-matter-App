import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import express from "express";
import cookieParser from "cookie-parser";
import multer from "multer";
import { z } from "zod";
import { calculateEmi, estimateEligibility } from "../src/lib/financial-engine.ts";
import { getLoanProductByCategory } from "../src/lib/loan-products.ts";
import {
  generateNumericOtp,
  hashOtp,
  hashPassword,
  sanitizeFilename,
  sha256Hex,
  signDocumentToken,
  signSessionToken,
  verifyDocumentToken,
  verifyPassword,
  verifySessionToken,
} from "../src/lib/security.ts";
import {
  appendAuditLog,
  generateApplicationRef,
  HR_VAULT_DIR,
  mutateDb,
  readDb,
  toPublicUser,
  VAULT_DIR,
} from "../src/lib/store.ts";
import {
  ALLOWED_STATUS_TRANSITIONS,
  canAccessApplication,
  canManageHr,
  canManageOrganization,
  canReviewDocuments,
  canUpdateStatus,
  canViewAuditLogs,
  isEmployeeRole,
} from "../src/lib/workflow.ts";
import type { ApplicationStatus, PublicUser } from "../src/lib/types.ts";

const app = express();
const PORT = Number(process.env.API_PORT || 4000);
const SESSION_COOKIE = "tm_session";
const IS_PRODUCTION = process.env.NODE_ENV === "production";
const MAX_FAILED_LOGINS = 5;
const LOCKOUT_MS = 15 * 60 * 1000;

const ALLOWED_DOC_MIMES = new Set([
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
]);
const ALLOWED_DOC_EXTS = new Set([".pdf", ".jpg", ".jpeg", ".png", ".webp"]);

const ALLOWED_RESUME_MIMES = new Set([
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
]);
const ALLOWED_RESUME_EXTS = new Set([".pdf", ".doc", ".docx"]);

const rateBuckets = new Map<string, { count: number; resetAt: number }>();

function rateLimit(maxRequests: number, windowMs: number): express.RequestHandler {
  return (req, res, next) => {
    const key = `${req.path}:${req.ip || req.socket.remoteAddress || "unknown"}`;
    const now = Date.now();
    const bucket = rateBuckets.get(key);
    if (!bucket || now > bucket.resetAt) {
      rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }
    if (bucket.count >= maxRequests) {
      return res.status(429).json({ error: "Too many requests. Please try again later." });
    }
    bucket.count += 1;
    return next();
  };
}

app.disable("x-powered-by");
app.use(express.json({ limit: "2mb" }));
app.use(cookieParser());

app.use((_req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  next();
});

const ALLOWED_ORIGINS = new Set(
  [
    process.env.APP_URL,
    "http://localhost:3000",
    "http://localhost",
    "https://localhost",
    "capacitor://localhost",
  ].filter(Boolean) as string[]
);

app.use((req, res, next) => {
  const origin = req.headers.origin;
  const isLocalDevOrigin = !IS_PRODUCTION && Boolean(origin?.startsWith("http://localhost:"));
  if (origin && (ALLOWED_ORIGINS.has(origin) || isLocalDevOrigin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
    res.setHeader("Access-Control-Allow-Credentials", "true");
    res.setHeader("Access-Control-Allow-Methods", "GET,POST,PATCH,PUT,DELETE,OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type,Authorization");
  }
  if (req.method === "OPTIONS") {
    return res.sendStatus(204);
  }
  next();
});

function getSessionCookieOptions(req: express.Request): express.CookieOptions {
  const origin = req.headers.origin || "";
  const isCapacitorOrigin = origin === "https://localhost" || origin === "capacitor://localhost";
  return {
    httpOnly: true,
    sameSite: isCapacitorOrigin && IS_PRODUCTION ? "none" : "lax",
    secure: IS_PRODUCTION,
    path: "/",
    maxAge: 8 * 60 * 60 * 1000,
  };
}

const uploadDocument = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!ALLOWED_DOC_MIMES.has(file.mimetype) || !ALLOWED_DOC_EXTS.has(ext)) {
      return cb(new Error("Only PDF, JPG, PNG, and WebP files are allowed."));
    }
    cb(null, true);
  },
});

const uploadResume = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!ALLOWED_RESUME_MIMES.has(file.mimetype) || !ALLOWED_RESUME_EXTS.has(ext)) {
      return cb(new Error("Only PDF, DOC, and DOCX resume files (max 5 MB) are allowed."));
    }
    cb(null, true);
  },
});

app.get("/api/v1/health", (_req, res) => {
  return res.json({ status: "ok", mode: IS_PRODUCTION ? "production" : "development" });
});

function getAuthUser(req: express.Request): PublicUser | null {
  const token = req.cookies?.[SESSION_COOKIE];
  if (!token) return null;
  const payload = verifySessionToken(token);
  if (!payload) return null;
  const user = readDb().users.find((u) => u.id === payload.userId && u.isActive);
  return user ? toPublicUser(user) : null;
}

// ---------------------------------------------------------------------------
// Auth & OTP
// ---------------------------------------------------------------------------
app.post("/api/v1/auth/login", rateLimit(20, 15 * 60 * 1000), (req, res) => {
  const parsed = z.object({ email: z.string().email(), password: z.string().min(6) }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Enter a valid email and password." });

  const emailNormalized = parsed.data.email.trim().toLowerCase();
  const result = mutateDb((db) => {
    const user = db.users.find((u) => u.email.toLowerCase() === emailNormalized);
    if (!user || !user.isActive) {
      appendAuditLog(db, {
        action: "AUTH_LOGIN_FAILED",
        resourceType: "USER",
        outcome: "FAILURE",
        summary: `Failed login for ${emailNormalized}`,
      });
      return { error: "Invalid email or password.", status: 401 as const };
    }
    if (user.lockedUntil && new Date(user.lockedUntil).getTime() > Date.now()) {
      appendAuditLog(db, {
        actorUserId: user.id,
        actorName: user.fullName,
        actorRole: user.role,
        action: "AUTH_LOGIN_LOCKED",
        resourceType: "USER",
        resourceId: user.id,
        outcome: "DENIED",
        summary: "Login attempted while account is temporarily locked.",
      });
      return {
        error: "Account temporarily locked due to repeated failed attempts. Try again in 15 minutes.",
        status: 423 as const,
      };
    }
    if (!verifyPassword(parsed.data.password, user.passwordHash)) {
      user.failedLoginCount += 1;
      if (user.failedLoginCount >= MAX_FAILED_LOGINS) {
        user.lockedUntil = new Date(Date.now() + LOCKOUT_MS).toISOString();
      }
      appendAuditLog(db, {
        actorUserId: user.id,
        actorName: user.fullName,
        actorRole: user.role,
        action: "AUTH_LOGIN_FAILED",
        resourceType: "USER",
        resourceId: user.id,
        outcome: "FAILURE",
        summary:
          user.failedLoginCount >= MAX_FAILED_LOGINS
            ? "Account locked after repeated failed logins."
            : "Incorrect password provided.",
      });
      return { error: "Invalid email or password.", status: 401 as const };
    }
    user.failedLoginCount = 0;
    user.lockedUntil = null;
    appendAuditLog(db, {
      actorUserId: user.id,
      actorName: user.fullName,
      actorRole: user.role,
      action: "AUTH_LOGIN_SUCCESS",
      resourceType: "USER",
      resourceId: user.id,
      outcome: "SUCCESS",
      summary: `Authenticated (${user.role}).`,
    });
    return { user: toPublicUser(user), status: 200 as const };
  });

  if ("error" in result) return res.status(result.status).json({ error: result.error });

  const token = signSessionToken({
    userId: result.user.id,
    role: result.user.role,
    exp: Date.now() + 8 * 60 * 60 * 1000,
  });
  res.cookie(SESSION_COOKIE, token, getSessionCookieOptions(req));
  return res.json({ user: result.user });
});

app.post("/api/v1/auth/register", rateLimit(15, 15 * 60 * 1000), (req, res) => {
  const schema = z.object({
    fullName: z.string().min(2).max(120),
    email: z.string().email(),
    mobileNumber: z.string().regex(/^[6-9]\d{9}$/),
    password: z.string().min(8),
    privacyConsent: z.literal(true),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Complete all fields and consent." });

  const emailNormalized = parsed.data.email.trim().toLowerCase();
  const mobile = parsed.data.mobileNumber.trim();
  const result = mutateDb((db) => {
    if (db.users.some((u) => u.email.toLowerCase() === emailNormalized || u.mobileNumber === mobile)) {
      return { error: "Account already exists.", status: 409 as const };
    }
    const now = new Date().toISOString();
    const userId = `usr-${crypto.randomUUID()}`;
    const newUser = {
      id: userId,
      email: emailNormalized,
      mobileNumber: mobile,
      passwordHash: hashPassword(parsed.data.password),
      fullName: parsed.data.fullName.trim(),
      role: "CUSTOMER" as const,
      customerCode: `TM-CUS-${crypto.randomInt(1000, 9999)}`,
      mfaEnabled: false,
      isActive: true,
      failedLoginCount: 0,
      createdAt: now,
    };
    db.users.push(newUser);
    db.consents.push({
      id: `cns-${crypto.randomUUID()}`,
      customerUserId: userId,
      purposeCode: "APPLICATION_PROCESSING",
      purposeVersion: "v1.0-2026",
      granted: true,
      verificationMethod: "SIGNED_SESSION",
      grantedAt: now,
    });
    return { user: toPublicUser(newUser), status: 201 as const };
  });

  if ("error" in result) return res.status(result.status).json({ error: result.error });
  const token = signSessionToken({
    userId: result.user.id,
    role: result.user.role,
    exp: Date.now() + 8 * 60 * 60 * 1000,
  });
  res.cookie(SESSION_COOKIE, token, getSessionCookieOptions(req));
  return res.status(201).json({ user: result.user });
});

app.post("/api/v1/auth/logout", (_req, res) => {
  res.clearCookie(SESSION_COOKIE, { path: "/" });
  return res.json({ ok: true });
});

app.get("/api/v1/auth/me", (req, res) => {
  return res.json({ user: getAuthUser(req) });
});

app.post("/api/v1/auth/otp", rateLimit(15, 15 * 60 * 1000), (req, res) => {
  const schema = z.object({
    action: z.enum(["SEND", "VERIFY"]),
    mobileNumber: z.string().regex(/^[6-9]\d{9}$/),
    purpose: z.enum(["REGISTER", "LOGIN", "ASSISTED_CONSENT"]),
    challengeId: z.string().optional(),
    code: z.string().length(6).optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid OTP request." });

  if (parsed.data.action === "SEND") {
    const code = generateNumericOtp();
    const challengeId = `otp-${crypto.randomUUID()}`;
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000).toISOString();
    mutateDb((db) => {
      db.otpChallenges.unshift({
        id: challengeId,
        mobileNumber: parsed.data.mobileNumber,
        purpose: parsed.data.purpose,
        codeHash: hashOtp(code),
        sandboxPreviewCode: IS_PRODUCTION ? "" : code,
        expiresAt,
        attempts: 0,
      });
    });
    return res.json({
      challengeId,
      expiresAt,
      ...(IS_PRODUCTION
        ? {}
        : {
            sandboxNotice: `Sandbox OTP generated (${code}). Never expose OTPs in production.`,
          }),
    });
  }

  const out = mutateDb((db) => {
    const c = db.otpChallenges.find(
      (x) => x.id === parsed.data.challengeId && x.mobileNumber === parsed.data.mobileNumber
    );
    if (!c || c.consumedAt || new Date(c.expiresAt).getTime() < Date.now()) {
      return { ok: false, error: "Challenge invalid or expired." };
    }
    if (c.codeHash !== hashOtp(parsed.data.code || "")) {
      return { ok: false, error: "Incorrect OTP." };
    }
    c.consumedAt = new Date().toISOString();
    return { ok: true, challengeId: c.id };
  });
  if (!out.ok) return res.status(400).json({ error: out.error });
  return res.json({ verified: true, challengeId: out.challengeId });
});

// ---------------------------------------------------------------------------
// Public Enquiry, Grievance & Financial Engine
// ---------------------------------------------------------------------------
app.post("/api/v1/public/enquiry", rateLimit(20, 15 * 60 * 1000), (req, res) => {
  const schema = z.object({
    serviceType: z.enum(["LOAN_QUICK_LEAD", "INSURANCE", "CREDIT_CARD", "GENERAL"]).default("GENERAL"),
    fullName: z.string().min(2).max(120),
    age: z.number().int().min(18).max(80).optional(),
    gender: z.string().max(24).optional(),
    email: z.string().email(),
    phone: z.string().regex(/^[6-9]\d{9}$/),
    monthlySalaryInr: z.number().min(0).optional(),
    loanCategory: z
      .enum(["PERSONAL", "BUSINESS", "HOME", "MORTGAGE_LAP", "CAR", "CORPORATE", "UNSECURED_OD"])
      .optional(),
    approximateLoanAmountInr: z.number().min(0).optional(),
    message: z.string().max(1200).default("Enquiry submitted."),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Please complete required fields." });

  const enquiry = mutateDb((db) => {
    const rec = {
      id: `enq-${crypto.randomUUID()}`,
      ...parsed.data,
      fullName: parsed.data.fullName.trim(),
      email: parsed.data.email.trim().toLowerCase(),
      createdAt: new Date().toISOString(),
    };
    db.enquiries.unshift(rec);
    return rec;
  });
  return res.status(201).json({ enquiry });
});

app.post("/api/v1/public/grievance", rateLimit(10, 15 * 60 * 1000), (req, res) => {
  const schema = z.object({
    contactName: z.string().min(2),
    contactEmail: z.string().email(),
    contactPhone: z.string().regex(/^[6-9]\d{9}$/),
    subject: z.string().min(4),
    description: z.string().min(10),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Complete all grievance fields." });

  const grievance = mutateDb((db) => {
    const ticketNumber = `GRV-${new Date().getFullYear()}-${crypto.randomInt(1000, 9999)}`;
    const rec = {
      id: `grv-${crypto.randomUUID()}`,
      ticketNumber,
      ...parsed.data,
      status: "OPEN" as const,
      createdAt: new Date().toISOString(),
    };
    db.grievances.unshift(rec);
    appendAuditLog(db, {
      action: "GRIEVANCE_SUBMITTED",
      resourceType: "GRIEVANCE",
      resourceId: ticketNumber,
      outcome: "SUCCESS",
      summary: `Grievance ${ticketNumber} logged.`,
    });
    return rec;
  });
  return res.status(201).json({ grievance });
});

app.post("/api/v1/financial/calculate", (req, res) => {
  try {
    if (req.body?.mode === "EMI") return res.json(calculateEmi(req.body, true));
    return res.json(estimateEligibility(req.body));
  } catch {
    return res.status(400).json({ error: "Invalid calculation parameters." });
  }
});

// ---------------------------------------------------------------------------
// Applications (RBAC + IDOR Guards)
// ---------------------------------------------------------------------------
app.get("/api/v1/applications", (req, res) => {
  const user = getAuthUser(req);
  if (!user) return res.status(401).json({ error: "Authentication required." });
  if (user.role === "HR_ADMIN") return res.status(403).json({ error: "Forbidden." });

  const q = String(req.query.q || "").trim().toLowerCase();
  const db = readDb();
  let apps = db.applications.filter((a) => canAccessApplication(user, a));
  if (q) {
    apps = apps.filter(
      (a) =>
        a.referenceNumber.toLowerCase().includes(q) ||
        a.customerName.toLowerCase().includes(q) ||
        a.customerMobile.includes(q)
    );
  }
  return res.json({
    applications: apps.sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    notifications: db.notifications.filter((n) => n.userId === user.id).slice(0, 15),
  });
});

app.post("/api/v1/applications", (req, res) => {
  const user = getAuthUser(req);
  if (!user) return res.status(401).json({ error: "Authentication required." });

  const schema = z.object({
    loanCategory: z.enum(["PERSONAL", "BUSINESS", "HOME", "MORTGAGE_LAP", "CAR", "CORPORATE", "UNSECURED_OD"]),
    requestedAmountInr: z.number().positive(),
    requestedTenureMonths: z.number().int().min(6).max(360),
    monthlyIncomeInr: z.number().positive(),
    existingEmiInr: z.number().min(0).default(0),
    employmentType: z.enum(["SALARIED", "SELF_EMPLOYED_PROFESSIONAL", "SELF_EMPLOYED_BUSINESS"]),
    categoryDetails: z.record(z.union([z.string(), z.number(), z.boolean()])).default({}),
    saveAsDraft: z.boolean().default(false),
    consentGranted: z.boolean().default(false),
    customerName: z.string().min(2).optional(),
    customerMobile: z.string().regex(/^[6-9]\d{9}$/).optional(),
    customerEmail: z.string().email().optional(),
    assistedOtpChallengeId: z.string().optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid application details." });

  const input = parsed.data;
  const isAssisted = isEmployeeRole(user.role);
  if (!isAssisted && !input.saveAsDraft && !input.consentGranted) {
    return res.status(400).json({ error: "Explicit processing consent is required to submit." });
  }
  const product = getLoanProductByCategory(input.loanCategory);
  if (!product) return res.status(400).json({ error: "Loan product unavailable." });

  const eligibility = estimateEligibility({
    loanCategory: input.loanCategory,
    netMonthlyIncome: input.monthlyIncomeInr,
    existingMonthlyEmis: input.existingEmiInr,
    annualInterestRatePct: product.defaultRate,
    tenureMonths: input.requestedTenureMonths,
    employmentType: input.employmentType,
    requestedAmountInr: input.requestedAmountInr,
  });

  const outcome = mutateDb((db) => {
    const now = new Date().toISOString();
    let customerUserId = user.id;
    let customerName = user.fullName;
    let customerMobile = user.mobileNumber;
    let customerEmail = user.email;
    let assignedEmployeeId: string | undefined;
    let assignedEmployeeName: string | undefined;

    if (isAssisted) {
      if (!input.customerName || !input.customerMobile || !input.customerEmail) {
        return { error: "Customer details required.", status: 400 as const };
      }
      if (!input.saveAsDraft) {
        const verified = db.otpChallenges.find(
          (c) =>
            c.id === input.assistedOtpChallengeId &&
            c.mobileNumber === input.customerMobile &&
            c.purpose === "ASSISTED_CONSENT" &&
            Boolean(c.consumedAt)
        );
        if (!verified) return { error: "Verified OTP consent required.", status: 400 as const };
      }
      customerUserId = `usr-${crypto.randomUUID()}`;
      customerName = input.customerName.trim();
      customerMobile = input.customerMobile.trim();
      customerEmail = input.customerEmail.trim().toLowerCase();
      assignedEmployeeId = user.id;
      assignedEmployeeName = user.fullName;
    } else {
      const agents = db.users.filter((u) => u.role === "LOAN_AGENT" && u.isActive);
      if (agents.length > 0) {
        const picked = agents[db.applications.length % agents.length];
        assignedEmployeeId = picked.id;
        assignedEmployeeName = picked.fullName;
      }
    }

    const appId = `app-${crypto.randomUUID()}`;
    const status = input.saveAsDraft ? "DRAFT" : "SUBMITTED";
    const application = {
      id: appId,
      referenceNumber: generateApplicationRef(),
      customerUserId,
      customerName,
      customerMobile,
      customerEmail,
      loanCategory: input.loanCategory,
      loanProductId: product.id,
      requestedAmountInr: input.requestedAmountInr,
      requestedTenureMonths: input.requestedTenureMonths,
      monthlyIncomeInr: input.monthlyIncomeInr,
      existingEmiInr: input.existingEmiInr,
      employmentType: input.employmentType,
      status: status as "DRAFT" | "SUBMITTED",
      kycStatus: "PENDING" as const,
      submissionChannel: (isAssisted ? "AGENT_ASSISTED" : "CUSTOMER_SELF") as "AGENT_ASSISTED" | "CUSTOMER_SELF",
      createdByUserId: user.id,
      assignedEmployeeId,
      assignedEmployeeName,
      categoryDetails: input.categoryDetails,
      consentIds: [],
      customerConfirmedAt: !input.saveAsDraft ? now : null,
      estimatedEligibleAmountInr: eligibility.estimatedEligibleAmount,
      estimatedEmiInr: eligibility.estimatedEmiAtEligible,
      notes: [],
      followUps: [],
      submittedAt: !input.saveAsDraft ? now : undefined,
      createdAt: now,
      updatedAt: now,
    };
    db.applications.unshift(application);
    db.statusHistory.unshift({
      id: `hist-${crypto.randomUUID()}`,
      applicationId: appId,
      fromStatus: null,
      toStatus: status,
      changedByUserId: user.id,
      changedByName: user.fullName,
      changedByRole: user.role,
      note: isAssisted ? "Assisted application submitted with OTP consent." : "Submitted online.",
      createdAt: now,
    });
    appendAuditLog(db, {
      actorUserId: user.id,
      actorName: user.fullName,
      actorRole: user.role,
      action: isAssisted ? "ASSISTED_APPLICATION_CREATED" : "APPLICATION_CREATED",
      resourceType: "LOAN_APPLICATION",
      resourceId: application.referenceNumber,
      outcome: "SUCCESS",
      summary: `${product.name} (${status})`,
    });
    return { application, status: 201 as const };
  });

  if ("error" in outcome) return res.status(outcome.status).json({ error: outcome.error });
  return res.status(201).json({ application: outcome.application });
});

app.get("/api/v1/applications/:id", (req, res) => {
  const user = getAuthUser(req);
  if (!user) return res.status(401).json({ error: "Authentication required." });
  const db = readDb();
  const appRecord = db.applications.find((a) => a.id === req.params.id);
  if (!appRecord) return res.status(404).json({ error: "Not found." });
  if (!canAccessApplication(user, appRecord)) return res.status(403).json({ error: "Access denied." });

  return res.json({
    application: appRecord,
    history: db.statusHistory.filter((h) => h.applicationId === appRecord.id),
    documents: db.documents.filter((d) => d.applicationId === appRecord.id),
    availableTransitions:
      user.role === "CUSTOMER"
        ? ALLOWED_STATUS_TRANSITIONS[appRecord.status].filter((s) => s === "WITHDRAWN")
        : ALLOWED_STATUS_TRANSITIONS[appRecord.status],
  });
});

app.patch("/api/v1/applications/:id", (req, res) => {
  const user = getAuthUser(req);
  if (!user) return res.status(401).json({ error: "Authentication required." });

  const result = mutateDb((db) => {
    const appRecord = db.applications.find((a) => a.id === req.params.id);
    if (!appRecord) return { error: "Not found.", status: 404 as const };
    if (!canAccessApplication(user, appRecord)) return { error: "Access denied.", status: 403 as const };

    const now = new Date().toISOString();
    if (req.body.action === "STATUS") {
      const next = req.body.status as ApplicationStatus;
      if (!canUpdateStatus(user, appRecord, next)) {
        return { error: "Invalid status transition.", status: 400 as const };
      }
      const prev = appRecord.status;
      appRecord.status = next;
      appRecord.updatedAt = now;
      db.statusHistory.unshift({
        id: `hist-${crypto.randomUUID()}`,
        applicationId: appRecord.id,
        fromStatus: prev,
        toStatus: next,
        changedByUserId: user.id,
        changedByName: user.fullName,
        changedByRole: user.role,
        note: req.body.note || `Updated to ${next}`,
        createdAt: now,
      });
      return { application: appRecord, status: 200 as const };
    }

    if (req.body.action === "REVIEW_DOC") {
      if (!canReviewDocuments(user.role)) return { error: "Forbidden.", status: 403 as const };
      const doc = db.documents.find((d) => d.id === req.body.documentId && d.applicationId === appRecord.id);
      if (!doc) return { error: "Document not found.", status: 404 as const };
      doc.verificationStatus = req.body.verificationStatus || "APPROVED";
      doc.reviewedByUserId = user.id;
      doc.reviewedAt = now;
      return { application: appRecord, status: 200 as const };
    }

    return { error: "Unsupported action.", status: 400 as const };
  });

  if ("error" in result) return res.status(result.status).json({ error: result.error });
  return res.json({ application: result.application });
});

// ---------------------------------------------------------------------------
// Documents (Private Vault + 60s Signed Tokens)
// ---------------------------------------------------------------------------
app.post("/api/v1/documents", uploadDocument.single("file"), (req, res) => {
  const user = getAuthUser(req);
  if (!user) return res.status(401).json({ error: "Authentication required." });
  const file = req.file;
  const applicationId = String(req.body.applicationId || "");
  const documentType = String(req.body.documentType || "SUPPORTING_DOC");
  if (!file || !applicationId) return res.status(400).json({ error: "File and applicationId required." });

  const db = readDb();
  const appRecord = db.applications.find((a) => a.id === applicationId);
  if (!appRecord || !canAccessApplication(user, appRecord)) {
    return res.status(403).json({ error: "Access denied." });
  }

  const safeName = sanitizeFilename(file.originalname);
  const docId = `doc-${crypto.randomUUID()}`;
  if (!fs.existsSync(VAULT_DIR)) fs.mkdirSync(VAULT_DIR, { recursive: true });
  fs.writeFileSync(path.join(VAULT_DIR, `${docId}_${safeName}`), file.buffer);

  const doc = mutateDb((draft) => {
    const rec = {
      id: docId,
      applicationId: appRecord.id,
      customerUserId: appRecord.customerUserId,
      documentType,
      originalFilename: safeName,
      mimeType: file.mimetype,
      fileSizeBytes: file.size,
      sha256Checksum: sha256Hex(file.buffer),
      vaultProvider: "LENDER_VAULT_SANDBOX" as const,
      malwareScanStatus: "CLEAN" as const,
      verificationStatus: "PENDING" as const,
      uploadedByUserId: user.id,
      createdAt: new Date().toISOString(),
    };
    draft.documents.unshift(rec);
    return rec;
  });
  return res.status(201).json({ document: doc });
});

app.post("/api/v1/documents/:id/token", (req, res) => {
  const user = getAuthUser(req);
  if (!user) return res.status(401).json({ error: "Authentication required." });
  const db = readDb();
  const doc = db.documents.find((d) => d.id === req.params.id);
  if (!doc) return res.status(404).json({ error: "Document not found." });
  const appRecord = db.applications.find((a) => a.id === doc.applicationId);
  if (!appRecord || !canAccessApplication(user, appRecord)) return res.status(403).json({ error: "Access denied." });

  const action = req.body?.action === "download" ? "download" : "preview";
  const token = signDocumentToken({ documentId: doc.id, userId: user.id, action, exp: Date.now() + 60_000 });
  return res.json({ url: `/api/v1/documents/file?token=${encodeURIComponent(token)}`, expiresInSeconds: 60 });
});

app.get("/api/v1/documents/file", (req, res) => {
  const verified = verifyDocumentToken(String(req.query.token || ""));
  if (!verified) return res.status(403).json({ error: "Invalid or expired token." });
  const doc = readDb().documents.find((d) => d.id === verified.documentId);
  if (!doc) return res.status(404).json({ error: "Not found." });
  const fullPath = path.join(VAULT_DIR, `${doc.id}_${doc.originalFilename}`);
  if (!fs.existsSync(fullPath)) return res.status(404).json({ error: "Unavailable." });
  mutateDb((db) => {
    appendAuditLog(db, {
      actorUserId: verified.userId,
      action: verified.action === "download" ? "DOCUMENT_DOWNLOADED" : "DOCUMENT_PREVIEWED",
      resourceType: "DOCUMENT",
      resourceId: doc.id,
      outcome: "SUCCESS",
      summary: `${doc.documentType} accessed via signed token.`,
    });
  });
  res.setHeader("Content-Type", doc.mimeType);
  res.setHeader("Content-Disposition", `${verified.action === "download" ? "attachment" : "inline"}; filename="${doc.originalFilename}"`);
  res.setHeader("X-Content-Type-Options", "nosniff");
  return res.send(fs.readFileSync(fullPath));
});

// ---------------------------------------------------------------------------
// Admin & HR Recruitment (Isolated)
// ---------------------------------------------------------------------------
app.get("/api/v1/admin/overview", (req, res) => {
  const user = getAuthUser(req);
  if (!user || (!canManageOrganization(user.role) && !canViewAuditLogs(user.role))) {
    return res.status(403).json({ error: "Admin or Auditor access required." });
  }
  const db = readDb();
  return res.json({
    metrics: {
      totalCustomers: db.users.filter((u) => u.role === "CUSTOMER").length,
      totalEmployees: db.users.filter((u) => u.role !== "CUSTOMER").length,
      totalApplications: db.applications.length,
      totalDocuments: db.documents.length,
      totalEnquiries: db.enquiries.length,
      hrApplications: db.recruitmentApplications.length,
    },
    employees: db.users.filter((u) => u.role !== "CUSTOMER").map(toPublicUser),
    applications: db.applications,
    loanProducts: db.loanProducts,
    auditLogs: db.auditLogs.slice(0, 100),
  });
});

app.get("/api/v1/hr/jobs", (_req, res) => {
  return res.json({ positions: readDb().jobPositions.filter((p) => p.isActive) });
});

app.get("/api/v1/hr/applications", (req, res) => {
  const user = getAuthUser(req);
  if (!user || !canManageHr(user.role)) return res.status(403).json({ error: "HR Admin required." });
  return res.json({ applications: readDb().recruitmentApplications });
});

app.post("/api/v1/hr/applications", rateLimit(15, 15 * 60 * 1000), uploadResume.single("resume"), (req, res) => {
  const positionId = String(req.body.positionId || "");
  const fullName = String(req.body.fullName || "").trim();
  const mobileNumber = String(req.body.mobileNumber || "").trim();
  const personalEmail = String(req.body.personalEmail || "").trim().toLowerCase();
  if (!positionId || !fullName || !/^[6-9]\d{9}$/.test(mobileNumber) || !personalEmail.includes("@")) {
    return res.status(400).json({ error: "Complete required recruitment fields." });
  }
  let resumeFilename: string | undefined;
  let resumeMimeType: string | undefined;
  let resumeStoredKey: string | undefined;
  if (req.file) {
    if (!fs.existsSync(HR_VAULT_DIR)) fs.mkdirSync(HR_VAULT_DIR, { recursive: true });
    resumeFilename = sanitizeFilename(req.file.originalname);
    resumeMimeType = req.file.mimetype;
    resumeStoredKey = `hr_${crypto.randomUUID()}_${resumeFilename}`;
    fs.writeFileSync(path.join(HR_VAULT_DIR, resumeStoredKey), req.file.buffer);
  }

  const out = mutateDb((db) => {
    const pos = db.jobPositions.find((p) => p.id === positionId);
    if (!pos) return { error: "Position not found.", status: 404 as const };
    const now = new Date().toISOString();
    const applicationCode = `TM-CAND-${new Date().getFullYear()}-${crypto.randomInt(1000, 9999)}`;
    db.recruitmentApplications.unshift({
      id: `hrapp-${crypto.randomUUID()}`,
      applicationCode,
      positionId: pos.id,
      positionTitle: pos.title,
      fullName,
      mobileNumber,
      alternateMobile: req.body.alternateMobile || undefined,
      personalEmail,
      residentialAddress: String(req.body.residentialAddress || ""),
      highestQualification: String(req.body.highestQualification || ""),
      workExperienceYears: String(req.body.workExperienceYears || ""),
      lastOrganization: req.body.lastOrganization || undefined,
      references: [],
      resumeFilename,
      resumeMimeType,
      resumeStoredKey,
      status: "NEW",
      hrNotes: [],
      createdAt: now,
      updatedAt: now,
    });
    return { application: { applicationCode, positionTitle: pos.title }, status: 201 as const };
  });
  if ("error" in out) return res.status(out.status).json({ error: out.error });
  return res.status(201).json(out);
});

app.patch("/api/v1/hr/applications/:id", (req, res) => {
  const user = getAuthUser(req);
  if (!user || !canManageHr(user.role)) return res.status(403).json({ error: "HR Admin required." });
  const out = mutateDb((db) => {
    const appRecord = db.recruitmentApplications.find((a) => a.id === req.params.id);
    if (!appRecord) return { error: "Not found.", status: 404 as const };
    if (req.body.status) appRecord.status = req.body.status;
    appRecord.updatedAt = new Date().toISOString();
    return { application: appRecord, status: 200 as const };
  });
  if ("error" in out) return res.status(out.status).json({ error: out.error });
  return res.json({ application: out.application });
});

app.get("/api/v1/hr/resume", (req, res) => {
  const user = getAuthUser(req);
  if (!user || !canManageHr(user.role)) return res.status(403).json({ error: "HR Admin required." });
  const appRecord = readDb().recruitmentApplications.find((a) => a.id === req.query.id);
  if (!appRecord?.resumeStoredKey || !appRecord.resumeFilename) {
    return res.status(404).json({ error: "Resume not found." });
  }
  const fullPath = path.join(HR_VAULT_DIR, appRecord.resumeStoredKey);
  if (!fs.existsSync(fullPath)) return res.status(404).json({ error: "Unavailable." });
  mutateDb((db) => {
    appendAuditLog(db, {
      actorUserId: user.id,
      actorName: user.fullName,
      actorRole: user.role,
      action: "HR_RESUME_DOWNLOADED",
      resourceType: "HR_APPLICATION",
      resourceId: appRecord.applicationCode,
      outcome: "SUCCESS",
      summary: `Resume downloaded for ${appRecord.applicationCode}.`,
    });
  });
  res.setHeader("Content-Type", appRecord.resumeMimeType || "application/pdf");
  res.setHeader("Content-Disposition", `attachment; filename="${appRecord.resumeFilename}"`);
  res.setHeader("X-Content-Type-Options", "nosniff");
  return res.send(fs.readFileSync(fullPath));
});

app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  if (err instanceof multer.MulterError) {
    const message =
      err.code === "LIMIT_FILE_SIZE"
        ? "File exceeds maximum allowed size."
        : `Upload error: ${err.message}`;
    return res.status(400).json({ error: message });
  }
  if (err instanceof Error && err.message.includes("Only PDF")) {
    return res.status(400).json({ error: err.message });
  }
  if (err instanceof SyntaxError) {
    return res.status(400).json({ error: "Malformed JSON request body." });
  }
  console.error("[Time Matter API] Unhandled error:", err);
  return res.status(500).json({ error: "Internal server error." });
});

app.listen(PORT, () => {
  console.log(`[Time Matter API] Listening on http://localhost:${PORT}`);
});
