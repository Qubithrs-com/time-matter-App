import React, { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { StatusBadge } from "@/components/StatusBadge";
import { OriginButton } from "@/components/ui/origin-button";
import { ColorFillCard } from "@/components/ui/color-fill-card";
import { AuthForm } from "@/components/ui/sign-in";
import { BrexUnderlineTabs } from "@/components/ui/brex-elements";
import { CARD_DARK_GLASS, CARD_DARK_TO_LIGHT, CARD_SURFACE_LIGHT } from "@/lib/card-presets";
import {
  ORIGIN_BTN_BLOCK_CARD,
  ORIGIN_BTN_DANGER,
  ORIGIN_BTN_DARK_GHOST,
  ORIGIN_BTN_EMERALD,
  ORIGIN_BTN_OBSIDIAN,
  ORIGIN_BTN_SELECT_ACTIVE,
  ORIGIN_BTN_SELECT_IDLE,
  ORIGIN_BTN_SIGNAL,
} from "@/lib/button-presets";
import { formatInr } from "@/lib/financial-engine";
import { apiUrl, safeReadJson } from "@/lib/api";
import { maskMobileNumber } from "@/lib/security-client";
import { LOAN_PRODUCTS } from "@/lib/loan-products";
import { STATUS_LABELS } from "@/lib/workflow";
import type {
  ApplicationStatus,
  AuditLogEntry,
  DocumentMetadata,
  LoanApplication,
  LoanCategory,
  PublicUser,
  RecruitmentApplication,
  RecruitmentStatus,
  StatusHistoryEntry,
} from "@/lib/types";

interface Detail {
  application: LoanApplication;
  history: StatusHistoryEntry[];
  documents: DocumentMetadata[];
  availableTransitions: ApplicationStatus[];
}

async function fetchSessionUser(): Promise<PublicUser | null> {
  try {
    const res = await fetch("/api/v1/auth/me");
    if (!res.ok) return null;
    const data = await res.json();
    return (data?.user as PublicUser) || null;
  } catch {
    return null;
  }
}

export function CustomerPortalPage() {
  const navigate = useNavigate();
  const [user, setUser] = useState<PublicUser | null>(null);
  const [apps, setApps] = useState<LoanApplication[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [detail, setDetail] = useState<Detail | null>(null);
  const [docType, setDocType] = useState("SALARY_SLIP");
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const currentUser = await fetchSessionUser();
      if (!currentUser) {
        setUser(null);
        setLoading(false);
        return;
      }
      setUser(currentUser);
      const res = await fetch("/api/v1/applications");
      if (res.ok) {
        const data = await res.json();
        setApps(data.applications || []);
        if (data.applications?.length) setSelectedId((p) => p || data.applications[0].id);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const loadDetail = useCallback(async (id: string) => {
    const res = await fetch(`/api/v1/applications/${id}`);
    if (res.ok) setDetail(await res.json());
  }, []);

  useEffect(() => {
    if (selectedId) loadDetail(selectedId);
  }, [selectedId, loadDetail]);

  async function onUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !selectedId) return;
    setMsg("");
    setErr("");
    try {
      const fd = new FormData();
      fd.append("applicationId", selectedId);
      fd.append("documentType", docType);
      fd.append("file", file);
      const res = await fetch("/api/v1/documents", { method: "POST", body: fd });
      const data = await safeReadJson<{ error?: string; document?: { originalFilename: string } }>(res);
      if (!res.ok || !data.document) setErr(data.error || "Upload failed.");
      else {
        setMsg(`Uploaded ${data.document.originalFilename}.`);
        loadDetail(selectedId);
      }
    } catch (error) {
      setErr(error instanceof Error ? error.message : "Upload failed.");
    }
    e.target.value = "";
  }

  async function downloadDoc(id: string) {
    try {
      const res = await fetch(`/api/v1/documents/${id}/token`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "download" }),
      });
      const data = await safeReadJson<{ error?: string; url?: string }>(res);
      if (res.ok && data.url) window.open(apiUrl(data.url), "_blank", "noopener,noreferrer");
      else setErr(data.error || "Download failed.");
    } catch (error) {
      setErr(error instanceof Error ? error.message : "Download failed.");
    }
  }

  async function logout() {
    await fetch("/api/v1/auth/logout", { method: "POST" });
    navigate("/login");
  }

  return (
    <div className="flex min-h-screen flex-col bg-transparent text-[#fcfcfd]">
      <SiteHeader />
      <main className="mx-auto min-h-[calc(100dvh-66px)] w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        {loading ? (
          <ColorFillCard {...CARD_SURFACE_LIGHT} className="p-10 text-center text-sm text-[#8b8d98] cursor-default select-text">Loading portal...</ColorFillCard>
        ) : !user ? (
          <AuthForm
            title="Customer portal"
            description="Sign in to track loan applications, upload KYC documents, and manage consents."
            onAuthSuccess={() => load()}
          />
        ) : (
          <div className="space-y-6">
            <ColorFillCard {...CARD_DARK_GLASS} className="rounded-[22px] p-6 text-white cursor-default select-text">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[#ff6b18]">Customer Portal</span>
                  <h1 className="mt-1 text-xl font-semibold text-[#fcfcfd]">{user.fullName}</h1>
                  <p className="text-xs text-[#8b8d98]">{user.customerCode || user.role} — {user.email}</p>
                </div>
                <div className="flex gap-2">
                  <OriginButton type="button" onClick={() => navigate("/apply")} className={`h-9 rounded-lg px-4 text-xs font-semibold ${ORIGIN_BTN_SIGNAL}`}>New application</OriginButton>
                  <OriginButton type="button" onClick={logout} className={`h-9 rounded-lg px-4 text-xs font-medium ${ORIGIN_BTN_DARK_GHOST}`}>Sign out</OriginButton>
                </div>
              </div>
            </ColorFillCard>

            {msg && <div role="status" className="rounded-xl border border-emerald-500/35 bg-emerald-500/12 px-4 py-2.5 text-sm text-emerald-200">{msg}</div>}
            {err && <div role="alert" className="rounded-xl border border-rose-500/35 bg-rose-500/15 px-4 py-2.5 text-sm text-rose-200">{err}</div>}

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="space-y-3 lg:col-span-5">
                {apps.map((a) => (
                  <OriginButton
                    key={a.id}
                    type="button"
                    onClick={() => setSelectedId(a.id)}
                    className={`rounded-xl p-4 ${ORIGIN_BTN_BLOCK_CARD} ${
                      selectedId === a.id ? ORIGIN_BTN_SELECT_ACTIVE : ORIGIN_BTN_SELECT_IDLE
                    }`}
                  >
                    <div className="w-full text-left">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="font-mono text-xs opacity-70">{a.referenceNumber}</div>
                          <div className="text-sm font-semibold">{a.loanCategory.replaceAll("_", " ")} loan</div>
                        </div>
                        <StatusBadge status={a.status} />
                      </div>
                      <div className="mt-2 font-mono text-xs font-medium tabular-nums">{formatInr(a.requestedAmountInr)}</div>
                    </div>
                  </OriginButton>
                ))}
              </div>

              <div className="lg:col-span-7">
                {detail ? (
                  <ColorFillCard {...CARD_SURFACE_LIGHT} className="p-5 sm:p-6 cursor-default select-text">
                    <div className="space-y-5">
                      <div className="flex items-start justify-between border-b border-white/10 pb-4">
                        <div>
                          <div className="font-mono text-xs text-[#8b8d98]">{detail.application.referenceNumber}</div>
                          <h2 className="text-lg font-semibold text-[#fcfcfd]">{detail.application.loanCategory.replaceAll("_", " ")} loan</h2>
                          <div className="text-xs text-[#8b8d98]">Advisor: {detail.application.assignedEmployeeName || "Pending"}</div>
                        </div>
                        <StatusBadge status={detail.application.status} />
                      </div>

                      <div className="space-y-3 rounded-xl border border-white/10 bg-white/[0.03] p-4">
                        <div className="text-sm font-semibold text-[#fcfcfd]">Document upload</div>
                        <div className="flex flex-col gap-2 sm:flex-row">
                          <select value={docType} onChange={(e) => setDocType(e.target.value)} className="h-9 rounded-lg border border-white/15 bg-white/[0.05] px-2.5 text-xs text-[#fcfcfd] focus:border-[#ff3d00] focus:outline-none">
                            <option value="SALARY_SLIP" className="bg-[#101218] text-[#fcfcfd]">Salary slip</option>
                            <option value="BANK_STATEMENT" className="bg-[#101218] text-[#fcfcfd]">Bank statement</option>
                            <option value="PAN_COPY" className="bg-[#101218] text-[#fcfcfd]">PAN verification copy</option>
                            <option value="PROPERTY_DOC" className="bg-[#101218] text-[#fcfcfd]">Property document</option>
                          </select>
                          <label className="inline-flex h-9 cursor-pointer items-center justify-center rounded-lg bg-[#ff3d00] px-4 text-xs font-medium text-white transition-colors hover:bg-[#ff6b18]">
                            Upload file
                            <input type="file" accept=".pdf,.jpg,.jpeg,.png,.webp" className="hidden" onChange={onUpload} />
                          </label>
                        </div>
                        <div className="space-y-2">
                          {detail.documents.map((d) => (
                            <div key={d.id} className="flex items-center justify-between rounded-lg border border-white/10 bg-white/[0.04] p-2.5 text-xs text-[#d1d5db]">
                              <span>{d.documentType} ({d.verificationStatus})</span>
                              <OriginButton type="button" onClick={() => downloadDoc(d.id)} className={`h-7 rounded-md px-3 text-xs font-medium ${ORIGIN_BTN_DARK_GHOST}`}>Download</OriginButton>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div>
                        <div className="mb-2 text-sm font-semibold text-[#fcfcfd]">Status history</div>
                        <ol className="space-y-2 border-l border-white/15 pl-4 text-xs">
                          {detail.history.map((h) => (
                            <li key={h.id}>
                              <div className="font-semibold text-[#fcfcfd]">{STATUS_LABELS[h.toStatus] || h.toStatus}</div>
                              <div className="text-[#8b8d98]">{h.note}</div>
                            </li>
                          ))}
                        </ol>
                      </div>
                    </div>
                  </ColorFillCard>
                ) : (
                  <ColorFillCard {...CARD_SURFACE_LIGHT} className="p-8 text-center text-sm text-[#8b8d98] cursor-default select-text">Select an application.</ColorFillCard>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}

export function EmployeePortalPage() {
  const navigate = useNavigate();
  const [user, setUser] = useState<PublicUser | null>(null);
  const [apps, setApps] = useState<LoanApplication[]>([]);
  const [detail, setDetail] = useState<Detail | null>(null);
  const [nextStatus, setNextStatus] = useState("");
  const [note, setNote] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  const [assistOpen, setAssistOpen] = useState(false);
  const [aName, setAName] = useState("");
  const [aMobile, setAMobile] = useState("");
  const [aEmail, setAEmail] = useState("");
  const [aCat, setACat] = useState<LoanCategory>("PERSONAL");
  const [aAmt, setAAmt] = useState(500000);
  const [aInc, setAInc] = useState(70000);
  const [challengeId, setChallengeId] = useState("");
  const [otpNotice, setOtpNotice] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [otpVerified, setOtpVerified] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const currentUser = await fetchSessionUser();
      if (!currentUser || ["CUSTOMER", "HR_ADMIN"].includes(currentUser.role)) {
        setUser(null);
        setLoading(false);
        return;
      }
      setUser(currentUser);
      const res = await fetch(`/api/v1/applications?q=${encodeURIComponent(search)}`);
      if (res.ok) setApps((await res.json()).applications || []);
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!assistOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setAssistOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [assistOpen]);

  async function openApp(id: string) {
    setErr("");
    try {
      const res = await fetch(`/api/v1/applications/${id}`);
      const data = await safeReadJson<Detail & { error?: string }>(res);
      if (!res.ok) {
        setErr(data.error || "Access denied.");
        return;
      }
      setDetail(data);
      setNextStatus(data.availableTransitions?.[0] || "");
    } catch (error) {
      setErr(error instanceof Error ? error.message : "Failed to load application.");
    }
  }

  async function updateStatus() {
    if (!detail || !nextStatus) return;
    try {
      const res = await fetch(`/api/v1/applications/${detail.application.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "STATUS", status: nextStatus, note }),
      });
      const data = await safeReadJson<{ error?: string }>(res);
      if (!res.ok) setErr(data.error || "Update failed.");
      else {
        setMsg(`Updated status to ${nextStatus}.`);
        setNote("");
        openApp(detail.application.id);
        load();
      }
    } catch (error) {
      setErr(error instanceof Error ? error.message : "Update failed.");
    }
  }

  async function reviewDoc(docId: string, verificationStatus: "APPROVED" | "REJECTED") {
    if (!detail) return;
    try {
      const res = await fetch(`/api/v1/applications/${detail.application.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "REVIEW_DOC", documentId: docId, verificationStatus }),
      });
      const data = await safeReadJson<{ error?: string }>(res);
      if (!res.ok) setErr(data.error || "Review failed.");
      else {
        setMsg(`Document marked ${verificationStatus}.`);
        openApp(detail.application.id);
      }
    } catch (error) {
      setErr(error instanceof Error ? error.message : "Review failed.");
    }
  }

  async function downloadDoc(docId: string) {
    try {
      const res = await fetch(`/api/v1/documents/${docId}/token`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "download" }),
      });
      const data = await safeReadJson<{ error?: string; url?: string }>(res);
      if (res.ok && data.url) window.open(apiUrl(data.url), "_blank", "noopener,noreferrer");
      else setErr(data.error || "Unauthorized.");
    } catch (error) {
      setErr(error instanceof Error ? error.message : "Download failed.");
    }
  }

  async function sendOtp() {
    try {
      const res = await fetch("/api/v1/auth/otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "SEND", mobileNumber: aMobile, purpose: "ASSISTED_CONSENT" }),
      });
      const data = await safeReadJson<{ error?: string; challengeId?: string; sandboxNotice?: string }>(res);
      if (res.ok && data.challengeId) {
        setChallengeId(data.challengeId);
        setOtpNotice(data.sandboxNotice || "OTP sent to customer mobile.");
        setOtpVerified(false);
      } else setErr(data.error || "Failed to send OTP.");
    } catch (error) {
      setErr(error instanceof Error ? error.message : "Failed to send OTP.");
    }
  }

  async function verifyOtp() {
    try {
      const res = await fetch("/api/v1/auth/otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "VERIFY", mobileNumber: aMobile, purpose: "ASSISTED_CONSENT", challengeId, code: otpCode }),
      });
      if (res.ok) setOtpVerified(true);
      else setErr("Invalid OTP code.");
    } catch (error) {
      setErr(error instanceof Error ? error.message : "OTP verification failed.");
    }
  }

  async function submitAssisted(e: React.FormEvent) {
    e.preventDefault();
    try {
      const res = await fetch("/api/v1/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          loanCategory: aCat,
          requestedAmountInr: aAmt,
          requestedTenureMonths: 60,
          monthlyIncomeInr: aInc,
          existingEmiInr: 0,
          employmentType: "SALARIED",
          consentGranted: true,
          customerName: aName,
          customerMobile: aMobile,
          customerEmail: aEmail,
          assistedOtpChallengeId: challengeId,
        }),
      });
      const data = await safeReadJson<{ error?: string; application?: { referenceNumber: string } }>(res);
      if (!res.ok || !data.application) setErr(data.error || "Failed.");
      else {
        setMsg(`Assisted application ${data.application.referenceNumber} created.`);
        setAssistOpen(false);
        setOtpVerified(false);
        setChallengeId("");
        setOtpCode("");
        load();
      }
    } catch (error) {
      setErr(error instanceof Error ? error.message : "Submission failed.");
    }
  }

  async function logout() {
    await fetch("/api/v1/auth/logout", { method: "POST" });
    navigate("/login");
  }

  return (
    <div className="flex min-h-screen flex-col bg-transparent text-[#fcfcfd]">
      <SiteHeader />
      <main className="mx-auto min-h-[calc(100dvh-66px)] w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        {loading ? (
          <ColorFillCard {...CARD_SURFACE_LIGHT} className="p-10 text-center text-sm text-[#8b8d98] cursor-default select-text">Loading CRM...</ColorFillCard>
        ) : !user ? (
          <AuthForm
            title="Employee CRM"
            description="Sign in with an authorized loan agent, reviewer, or manager account."
            showRegisterLink={false}
            onAuthSuccess={() => load()}
          />
        ) : (
          <div className="space-y-5">
            <ColorFillCard {...CARD_DARK_GLASS} className="rounded-[22px] p-6 text-white cursor-default select-text">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[#ff6b18]">Employee &amp; Agent CRM</span>
                  <h1 className="mt-1 text-xl font-semibold text-[#fcfcfd]">{user.fullName}</h1>
                  <p className="text-xs text-[#8b8d98]">{user.role} ({user.employeeCode})</p>
                </div>
                <div className="flex gap-2">
                  {user.role !== "AUDITOR" && (
                    <OriginButton type="button" onClick={() => setAssistOpen(true)} className={`h-9 rounded-lg px-4 text-xs font-semibold ${ORIGIN_BTN_SIGNAL}`}>
                      New assisted application
                    </OriginButton>
                  )}
                  <OriginButton type="button" onClick={logout} className={`h-9 rounded-lg px-4 text-xs font-medium ${ORIGIN_BTN_DARK_GHOST}`}>Sign out</OriginButton>
                </div>
              </div>
            </ColorFillCard>

            {msg && <div role="status" className="rounded-xl border border-emerald-500/35 bg-emerald-500/12 px-4 py-2.5 text-sm text-emerald-200">{msg}</div>}
            {err && <div role="alert" className="rounded-xl border border-rose-500/35 bg-rose-500/15 px-4 py-2.5 text-sm text-rose-200">{err}</div>}

            <input placeholder="Search by name, reference, or mobile..." value={search} onChange={(e) => setSearch(e.target.value)} className="h-10 w-full rounded-xl border border-white/15 bg-white/[0.04] px-3.5 text-sm text-[#fcfcfd] placeholder:text-[#6d7480] focus:border-[#ff3d00] focus:bg-white/[0.07] focus:outline-none focus:ring-1 focus:ring-[#ff3d00] sm:max-w-sm" />

            <ColorFillCard {...CARD_SURFACE_LIGHT} className="overflow-hidden p-0 cursor-default select-text">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[700px] text-left text-xs">
                  <thead className="border-b border-white/10 bg-white/[0.04] text-[#8b8d98]">
                    <tr>
                      <th className="px-4 py-3 font-medium">Reference</th>
                      <th className="px-4 py-3 font-medium">Customer</th>
                      <th className="px-4 py-3 font-medium">Mobile</th>
                      <th className="px-4 py-3 font-medium">Product</th>
                      <th className="px-4 py-3 font-medium">Amount</th>
                      <th className="px-4 py-3 font-medium">Status</th>
                      <th className="px-4 py-3 text-right font-medium">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/10 text-[#d1d5db] tabular-nums">
                    {apps.map((a) => (
                      <tr key={a.id} className="hover:bg-white/[0.04]">
                        <td className="px-4 py-3 font-mono text-[#c7cad4]">{a.referenceNumber}</td>
                        <td className="px-4 py-3 font-semibold text-[#fcfcfd]">{a.customerName}</td>
                        <td className="px-4 py-3 text-[#8b8d98]">{maskMobileNumber(a.customerMobile)}</td>
                        <td className="px-4 py-3">{a.loanCategory}</td>
                        <td className="px-4 py-3 font-medium text-[#fcfcfd]">{formatInr(a.requestedAmountInr)}</td>
                        <td className="px-4 py-3"><StatusBadge status={a.status} /></td>
                        <td className="px-4 py-3 text-right">
                          <OriginButton type="button" onClick={() => openApp(a.id)} className={`h-7 rounded-md px-3 text-xs font-medium ${ORIGIN_BTN_DARK_GHOST}`}>View</OriginButton>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </ColorFillCard>

            {detail && (
              <ColorFillCard {...CARD_SURFACE_LIGHT} className="p-5 sm:p-6 cursor-default select-text">
                <div className="space-y-4">
                  <div className="flex items-start justify-between border-b border-white/10 pb-3">
                    <div>
                      <div className="font-mono text-xs text-[#8b8d98]">{detail.application.referenceNumber}</div>
                      <h2 className="text-lg font-semibold text-[#fcfcfd]">{detail.application.customerName}</h2>
                    </div>
                    <OriginButton type="button" onClick={() => setDetail(null)} className={`h-7 rounded-md px-3 text-xs font-medium ${ORIGIN_BTN_DARK_GHOST}`}>Close</OriginButton>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <select value={nextStatus} onChange={(e) => setNextStatus(e.target.value)} className="h-9 rounded-lg border border-white/15 bg-white/[0.05] px-2.5 text-xs text-[#fcfcfd] focus:border-[#ff3d00] focus:outline-none">
                      {detail.availableTransitions.map((s) => <option key={s} value={s} className="bg-[#101218] text-[#fcfcfd]">{STATUS_LABELS[s] || s}</option>)}
                    </select>
                    <input placeholder="Note..." value={note} onChange={(e) => setNote(e.target.value)} className="h-9 rounded-lg border border-white/15 bg-white/[0.04] px-3 text-xs text-[#fcfcfd] placeholder:text-[#6d7480] focus:border-[#ff3d00] focus:outline-none" />
                    <OriginButton type="button" onClick={updateStatus} className={`h-9 rounded-lg px-4 text-xs font-semibold ${ORIGIN_BTN_SIGNAL}`}>Update status</OriginButton>
                  </div>
                  <div className="space-y-2">
                    {detail.documents.map((d) => (
                      <div key={d.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-white/10 bg-white/[0.04] p-3 text-xs text-[#d1d5db]">
                        <span>{d.documentType} ({d.verificationStatus})</span>
                        <div className="flex gap-2">
                          <OriginButton type="button" onClick={() => downloadDoc(d.id)} className={`h-7 rounded-md px-2.5 text-xs font-medium ${ORIGIN_BTN_DARK_GHOST}`}>Download</OriginButton>
                          <OriginButton type="button" onClick={() => reviewDoc(d.id, "APPROVED")} className={`h-7 rounded-md px-2.5 text-xs font-medium ${ORIGIN_BTN_EMERALD}`}>Approve</OriginButton>
                          <OriginButton type="button" onClick={() => reviewDoc(d.id, "REJECTED")} className={`h-7 rounded-md px-2.5 text-xs font-medium ${ORIGIN_BTN_DANGER}`}>Reject</OriginButton>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </ColorFillCard>
            )}

            {assistOpen && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
                <ColorFillCard {...CARD_SURFACE_LIGHT} className="w-full max-w-lg p-6 cursor-default select-text">
                  <div className="mb-3 flex items-center justify-between">
                    <h2 className="text-base font-semibold text-[#fcfcfd]">Assisted customer application</h2>
                    <OriginButton type="button" onClick={() => setAssistOpen(false)} className={`h-7 rounded-md px-2.5 text-xs font-medium ${ORIGIN_BTN_DARK_GHOST}`}>Close</OriginButton>
                  </div>
                  <form onSubmit={submitAssisted} className="space-y-3 text-sm">
                    <input required placeholder="Customer full name" value={aName} onChange={(e) => setAName(e.target.value)} className="h-10 w-full rounded-xl border border-white/15 bg-white/[0.04] px-3 text-[#fcfcfd] placeholder:text-[#6d7480] focus:border-[#ff3d00] focus:outline-none" />
                    <div className="grid grid-cols-2 gap-3">
                      <input required placeholder="10-digit mobile" value={aMobile} onChange={(e) => setAMobile(e.target.value)} className="h-10 rounded-xl border border-white/15 bg-white/[0.04] px-3 text-[#fcfcfd] placeholder:text-[#6d7480] focus:border-[#ff3d00] focus:outline-none" />
                      <input required type="email" placeholder="Email" value={aEmail} onChange={(e) => setAEmail(e.target.value)} className="h-10 rounded-xl border border-white/15 bg-white/[0.04] px-3 text-[#fcfcfd] placeholder:text-[#6d7480] focus:border-[#ff3d00] focus:outline-none" />
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <select value={aCat} onChange={(e) => setACat(e.target.value as LoanCategory)} className="h-10 rounded-xl border border-white/15 bg-white/[0.05] px-2 text-[#fcfcfd]">
                        {LOAN_PRODUCTS.map((p) => <option key={p.id} value={p.category} className="bg-[#101218] text-[#fcfcfd]">{p.shortTitle}</option>)}
                      </select>
                      <input type="number" placeholder="Amount" value={aAmt} onChange={(e) => setAAmt(Number(e.target.value))} className="h-10 rounded-xl border border-white/15 bg-white/[0.04] px-2 text-[#fcfcfd] tabular-nums" />
                      <input type="number" placeholder="Income" value={aInc} onChange={(e) => setAInc(Number(e.target.value))} className="h-10 rounded-xl border border-white/15 bg-white/[0.04] px-2 text-[#fcfcfd] tabular-nums" />
                    </div>
                    <div className="space-y-2 rounded-xl border border-white/10 bg-white/[0.04] p-3 text-xs text-[#d1d5db]">
                      <div className="flex items-center justify-between">
                        <span>Customer OTP consent</span>
                        <OriginButton type="button" onClick={sendOtp} className={`h-7 rounded px-3 text-xs font-semibold ${ORIGIN_BTN_SIGNAL}`}>Send OTP</OriginButton>
                      </div>
                      {otpNotice && <div className="font-mono text-[#ff8b66]">{otpNotice}</div>}
                      {challengeId && !otpVerified && (
                        <div className="flex gap-2">
                          <input placeholder="6-digit OTP" value={otpCode} onChange={(e) => setOtpCode(e.target.value)} className="h-8 flex-1 rounded-lg border border-white/15 bg-white/[0.05] px-2 text-[#fcfcfd] placeholder:text-[#6d7480]" />
                          <OriginButton type="button" onClick={verifyOtp} className={`h-8 rounded px-3 text-xs font-semibold ${ORIGIN_BTN_EMERALD}`}>Verify</OriginButton>
                        </div>
                      )}
                      {otpVerified && <div className="font-medium text-emerald-400">Customer consent verified.</div>}
                    </div>
                    <OriginButton disabled={!otpVerified} type="submit" className={`h-10 w-full rounded-xl px-5 text-sm font-medium ${ORIGIN_BTN_EMERALD}`}>
                      Submit assisted application
                    </OriginButton>
                  </form>
                </ColorFillCard>
              </div>
            )}
          </div>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}

export function AdminPortalPage() {
  const navigate = useNavigate();
  const [user, setUser] = useState<PublicUser | null>(null);
  const [data, setData] = useState<{
    metrics: Record<string, number>;
    employees: PublicUser[];
    applications: LoanApplication[];
    auditLogs: AuditLogEntry[];
  } | null>(null);
  const [tab, setTab] = useState<"OVERVIEW" | "EMPLOYEES" | "AUDIT">("OVERVIEW");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const currentUser = await fetchSessionUser();
      if (!currentUser || !["SUPER_ADMIN", "AUDITOR", "COMPLIANCE_OFFICER"].includes(currentUser.role)) {
        setUser(null);
        setLoading(false);
        return;
      }
      setUser(currentUser);
      const res = await fetch("/api/v1/admin/overview");
      if (res.ok) setData(await res.json());
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function logout() {
    await fetch("/api/v1/auth/logout", { method: "POST" });
    navigate("/login");
  }

  return (
    <div className="flex min-h-screen flex-col bg-transparent text-[#fcfcfd]">
      <SiteHeader />
      <main className="mx-auto min-h-[calc(100dvh-66px)] w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        {loading ? (
          <ColorFillCard {...CARD_SURFACE_LIGHT} className="p-10 text-center text-sm text-[#8b8d98] cursor-default select-text">Loading admin centre...</ColorFillCard>
        ) : !user || !data ? (
          <AuthForm
            title="Administrator centre"
            description={
              user
                ? `Signed in as ${user.email} (${user.role}). Authenticate with a Super Admin or Auditor account.`
                : "Sign in with a Super Admin or Auditor account to access organization controls."
            }
            showRegisterLink={false}
            onAuthSuccess={() => load()}
          />
        ) : (
          <div className="space-y-6">
            <ColorFillCard {...CARD_DARK_GLASS} className="rounded-[22px] p-6 text-white cursor-default select-text">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[#ff6b18]">Administration</span>
                  <h1 className="mt-1 text-xl font-semibold text-[#fcfcfd]">Organization control centre</h1>
                  <p className="text-xs text-[#8b8d98]">{user.fullName} ({user.role})</p>
                </div>
                <OriginButton type="button" onClick={logout} className={`h-9 rounded-lg px-4 text-xs font-medium ${ORIGIN_BTN_DARK_GHOST}`}>Sign out</OriginButton>
              </div>
            </ColorFillCard>

            <BrexUnderlineTabs
              dark
              active={tab}
              onChange={setTab}
              items={[
                { id: "OVERVIEW", label: "Overview" },
                { id: "EMPLOYEES", label: "Employees" },
                { id: "AUDIT", label: "Audit logs" },
              ]}
            />

            {tab === "OVERVIEW" && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-3 lg:grid-cols-6">
                  {Object.entries(data.metrics).map(([k, v]) => (
                    <ColorFillCard key={k} {...CARD_DARK_TO_LIGHT} origin="bottom-left" className="rounded-[22px] p-4">
                      <div className="text-xs capitalize opacity-75">{k.replace(/([A-Z])/g, " $1")}</div>
                      <div className="mt-1 text-2xl font-semibold text-[#ff3d00] tabular-nums">{v}</div>
                    </ColorFillCard>
                  ))}
                </div>
                <ColorFillCard {...CARD_SURFACE_LIGHT} className="overflow-hidden p-0 cursor-default select-text">
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[640px] text-left text-xs tabular-nums">
                      <thead className="border-b border-white/10 bg-white/[0.04] text-[#8b8d98]">
                        <tr>
                          <th className="px-4 py-3 font-medium">Reference</th>
                          <th className="px-4 py-3 font-medium">Customer</th>
                          <th className="px-4 py-3 font-medium">Category</th>
                          <th className="px-4 py-3 font-medium">Amount</th>
                          <th className="px-4 py-3 font-medium">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/10 text-[#d1d5db]">
                        {data.applications.map((a) => (
                          <tr key={a.id} className="hover:bg-white/[0.04]">
                            <td className="px-4 py-3 font-mono text-[#c7cad4]">{a.referenceNumber}</td>
                            <td className="px-4 py-3 font-medium text-[#fcfcfd]">{a.customerName}</td>
                            <td className="px-4 py-3">{a.loanCategory}</td>
                            <td className="px-4 py-3">{formatInr(a.requestedAmountInr)}</td>
                            <td className="px-4 py-3"><StatusBadge status={a.status} /></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </ColorFillCard>
              </div>
            )}

            {tab === "EMPLOYEES" && (
              <ColorFillCard {...CARD_SURFACE_LIGHT} className="overflow-hidden p-0 cursor-default select-text">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[540px] text-left text-xs">
                    <thead className="border-b border-white/10 bg-white/[0.04] text-[#8b8d98]">
                      <tr>
                        <th className="px-4 py-3 font-medium">Name</th>
                        <th className="px-4 py-3 font-medium">Email</th>
                        <th className="px-4 py-3 font-medium">Role</th>
                        <th className="px-4 py-3 font-medium">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/10 text-[#d1d5db]">
                      {data.employees.map((e) => (
                        <tr key={e.id} className="hover:bg-white/[0.04]">
                          <td className="px-4 py-3 font-medium text-[#fcfcfd]">{e.fullName}</td>
                          <td className="px-4 py-3 text-[#8b8d98]">{e.email}</td>
                          <td className="px-4 py-3 font-mono text-[#c7cad4]">{e.role}</td>
                          <td className="px-4 py-3">{e.isActive ? "Active" : "Disabled"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </ColorFillCard>
            )}

            {tab === "AUDIT" && (
              <ColorFillCard {...CARD_SURFACE_LIGHT} className="overflow-hidden p-0 cursor-default select-text">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[680px] text-left text-xs">
                    <thead className="border-b border-white/10 bg-white/[0.04] text-[#8b8d98]">
                      <tr>
                        <th className="px-4 py-3 font-medium">Timestamp</th>
                        <th className="px-4 py-3 font-medium">Actor</th>
                        <th className="px-4 py-3 font-medium">Action</th>
                        <th className="px-4 py-3 font-medium">Outcome</th>
                        <th className="px-4 py-3 font-medium">Summary</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/10 text-[#d1d5db]">
                      {data.auditLogs.map((l) => (
                        <tr key={l.id} className="hover:bg-white/[0.04]">
                          <td className="whitespace-nowrap px-4 py-3 text-[#8b8d98]">{new Date(l.createdAt).toLocaleString("en-IN")}</td>
                          <td className="px-4 py-3 text-[#fcfcfd]">{l.actorName || "System"}</td>
                          <td className="px-4 py-3 font-mono text-[#c7cad4]">{l.action}</td>
                          <td className="px-4 py-3">{l.outcome}</td>
                          <td className="px-4 py-3 text-[#8b8d98]">{l.summary}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </ColorFillCard>
            )}
          </div>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}

const HR_STATUSES: RecruitmentStatus[] = [
  "NEW",
  "UNDER_REVIEW",
  "SHORTLISTED",
  "INTERVIEW_SCHEDULED",
  "SELECTED",
  "REJECTED",
  "ONBOARDING_PENDING",
];

export function HrDashboardPage() {
  const navigate = useNavigate();
  const [user, setUser] = useState<PublicUser | null>(null);
  const [apps, setApps] = useState<RecruitmentApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const currentUser = await fetchSessionUser();
      if (!currentUser || !["HR_ADMIN", "SUPER_ADMIN"].includes(currentUser.role)) {
        setUser(null);
        setLoading(false);
        return;
      }
      setUser(currentUser);
      const res = await fetch("/api/v1/hr/applications");
      if (res.ok) setApps((await res.json()).applications || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function updateStatus(id: string, status: RecruitmentStatus) {
    const res = await fetch(`/api/v1/hr/applications/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      setMsg(`Candidate status updated to ${status}.`);
      load();
    }
  }

  async function logout() {
    await fetch("/api/v1/auth/logout", { method: "POST" });
    navigate("/login");
  }

  return (
    <div className="flex min-h-screen flex-col bg-transparent text-[#fcfcfd]">
      <SiteHeader />
      <main className="mx-auto min-h-[calc(100dvh-66px)] w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        {loading ? (
          <ColorFillCard {...CARD_SURFACE_LIGHT} className="p-10 text-center text-sm text-[#8b8d98] cursor-default select-text">Loading HR recruitment portal...</ColorFillCard>
        ) : !user ? (
          <AuthForm
            title="HR recruitment portal"
            description="Sign in with an HR Administrator or Super Admin account."
            showRegisterLink={false}
            onAuthSuccess={() => load()}
          />
        ) : (
          <div className="space-y-6">
            <ColorFillCard {...CARD_DARK_GLASS} className="rounded-[22px] p-6 text-white cursor-default select-text">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[#ff6b18]">Isolated HR Vault</span>
                  <h1 className="mt-1 text-xl font-semibold text-[#fcfcfd]">HR and recruitment dashboard</h1>
                  <p className="text-xs text-[#8b8d98]">{user.fullName} ({user.role})</p>
                </div>
                <OriginButton type="button" onClick={logout} className={`h-9 rounded-lg px-4 text-xs font-medium ${ORIGIN_BTN_DARK_GHOST}`}>Sign out</OriginButton>
              </div>
            </ColorFillCard>

            {msg && <div role="status" className="rounded-xl border border-emerald-500/35 bg-emerald-500/12 px-4 py-2.5 text-sm text-emerald-200">{msg}</div>}

            {apps.length === 0 ? (
              <ColorFillCard {...CARD_SURFACE_LIGHT} className="p-8 text-center text-sm text-[#8b8d98] cursor-default select-text">
                No candidate applications yet. Submit one on <Link to="/join-us" className="text-[#ff6b18] underline">Join us</Link>.
              </ColorFillCard>
            ) : (
              <ColorFillCard {...CARD_SURFACE_LIGHT} className="overflow-hidden p-0 cursor-default select-text">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[720px] text-left text-xs">
                    <thead className="border-b border-white/10 bg-white/[0.04] text-[#8b8d98]">
                      <tr>
                        <th className="px-4 py-3 font-medium">Code</th>
                        <th className="px-4 py-3 font-medium">Candidate</th>
                        <th className="px-4 py-3 font-medium">Position</th>
                        <th className="px-4 py-3 font-medium">Experience</th>
                        <th className="px-4 py-3 font-medium">Resume</th>
                        <th className="px-4 py-3 font-medium">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/10 text-[#d1d5db]">
                      {apps.map((a) => (
                        <tr key={a.id} className="hover:bg-white/[0.04]">
                          <td className="px-4 py-3 font-mono text-[#c7cad4]">{a.applicationCode}</td>
                          <td className="px-4 py-3">
                            <div className="font-semibold text-[#fcfcfd]">{a.fullName}</div>
                            <div className="text-[#8b8d98]">{a.personalEmail}</div>
                          </td>
                          <td className="px-4 py-3">{a.positionTitle}</td>
                          <td className="px-4 py-3">{a.workExperienceYears}</td>
                          <td className="px-4 py-3">
                            {a.resumeStoredKey ? (
                              <a href={apiUrl(`/api/v1/hr/resume?id=${encodeURIComponent(a.id)}`)} className="font-medium text-[#ff6b18] underline">Download</a>
                            ) : (
                              <span className="text-[#8b8d98]">None</span>
                            )}
                          </td>
                          <td className="px-4 py-3">
                            <select
                              value={a.status}
                              onChange={(e) => updateStatus(a.id, e.target.value as RecruitmentStatus)}
                              className="h-8 rounded-lg border border-white/15 bg-white/[0.05] px-2 text-xs text-[#fcfcfd]"
                            >
                              {HR_STATUSES.map((s) => (
                                <option key={s} value={s} className="bg-[#101218] text-[#fcfcfd]">{s}</option>
                              ))}
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </ColorFillCard>
            )}
          </div>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
