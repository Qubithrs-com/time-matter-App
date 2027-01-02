import crypto from "node:crypto";
import type { UserRole } from "./types.ts";

const IS_PRODUCTION = process.env.NODE_ENV === "production";

function resolveSecret(envKey: string, devFallback: string): string {
  const value = process.env[envKey]?.trim();
  if (value && value.length >= 32) return value;
  if (IS_PRODUCTION) {
    throw new Error(`[Security] ${envKey} must be set to at least 32 characters in production.`);
  }
  return value || devFallback;
}

const SESSION_SECRET = resolveSecret(
  "SESSION_SECRET",
  "tm_sandbox_dev_session_secret_change_in_prod_64hex"
);
const DOCUMENT_SECRET = resolveSecret(
  "DOCUMENT_TOKEN_SECRET",
  "tm_sandbox_dev_doc_secret_change_in_prod_64hex"
);

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(":");
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  const expected = Buffer.from(keyHex, "hex");
  const actual = crypto.scryptSync(password, salt, 64);
  return expected.length === actual.length && crypto.timingSafeEqual(expected, actual);
}

export function hashOtp(code: string): string {
  return crypto.createHash("sha256").update(`${SESSION_SECRET}:otp:${code}`).digest("hex");
}

export function generateNumericOtp(): string {
  return String(crypto.randomInt(100000, 999999));
}

export function signSessionToken(payload: {
  userId: string;
  role: UserRole;
  exp: number;
}): string {
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = crypto.createHmac("sha256", SESSION_SECRET).update(encoded).digest("base64url");
  return `${encoded}.${sig}`;
}

export function verifySessionToken(
  token: string
): { userId: string; role: UserRole; exp: number } | null {
  try {
    const parts = token.split(".");
    if (parts.length !== 2) return null;
    const [encoded, sig] = parts;
    const expectedSig = crypto
      .createHmac("sha256", SESSION_SECRET)
      .update(encoded)
      .digest("base64url");
    const sigBuf = Buffer.from(sig);
    const expBuf = Buffer.from(expectedSig);
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) return null;
    const data = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8")) as {
      userId: string;
      role: UserRole;
      exp: number;
    };
    if (!data.userId || !data.role || Date.now() > data.exp) return null;
    return data;
  } catch {
    return null;
  }
}

export function signDocumentToken(payload: {
  documentId: string;
  userId: string;
  action: "preview" | "download";
  exp: number;
}): string {
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = crypto.createHmac("sha256", DOCUMENT_SECRET).update(encoded).digest("base64url");
  return `${encoded}.${sig}`;
}

export function verifyDocumentToken(token: string): {
  documentId: string;
  userId: string;
  action: "preview" | "download";
  exp: number;
} | null {
  try {
    const parts = token.split(".");
    if (parts.length !== 2) return null;
    const [encoded, sig] = parts;
    const expectedSig = crypto
      .createHmac("sha256", DOCUMENT_SECRET)
      .update(encoded)
      .digest("base64url");
    const sigBuf = Buffer.from(sig);
    const expBuf = Buffer.from(expectedSig);
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) return null;
    const data = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8")) as {
      documentId: string;
      userId: string;
      action: "preview" | "download";
      exp: number;
    };
    if (!data.documentId || !data.userId || Date.now() > data.exp) return null;
    return data;
  } catch {
    return null;
  }
}

export function maskMobileNumber(mobile: string): string {
  const digits = mobile.replace(/\D/g, "");
  if (digits.length < 4) return "****";
  return `******${digits.slice(-4)}`;
}

export function sanitizeFilename(filename: string): string {
  return filename
    .replace(/[^a-zA-Z0-9._-]/g, "_")
    .replace(/\.{2,}/g, "_")
    .slice(0, 120);
}

export function sha256Hex(buffer: Buffer): string {
  return crypto.createHash("sha256").update(buffer).digest("hex");
}
