import React, { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { StatusBadge } from "@/components/StatusBadge";
import { OriginButton } from "@/components/ui/origin-button";
import { ColorFillCard } from "@/components/ui/color-fill-card";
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
      const me = await (await fetch("/api/v1/auth/me")).json();
      if (!me.user) {
        setUser(null);
        setLoading(false);
        return;
      }
      setUser(me.user);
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
    const fd = new FormData();
    fd.append("applicationId", selectedId);
    fd.append("documentType", docType);
    fd.append("file", file);
    const res = await fetch("/api/v1/documents", { method: "POST", body: fd });
    const data = await res.json();
    if (!res.ok) setErr(data.error || "Upload failed.");
    else {
      setMsg(`Uploaded ${data.document.originalFilename}.`);
      loadDetail(selectedId);
    }
    e.target.value = "";
  }

  async function downloadDoc(id: string) {
    const res = await fetch(`/api/v1/documents/${id}/token`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "download" }),
    });
    const data = await res.json();
    if (res.ok && data.url) window.open(data.url, "_blank", "noopener,noreferrer");
    else setErr(data.error || "Download failed.");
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
          <ColorFillCard {...CARD_SURFACE_LIGHT} className="rounded-xl p-10 text-center text-sm text-[#60646c] cursor-default select-text">Loading portal...</ColorFillCard>
        ) : !user ? (
          <ColorFillCard {...CARD_SURFACE_LIGHT} className="mx-auto max-w-md rounded-xl p-8 text-center cursor-default select-text">
            <h1 className="text-xl font-semibold text-[#15191e]">Customer portal</h1>
            <p className="mt-2 text-sm text-[#60646c]">Sign in to track loan applications and manage documents.</p>
            <OriginButton type="button" onClick={() => navigate("/login")} className={`mt-5 h-10 rounded-lg px-6 text-sm font-semibold ${ORIGIN_BTN_SIGNAL}`}>Sign in</OriginButton>
          </ColorFillCard>
        ) : (
          <div className="space-y-6">
            <ColorFillCard {...CARD_DARK_GLASS} className="rounded-xl p-6 text-white shadow-sm cursor-default select-text">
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

            {msg && <div className="rounded-lg border border-emerald-200 bg-trust-50 px-4 py-2 text-sm text-trust-800">{msg}</div>}
            {err && <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-2 text-sm text-rose-800">{err}</div>}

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
                  <ColorFillCard {...CARD_SURFACE_LIGHT} className="rounded-xl p-5 cursor-default select-text">
                    <div className="space-y-5">
                      <div className="flex items-start justify-between border-b border-[rgba(66,87,138,0.12)] pb-4">
                        <div>
                          <div className="font-mono text-xs text-[#60646c]">{detail.application.referenceNumber}</div>
                          <h2 className="text-lg font-semibold text-[#15191e]">{detail.application.loanCategory.replaceAll("_", " ")} loan</h2>
                          <div className="text-xs text-[#60646c]">Advisor: {detail.application.assignedEmployeeName || "Pending"}</div>
                        </div>
                        <StatusBadge status={detail.application.status} />
                      </div>

                      <div className="space-y-3 rounded-lg bg-[#f3f3f7] p-4">
                        <div className="text-sm font-semibold text-[#15191e]">Document upload</div>
                        <div className="flex flex-col gap-2 sm:flex-row">
                          <select value={docType} onChange={(e) => setDocType(e.target.value)} className="h-9 rounded-lg border border-[rgba(66,87,138,0.18)] bg-white px-2.5 text-xs focus:border-[#006ef5] focus:outline-none">
                            <option value="SALARY_SLIP">Salary slip</option>
                            <option value="BANK_STATEMENT">Bank statement</option>
                            <option value="PAN_COPY">PAN verification copy</option>
                            <option value="PROPERTY_DOC">Property document</option>
                          </select>
                          <label className="inline-flex h-9 cursor-pointer items-center justify-center rounded-lg bg-[#000710] px-4 text-xs font-medium text-white transition-colors hover:bg-[#101317]">
                            Upload file
                            <input type="file" accept=".pdf,.jpg,.jpeg,.png,.webp" className="hidden" onChange={onUpload} />
                          </label>
                        </div>
                        <div className="space-y-2">
                          {detail.documents.map((d) => (
                            <div key={d.id} className="flex items-center justify-between rounded-lg border border-[rgba(66,87,138,0.14)] bg-white p-2.5 text-xs">
                              <span>{d.documentType} ({d.verificationStatus})</span>
                              <OriginButton type="button" onClick={() => downloadDoc(d.id)} className="h-7 rounded-md px-3 text-xs font-medium">Download</OriginButton>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div>
                        <div className="mb-2 text-sm font-semibold text-[#15191e]">Status history</div>
                        <ol className="space-y-2 border-l border-[rgba(66,87,138,0.2)] pl-4 text-xs">
                          {detail.history.map((h) => (
                            <li key={h.id}>
                              <div className="font-semibold text-[#15191e]">{STATUS_LABELS[h.toStatus] || h.toStatus}</div>
                              <div className="text-[#60646c]">{h.note}</div>
                            </li>
                          ))}
                        </ol>
                      </div>
                    </div>
                  </ColorFillCard>
                ) : (
                  <ColorFillCard {...CARD_SURFACE_LIGHT} className="rounded-xl p-8 text-center text-sm text-[#60646c] cursor-default select-text">Select an application.</ColorFillCard>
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
      const me = await (await fetch("/api/v1/auth/me")).json();
      if (!me.user || ["CUSTOMER", "HR_ADMIN"].includes(me.user.role)) {
        setUser(null);
        setLoading(false);
        return;
      }
      setUser(me.user);
      const res = await fetch(`/api/v1/applications?q=${encodeURIComponent(search)}`);
      if (res.ok) setApps((await res.json()).applications || []);
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    load();
  }, [load]);

  async function openApp(id: string) {
    setErr("");
    const res = await fetch(`/api/v1/applications/${id}`);
    const data = await res.json();
    if (!res.ok) {
      setErr(data.error || "Access denied.");
      return;
    }
    setDetail(data);
    setNextStatus(data.availableTransitions?.[0] || "");
  }

  async function updateStatus() {
    if (!detail || !nextStatus) return;
    const res = await fetch(`/api/v1/applications/${detail.application.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "STATUS", status: nextStatus, note }),
    });
    const data = await res.json();
    if (!res.ok) setErr(data.error || "Update failed.");
    else {
      setMsg(`Updated status to ${nextStatus}.`);
      setNote("");
      openApp(detail.application.id);
      load();
    }
  }

  async function reviewDoc(docId: string, verificationStatus: "APPROVED" | "REJECTED") {
    if (!detail) return;
    const res = await fetch(`/api/v1/applications/${detail.application.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "REVIEW_DOC", documentId: docId, verificationStatus }),
    });
    const data = await res.json();
    if (!res.ok) setErr(data.error || "Review failed.");
    else {
      setMsg(`Document marked ${verificationStatus}.`);
      openApp(detail.application.id);
    }
  }

  async function downloadDoc(docId: string) {
    const res = await fetch(`/api/v1/documents/${docId}/token`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "download" }),
    });
    const data = await res.json();
    if (res.ok && data.url) window.open(data.url, "_blank", "noopener,noreferrer");
    else setErr(data.error || "Unauthorized.");
  }

  async function sendOtp() {
    const res = await fetch("/api/v1/auth/otp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "SEND", mobileNumber: aMobile, purpose: "ASSISTED_CONSENT" }),
    });
    const data = await res.json();
    if (res.ok) {
      setChallengeId(data.challengeId);
      setOtpNotice(data.sandboxNotice);
      setOtpVerified(false);
    } else setErr(data.error || "Failed to send OTP.");
  }

  async function verifyOtp() {
    const res = await fetch("/api/v1/auth/otp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "VERIFY", mobileNumber: aMobile, purpose: "ASSISTED_CONSENT", challengeId, code: otpCode }),
    });
    if (res.ok) setOtpVerified(true);
    else setErr("Invalid OTP code.");
  }

  async function submitAssisted(e: React.FormEvent) {
    e.preventDefault();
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
    const data = await res.json();
    if (!res.ok) setErr(data.error || "Failed.");
    else {
      setMsg(`Assisted application ${data.application.referenceNumber} created.`);
      setAssistOpen(false);
      setOtpVerified(false);
      setChallengeId("");
      setOtpCode("");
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
          <ColorFillCard {...CARD_SURFACE_LIGHT} className="rounded-xl p-10 text-center text-sm text-[#60646c] cursor-default select-text">Loading CRM...</ColorFillCard>
        ) : !user ? (
          <ColorFillCard {...CARD_SURFACE_LIGHT} className="mx-auto max-w-md rounded-xl p-8 text-center cursor-default select-text">
            <h1 className="text-xl font-semibold text-[#15191e]">Employee CRM</h1>
            <p className="mt-2 text-sm text-[#60646c]">Sign in with an authorized employee role.</p>
            <OriginButton type="button" onClick={() => navigate("/login")} className={`mt-5 h-10 rounded-lg px-6 text-sm font-semibold ${ORIGIN_BTN_SIGNAL}`}>Sign in</OriginButton>
          </ColorFillCard>
        ) : (
          <div className="space-y-5">
            <ColorFillCard {...CARD_DARK_GLASS} className="rounded-xl p-6 text-white shadow-sm cursor-default select-text">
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

            {msg && <div className="rounded-lg border border-emerald-200 bg-trust-50 px-4 py-2 text-sm text-trust-800">{msg}</div>}
            {err && <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-2 text-sm text-rose-800">{err}</div>}

            <input placeholder="Search by name, reference, or mobile..." value={search} onChange={(e) => setSearch(e.target.value)} className="h-10 w-full rounded-lg border border-[rgba(66,87,138,0.18)] bg-white px-3 text-sm text-[#15191e] focus:border-[#006ef5] focus:outline-none focus:ring-1 focus:ring-[#006ef5] sm:max-w-sm" />

            <ColorFillCard {...CARD_SURFACE_LIGHT} className="overflow-hidden rounded-xl p-0 cursor-default select-text">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[700px] text-left text-xs">
                  <thead className="border-b border-[rgba(66,87,138,0.12)] bg-[#f9f9fb] text-[#60646c]">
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
                  <tbody className="divide-y divide-[rgba(66,87,138,0.1)] tabular-nums">
                    {apps.map((a) => (
                      <tr key={a.id} className="hover:bg-[#f9f9fb]">
                        <td className="px-4 py-3 font-mono">{a.referenceNumber}</td>
                        <td className="px-4 py-3 font-semibold text-[#15191e]">{a.customerName}</td>
                        <td className="px-4 py-3 text-[#60646c]">{maskMobileNumber(a.customerMobile)}</td>
                        <td className="px-4 py-3">{a.loanCategory}</td>
                        <td className="px-4 py-3 font-medium">{formatInr(a.requestedAmountInr)}</td>
                        <td className="px-4 py-3"><StatusBadge status={a.status} /></td>
                        <td className="px-4 py-3 text-right">
                          <OriginButton type="button" onClick={() => openApp(a.id)} className="h-7 rounded-md px-3 text-xs font-medium">View</OriginButton>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </ColorFillCard>

            {detail && (
              <ColorFillCard {...CARD_SURFACE_LIGHT} className="rounded-xl p-5 cursor-default select-text">
                <div className="space-y-4">
                  <div className="flex items-start justify-between border-b border-[rgba(66,87,138,0.12)] pb-3">
                    <div>
                      <div className="font-mono text-xs text-[#60646c]">{detail.application.referenceNumber}</div>
                      <h2 className="text-lg font-semibold text-[#15191e]">{detail.application.customerName}</h2>
                    </div>
                    <OriginButton type="button" onClick={() => setDetail(null)} className="h-7 rounded-md px-3 text-xs font-medium">Close</OriginButton>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <select value={nextStatus} onChange={(e) => setNextStatus(e.target.value)} className="h-9 rounded-lg border border-[rgba(66,87,138,0.18)] bg-white px-2.5 text-xs focus:border-[#006ef5] focus:outline-none">
                      {detail.availableTransitions.map((s) => <option key={s} value={s}>{STATUS_LABELS[s] || s}</option>)}
                    </select>
                    <input placeholder="Note..." value={note} onChange={(e) => setNote(e.target.value)} className="h-9 rounded-lg border border-[rgba(66,87,138,0.18)] px-3 text-xs focus:border-[#006ef5] focus:outline-none" />
                    <OriginButton type="button" onClick={updateStatus} className={`h-9 rounded-lg px-4 text-xs font-semibold ${ORIGIN_BTN_OBSIDIAN}`}>Update status</OriginButton>
                  </div>
                  <div className="space-y-2">
                    {detail.documents.map((d) => (
                      <div key={d.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[rgba(66,87,138,0.14)] p-3 text-xs">
                        <span>{d.documentType} ({d.verificationStatus})</span>
                        <div className="flex gap-2">
                          <OriginButton type="button" onClick={() => downloadDoc(d.id)} className="h-7 rounded-md px-2.5 text-xs font-medium">Download</OriginButton>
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
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
                <ColorFillCard {...CARD_SURFACE_LIGHT} className="w-full max-w-lg rounded-2xl p-6 shadow-2xl cursor-default select-text">
                  <div className="mb-3 flex items-center justify-between">
                    <h2 className="text-base font-semibold text-[#15191e]">Assisted customer application</h2>
                    <OriginButton type="button" onClick={() => setAssistOpen(false)} className="h-7 rounded-md px-2.5 text-xs font-medium">Close</OriginButton>
                  </div>
                  <form onSubmit={submitAssisted} className="space-y-3 text-sm">
                    <input required placeholder="Customer full name" value={aName} onChange={(e) => setAName(e.target.value)} className="h-10 w-full rounded-lg border border-[rgba(66,87,138,0.18)] px-3 focus:border-[#006ef5] focus:outline-none" />
                    <div className="grid grid-cols-2 gap-3">
                      <input required placeholder="10-digit mobile" value={aMobile} onChange={(e) => setAMobile(e.target.value)} className="h-10 rounded-lg border border-[rgba(66,87,138,0.18)] px-3 focus:border-[#006ef5] focus:outline-none" />
                      <input required type="email" placeholder="Email" value={aEmail} onChange={(e) => setAEmail(e.target.value)} className="h-10 rounded-lg border border-[rgba(66,87,138,0.18)] px-3 focus:border-[#006ef5] focus:outline-none" />
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <select value={aCat} onChange={(e) => setACat(e.target.value as LoanCategory)} className="h-10 rounded-lg border border-[rgba(66,87,138,0.18)] bg-white px-2">
                        {LOAN_PRODUCTS.map((p) => <option key={p.id} value={p.category}>{p.shortTitle}</option>)}
                      </select>
                      <input type="number" placeholder="Amount" value={aAmt} onChange={(e) => setAAmt(Number(e.target.value))} className="h-10 rounded-lg border border-[rgba(66,87,138,0.18)] px-2 tabular-nums" />
                      <input type="number" placeholder="Income" value={aInc} onChange={(e) => setAInc(Number(e.target.value))} className="h-10 rounded-lg border border-[rgba(66,87,138,0.18)] px-2 tabular-nums" />
                    </div>
                    <div className="space-y-2 rounded-lg bg-[#f3f3f7] p-3 text-xs">
                      <div className="flex items-center justify-between">
                        <span>Customer OTP consent</span>
                        <OriginButton type="button" onClick={sendOtp} className={`h-7 rounded px-3 text-xs font-semibold ${ORIGIN_BTN_OBSIDIAN}`}>Send OTP</OriginButton>
                      </div>
                      {otpNotice && <div className="font-mono text-[#ff3d00]">{otpNotice}</div>}
                      {challengeId && !otpVerified && (
                        <div className="flex gap-2">
                          <input placeholder="6-digit OTP" value={otpCode} onChange={(e) => setOtpCode(e.target.value)} className="h-8 flex-1 rounded border border-[rgba(66,87,138,0.18)] bg-white px-2" />
                          <OriginButton type="button" onClick={verifyOtp} className={`h-8 rounded px-3 text-xs font-semibold ${ORIGIN_BTN_EMERALD}`}>Verify</OriginButton>
                        </div>
                      )}
                      {otpVerified && <div className="font-medium text-trust-700">Customer consent verified.</div>}
                    </div>
                    <OriginButton disabled={!otpVerified} type="submit" className={`h-10 w-full rounded-lg px-5 text-sm font-medium ${ORIGIN_BTN_EMERALD}`}>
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
      const me = await (await fetch("/api/v1/auth/me")).json();
      if (!me.user || !["SUPER_ADMIN", "AUDITOR", "COMPLIANCE_OFFICER"].includes(me.user.role)) {
        setUser(null);
        setLoading(false);
        return;
      }
      setUser(me.user);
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
          <ColorFillCard {...CARD_SURFACE_LIGHT} className="rounded-xl p-10 text-center text-sm text-[#60646c] cursor-default select-text">Loading admin centre...</ColorFillCard>
        ) : !user || !data ? (
          <ColorFillCard {...CARD_SURFACE_LIGHT} className="mx-auto max-w-md rounded-xl p-8 text-center cursor-default select-text">
            <h1 className="text-xl font-semibold text-[#15191e]">Administrator centre</h1>
            <p className="mt-2 text-sm text-[#60646c]">Sign in with a Super Admin or Auditor account.</p>
            <OriginButton type="button" onClick={() => navigate("/login")} className={`mt-5 h-10 rounded-lg px-6 text-sm font-semibold ${ORIGIN_BTN_SIGNAL}`}>Sign in</OriginButton>
          </ColorFillCard>
        ) : (
          <div className="space-y-6">
            <ColorFillCard {...CARD_DARK_GLASS} className="rounded-xl p-6 text-white shadow-sm cursor-default select-text">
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
                    <ColorFillCard key={k} {...CARD_DARK_TO_LIGHT} origin="bottom-left" className="rounded-xl p-4">
                      <div className="text-xs capitalize opacity-75">{k.replace(/([A-Z])/g, " $1")}</div>
                      <div className="mt-1 text-2xl font-semibold text-[#ff3d00] tabular-nums">{v}</div>
                    </ColorFillCard>
                  ))}
                </div>
                <ColorFillCard {...CARD_SURFACE_LIGHT} className="overflow-hidden rounded-xl p-0 cursor-default select-text">
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[640px] text-left text-xs tabular-nums">
                      <thead className="border-b border-[rgba(66,87,138,0.12)] bg-[#f9f9fb] text-[#60646c]">
                        <tr>
                          <th className="px-4 py-3 font-medium">Reference</th>
                          <th className="px-4 py-3 font-medium">Customer</th>
                          <th className="px-4 py-3 font-medium">Category</th>
                          <th className="px-4 py-3 font-medium">Amount</th>
                          <th className="px-4 py-3 font-medium">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[rgba(66,87,138,0.1)]">
                        {data.applications.map((a) => (
                          <tr key={a.id} className="hover:bg-[#f9f9fb]">
                            <td className="px-4 py-3 font-mono">{a.referenceNumber}</td>
                            <td className="px-4 py-3 font-medium text-[#15191e]">{a.customerName}</td>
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
              <ColorFillCard {...CARD_SURFACE_LIGHT} className="overflow-hidden rounded-xl p-0 cursor-default select-text">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[540px] text-left text-xs">
                    <thead className="border-b border-[rgba(66,87,138,0.12)] bg-[#f9f9fb] text-[#60646c]">
                      <tr>
                        <th className="px-4 py-3 font-medium">Name</th>
                        <th className="px-4 py-3 font-medium">Email</th>
                        <th className="px-4 py-3 font-medium">Role</th>
                        <th className="px-4 py-3 font-medium">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[rgba(66,87,138,0.1)]">
                      {data.employees.map((e) => (
                        <tr key={e.id} className="hover:bg-[#f9f9fb]">
                          <td className="px-4 py-3 font-medium text-[#15191e]">{e.fullName}</td>
                          <td className="px-4 py-3 text-[#60646c]">{e.email}</td>
                          <td className="px-4 py-3 font-mono">{e.role}</td>
                          <td className="px-4 py-3">{e.isActive ? "Active" : "Disabled"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </ColorFillCard>
            )}

            {tab === "AUDIT" && (
              <ColorFillCard {...CARD_SURFACE_LIGHT} className="overflow-hidden rounded-xl p-0 cursor-default select-text">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[680px] text-left text-xs">
                    <thead className="border-b border-[rgba(66,87,138,0.12)] bg-[#f9f9fb] text-[#60646c]">
                      <tr>
                        <th className="px-4 py-3 font-medium">Timestamp</th>
                        <th className="px-4 py-3 font-medium">Actor</th>
                        <th className="px-4 py-3 font-medium">Action</th>
                        <th className="px-4 py-3 font-medium">Outcome</th>
                        <th className="px-4 py-3 font-medium">Summary</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[rgba(66,87,138,0.1)]">
                      {data.auditLogs.map((l) => (
                        <tr key={l.id} className="hover:bg-[#f9f9fb]">
                          <td className="whitespace-nowrap px-4 py-3 text-[#60646c]">{new Date(l.createdAt).toLocaleString("en-IN")}</td>
                          <td className="px-4 py-3 text-[#15191e]">{l.actorName || "System"}</td>
                          <td className="px-4 py-3 font-mono">{l.action}</td>
                          <td className="px-4 py-3">{l.outcome}</td>
                          <td className="px-4 py-3 text-[#60646c]">{l.summary}</td>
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
      const me = await (await fetch("/api/v1/auth/me")).json();
      if (!me.user || !["HR_ADMIN", "SUPER_ADMIN"].includes(me.user.role)) {
        setUser(null);
        setLoading(false);
        return;
      }
      setUser(me.user);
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
          <ColorFillCard {...CARD_SURFACE_LIGHT} className="rounded-xl p-10 text-center text-sm text-[#60646c] cursor-default select-text">Loading HR recruitment portal...</ColorFillCard>
        ) : !user ? (
          <ColorFillCard {...CARD_SURFACE_LIGHT} className="mx-auto max-w-md rounded-xl p-8 text-center cursor-default select-text">
            <h1 className="text-xl font-semibold text-[#15191e]">HR recruitment portal</h1>
            <p className="mt-2 text-sm text-[#60646c]">Sign in with an HR Administrator or Super Admin account.</p>
            <OriginButton type="button" onClick={() => navigate("/login")} className={`mt-5 h-10 rounded-lg px-6 text-sm font-semibold ${ORIGIN_BTN_SIGNAL}`}>Sign in</OriginButton>
          </ColorFillCard>
        ) : (
          <div className="space-y-6">
            <ColorFillCard {...CARD_DARK_GLASS} className="rounded-xl p-6 text-white shadow-sm cursor-default select-text">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[#ff6b18]">Isolated HR Vault</span>
                  <h1 className="mt-1 text-xl font-semibold text-[#fcfcfd]">HR and recruitment dashboard</h1>
                  <p className="text-xs text-[#8b8d98]">{user.fullName} ({user.role})</p>
                </div>
                <OriginButton type="button" onClick={logout} className={`h-9 rounded-lg px-4 text-xs font-medium ${ORIGIN_BTN_DARK_GHOST}`}>Sign out</OriginButton>
              </div>
            </ColorFillCard>

            {msg && <div className="rounded-lg border border-emerald-200 bg-trust-50 px-4 py-2 text-sm text-trust-800">{msg}</div>}

            {apps.length === 0 ? (
              <ColorFillCard {...CARD_SURFACE_LIGHT} className="rounded-xl p-8 text-center text-sm text-[#60646c] cursor-default select-text">
                No candidate applications yet. Submit one on <Link to="/join-us" className="text-[#ff3d00] underline">Join us</Link>.
              </ColorFillCard>
            ) : (
              <ColorFillCard {...CARD_SURFACE_LIGHT} className="overflow-hidden rounded-xl p-0 cursor-default select-text">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[720px] text-left text-xs">
                    <thead className="border-b border-[rgba(66,87,138,0.12)] bg-[#f9f9fb] text-[#60646c]">
                      <tr>
                        <th className="px-4 py-3 font-medium">Code</th>
                        <th className="px-4 py-3 font-medium">Candidate</th>
                        <th className="px-4 py-3 font-medium">Position</th>
                        <th className="px-4 py-3 font-medium">Experience</th>
                        <th className="px-4 py-3 font-medium">Resume</th>
                        <th className="px-4 py-3 font-medium">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[rgba(66,87,138,0.1)]">
                      {apps.map((a) => (
                        <tr key={a.id} className="hover:bg-[#f9f9fb]">
                          <td className="px-4 py-3 font-mono">{a.applicationCode}</td>
                          <td className="px-4 py-3">
                            <div className="font-semibold text-[#15191e]">{a.fullName}</div>
                            <div className="text-[#60646c]">{a.personalEmail}</div>
                          </td>
                          <td className="px-4 py-3">{a.positionTitle}</td>
                          <td className="px-4 py-3">{a.workExperienceYears}</td>
                          <td className="px-4 py-3">
                            {a.resumeStoredKey ? (
                              <a href={`/api/v1/hr/resume?id=${a.id}`} className="font-medium text-[#ff3d00] underline">Download</a>
                            ) : (
                              <span className="text-[#60646c]">None</span>
                            )}
                          </td>
                          <td className="px-4 py-3">
                            <select
                              value={a.status}
                              onChange={(e) => updateStatus(a.id, e.target.value as RecruitmentStatus)}
                              className="h-8 rounded-md border border-[rgba(66,87,138,0.18)] bg-white px-2 text-xs"
                            >
                              {HR_STATUSES.map((s) => (
                                <option key={s} value={s}>{s}</option>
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
