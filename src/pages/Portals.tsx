import React, { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { StatusBadge } from "@/components/StatusBadge";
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
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="mx-auto max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        {loading ? (
          <div className="rounded-xl border border-line bg-white p-10 text-center text-sm text-muted">Loading portal...</div>
        ) : !user ? (
          <div className="mx-auto max-w-md rounded-2xl border border-line bg-white p-8 text-center">
            <h1 className="text-xl font-semibold text-ink">Customer portal</h1>
            <p className="mt-2 text-sm text-muted">Sign in to track loan applications and manage documents.</p>
            <Link to="/login" className="mt-5 inline-flex h-10 items-center rounded-lg bg-obsidian px-6 text-sm font-medium text-white">Sign in</Link>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-obsidian p-6 text-white shadow-sm sm:flex-row sm:items-center sm:justify-between">
              <div>
                <span className="font-mono text-[10px] uppercase tracking-wider text-[#e5c158]">Customer Portal</span>
                <h1 className="mt-1 text-xl font-semibold">{user.fullName}</h1>
                <p className="text-xs text-zinc-400">{user.customerCode || user.role} — {user.email}</p>
              </div>
              <div className="flex gap-2">
                <Link to="/apply" className="inline-flex h-9 items-center rounded-lg bg-[#e5c158] px-4 text-xs font-semibold text-obsidian transition-colors hover:bg-[#d6b248]">New application</Link>
                <button type="button" onClick={logout} className="h-9 rounded-lg border border-white/15 bg-white/5 px-4 text-xs font-medium text-white transition-colors hover:bg-white/10">Sign out</button>
              </div>
            </div>

            {msg && <div className="rounded-lg border border-emerald-200 bg-trust-50 px-4 py-2 text-sm text-trust-800">{msg}</div>}
            {err && <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-2 text-sm text-rose-800">{err}</div>}

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="space-y-3 lg:col-span-5">
                {apps.map((a) => (
                  <button key={a.id} type="button" onClick={() => setSelectedId(a.id)} className={`w-full rounded-xl border p-4 text-left transition-colors ${selectedId === a.id ? "border-[#e5c158] bg-white ring-1 ring-[#e5c158]" : "border-line bg-white hover:bg-surface"}`}>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-mono text-xs text-muted">{a.referenceNumber}</div>
                        <div className="text-sm font-semibold text-ink">{a.loanCategory.replaceAll("_", " ")} loan</div>
                      </div>
                      <StatusBadge status={a.status} />
                    </div>
                    <div className="mt-2 font-mono text-xs font-medium text-ink tabular-nums">{formatInr(a.requestedAmountInr)}</div>
                  </button>
                ))}
              </div>

              <div className="lg:col-span-7">
                {detail ? (
                  <div className="space-y-5 rounded-xl border border-line bg-white p-5">
                    <div className="flex items-start justify-between border-b border-line pb-4">
                      <div>
                        <div className="font-mono text-xs text-muted">{detail.application.referenceNumber}</div>
                        <h2 className="text-lg font-semibold text-ink">{detail.application.loanCategory.replaceAll("_", " ")} loan</h2>
                        <div className="text-xs text-muted">Advisor: {detail.application.assignedEmployeeName || "Pending"}</div>
                      </div>
                      <StatusBadge status={detail.application.status} />
                    </div>

                    <div className="space-y-3 rounded-lg bg-surface p-4">
                      <div className="text-sm font-semibold text-ink">Document upload</div>
                      <div className="flex flex-col gap-2 sm:flex-row">
                        <select value={docType} onChange={(e) => setDocType(e.target.value)} className="h-9 rounded-lg border border-line bg-white px-2.5 text-xs">
                          <option value="SALARY_SLIP">Salary slip</option>
                          <option value="BANK_STATEMENT">Bank statement</option>
                          <option value="PAN_COPY">PAN verification copy</option>
                          <option value="PROPERTY_DOC">Property document</option>
                        </select>
                        <label className="inline-flex h-9 cursor-pointer items-center justify-center rounded-lg bg-obsidian px-4 text-xs font-medium text-white">
                          Upload file
                          <input type="file" accept=".pdf,.jpg,.jpeg,.png,.webp" className="hidden" onChange={onUpload} />
                        </label>
                      </div>
                      <div className="space-y-2">
                        {detail.documents.map((d) => (
                          <div key={d.id} className="flex items-center justify-between rounded-lg border border-line bg-white p-2.5 text-xs">
                            <span>{d.documentType} ({d.verificationStatus})</span>
                            <button type="button" onClick={() => downloadDoc(d.id)} className="font-medium text-brand-700 underline">Download</button>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div>
                      <div className="mb-2 text-sm font-semibold text-ink">Status history</div>
                      <ol className="space-y-2 border-l border-line pl-4 text-xs">
                        {detail.history.map((h) => (
                          <li key={h.id}>
                            <div className="font-semibold text-ink">{STATUS_LABELS[h.toStatus] || h.toStatus}</div>
                            <div className="text-muted">{h.note}</div>
                          </li>
                        ))}
                      </ol>
                    </div>
                  </div>
                ) : (
                  <div className="rounded-xl border border-line bg-white p-8 text-center text-sm text-muted">Select an application.</div>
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
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="mx-auto max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        {loading ? (
          <div className="rounded-xl border border-line bg-white p-10 text-center text-sm text-muted">Loading CRM...</div>
        ) : !user ? (
          <div className="mx-auto max-w-md rounded-2xl border border-line bg-white p-8 text-center">
            <h1 className="text-xl font-semibold text-ink">Employee CRM</h1>
            <p className="mt-2 text-sm text-muted">Sign in with an authorized employee role.</p>
            <Link to="/login" className="mt-5 inline-flex h-10 items-center rounded-lg bg-obsidian px-6 text-sm font-medium text-white">Sign in</Link>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-obsidian p-6 text-white shadow-sm sm:flex-row sm:items-center sm:justify-between">
              <div>
                <span className="font-mono text-[10px] uppercase tracking-wider text-[#e5c158]">Employee & Agent CRM</span>
                <h1 className="mt-1 text-xl font-semibold">{user.fullName}</h1>
                <p className="text-xs text-zinc-400">{user.role} ({user.employeeCode})</p>
              </div>
              <div className="flex gap-2">
                {user.role !== "AUDITOR" && (
                  <button type="button" onClick={() => setAssistOpen(true)} className="h-9 rounded-lg bg-[#e5c158] px-4 text-xs font-semibold text-obsidian transition-colors hover:bg-[#d6b248]">
                    New assisted application
                  </button>
                )}
                <button type="button" onClick={logout} className="h-9 rounded-lg border border-white/15 bg-white/5 px-4 text-xs font-medium text-white transition-colors hover:bg-white/10">Sign out</button>
              </div>
            </div>

            {msg && <div className="rounded-lg border border-emerald-200 bg-trust-50 px-4 py-2 text-sm text-trust-800">{msg}</div>}
            {err && <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-2 text-sm text-rose-800">{err}</div>}

            <input placeholder="Search by name, reference, or mobile..." value={search} onChange={(e) => setSearch(e.target.value)} className="h-10 w-full rounded-lg border border-line bg-white px-3 text-sm sm:max-w-sm" />

            <div className="overflow-x-auto rounded-xl border border-line bg-white">
              <table className="w-full min-w-[700px] text-left text-xs">
                <thead className="border-b border-line bg-surface text-muted">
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
                <tbody className="divide-y divide-slate-100 tabular-nums">
                  {apps.map((a) => (
                    <tr key={a.id}>
                      <td className="px-4 py-3 font-mono">{a.referenceNumber}</td>
                      <td className="px-4 py-3 font-semibold text-ink">{a.customerName}</td>
                      <td className="px-4 py-3 text-muted">{maskMobileNumber(a.customerMobile)}</td>
                      <td className="px-4 py-3">{a.loanCategory}</td>
                      <td className="px-4 py-3 font-medium">{formatInr(a.requestedAmountInr)}</td>
                      <td className="px-4 py-3"><StatusBadge status={a.status} /></td>
                      <td className="px-4 py-3 text-right">
                        <button type="button" onClick={() => openApp(a.id)} className="rounded-md border border-line px-3 py-1 font-medium text-ink hover:bg-surface">View</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {detail && (
              <div className="space-y-4 rounded-xl border border-line bg-white p-5">
                <div className="flex items-start justify-between border-b border-line pb-3">
                  <div>
                    <div className="font-mono text-xs text-muted">{detail.application.referenceNumber}</div>
                    <h2 className="text-lg font-semibold text-ink">{detail.application.customerName}</h2>
                  </div>
                  <button type="button" onClick={() => setDetail(null)} className="text-xs text-muted underline">Close</button>
                </div>
                <div className="flex flex-wrap gap-2">
                  <select value={nextStatus} onChange={(e) => setNextStatus(e.target.value)} className="h-9 rounded-lg border border-line bg-white px-2.5 text-xs">
                    {detail.availableTransitions.map((s) => <option key={s} value={s}>{STATUS_LABELS[s] || s}</option>)}
                  </select>
                  <input placeholder="Note..." value={note} onChange={(e) => setNote(e.target.value)} className="h-9 rounded-lg border border-line px-3 text-xs" />
                  <button type="button" onClick={updateStatus} className="h-9 rounded-lg bg-obsidian px-4 text-xs font-medium text-white">Update status</button>
                </div>
                <div className="space-y-2">
                  {detail.documents.map((d) => (
                    <div key={d.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-line p-3 text-xs">
                      <span>{d.documentType} ({d.verificationStatus})</span>
                      <div className="flex gap-2">
                        <button type="button" onClick={() => downloadDoc(d.id)} className="text-brand-700 underline">Download</button>
                        <button type="button" onClick={() => reviewDoc(d.id, "APPROVED")} className="font-medium text-trust-700">Approve</button>
                        <button type="button" onClick={() => reviewDoc(d.id, "REJECTED")} className="font-medium text-rose-700">Reject</button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {assistOpen && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
                <div className="w-full max-w-lg rounded-2xl bg-white p-6">
                  <div className="mb-3 flex items-center justify-between">
                    <h2 className="text-base font-semibold text-ink">Assisted customer application</h2>
                    <button type="button" onClick={() => setAssistOpen(false)} className="text-xs text-muted">Close</button>
                  </div>
                  <form onSubmit={submitAssisted} className="space-y-3 text-sm">
                    <input required placeholder="Customer full name" value={aName} onChange={(e) => setAName(e.target.value)} className="h-10 w-full rounded-lg border border-line px-3" />
                    <div className="grid grid-cols-2 gap-3">
                      <input required placeholder="10-digit mobile" value={aMobile} onChange={(e) => setAMobile(e.target.value)} className="h-10 rounded-lg border border-line px-3" />
                      <input required type="email" placeholder="Email" value={aEmail} onChange={(e) => setAEmail(e.target.value)} className="h-10 rounded-lg border border-line px-3" />
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <select value={aCat} onChange={(e) => setACat(e.target.value as LoanCategory)} className="h-10 rounded-lg border border-line bg-white px-2">
                        {LOAN_PRODUCTS.map((p) => <option key={p.id} value={p.category}>{p.shortTitle}</option>)}
                      </select>
                      <input type="number" placeholder="Amount" value={aAmt} onChange={(e) => setAAmt(Number(e.target.value))} className="h-10 rounded-lg border border-line px-2 tabular-nums" />
                      <input type="number" placeholder="Income" value={aInc} onChange={(e) => setAInc(Number(e.target.value))} className="h-10 rounded-lg border border-line px-2 tabular-nums" />
                    </div>
                    <div className="space-y-2 rounded-lg bg-surface p-3 text-xs">
                      <div className="flex items-center justify-between">
                        <span>Customer OTP consent</span>
                        <button type="button" onClick={sendOtp} className="rounded bg-obsidian px-3 py-1 text-white">Send OTP</button>
                      </div>
                      {otpNotice && <div className="font-mono text-amber-800">{otpNotice}</div>}
                      {challengeId && !otpVerified && (
                        <div className="flex gap-2">
                          <input placeholder="6-digit OTP" value={otpCode} onChange={(e) => setOtpCode(e.target.value)} className="h-8 flex-1 rounded border border-line bg-white px-2" />
                          <button type="button" onClick={verifyOtp} className="rounded bg-trust-700 px-3 text-white">Verify</button>
                        </div>
                      )}
                      {otpVerified && <div className="font-medium text-trust-700">Customer consent verified.</div>}
                    </div>
                    <button disabled={!otpVerified} type="submit" className="h-10 w-full rounded-lg bg-trust-700 text-sm font-medium text-white disabled:opacity-50">
                      Submit assisted application
                    </button>
                  </form>
                </div>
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
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="mx-auto max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        {loading ? (
          <div className="rounded-xl border border-line bg-white p-10 text-center text-sm text-muted">Loading admin centre...</div>
        ) : !user || !data ? (
          <div className="mx-auto max-w-md rounded-2xl border border-line bg-white p-8 text-center">
            <h1 className="text-xl font-semibold text-ink">Administrator centre</h1>
            <p className="mt-2 text-sm text-muted">Sign in with a Super Admin or Auditor account.</p>
            <Link to="/login" className="mt-5 inline-flex h-10 items-center rounded-lg bg-obsidian px-6 text-sm font-medium text-white">Sign in</Link>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-obsidian p-6 text-white shadow-sm sm:flex-row sm:items-center sm:justify-between">
              <div>
                <span className="font-mono text-[10px] uppercase tracking-wider text-[#e5c158]">Administration</span>
                <h1 className="mt-1 text-xl font-semibold">Organization control centre</h1>
                <p className="text-xs text-zinc-400">{user.fullName} ({user.role})</p>
              </div>
              <button type="button" onClick={logout} className="h-9 rounded-lg border border-white/15 bg-white/5 px-4 text-xs font-medium text-white transition-colors hover:bg-white/10">Sign out</button>
            </div>

            <div className="flex gap-2 overflow-x-auto">
              {(["OVERVIEW", "EMPLOYEES", "AUDIT"] as const).map((t) => (
                <button key={t} type="button" onClick={() => setTab(t)} className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${tab === t ? "bg-obsidian text-[#e5c158]" : "border border-line bg-white text-muted hover:text-ink"}`}>
                  {t === "OVERVIEW" ? "Overview" : t === "EMPLOYEES" ? "Employees" : "Audit logs"}
                </button>
              ))}
            </div>

            {tab === "OVERVIEW" && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-3 lg:grid-cols-6">
                  {Object.entries(data.metrics).map(([k, v]) => (
                    <div key={k} className="rounded-xl border border-line bg-white p-4">
                      <div className="text-xs text-muted capitalize">{k.replace(/([A-Z])/g, " $1")}</div>
                      <div className="mt-1 text-2xl font-semibold text-ink tabular-nums">{v}</div>
                    </div>
                  ))}
                </div>
                <div className="overflow-x-auto rounded-xl border border-line bg-white">
                  <table className="w-full min-w-[640px] text-left text-xs tabular-nums">
                    <thead className="border-b border-line bg-surface text-muted">
                      <tr>
                        <th className="px-4 py-3 font-medium">Reference</th>
                        <th className="px-4 py-3 font-medium">Customer</th>
                        <th className="px-4 py-3 font-medium">Category</th>
                        <th className="px-4 py-3 font-medium">Amount</th>
                        <th className="px-4 py-3 font-medium">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {data.applications.map((a) => (
                        <tr key={a.id}>
                          <td className="px-4 py-3 font-mono">{a.referenceNumber}</td>
                          <td className="px-4 py-3 font-medium">{a.customerName}</td>
                          <td className="px-4 py-3">{a.loanCategory}</td>
                          <td className="px-4 py-3">{formatInr(a.requestedAmountInr)}</td>
                          <td className="px-4 py-3"><StatusBadge status={a.status} /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {tab === "EMPLOYEES" && (
              <div className="overflow-x-auto rounded-xl border border-line bg-white">
                <table className="w-full min-w-[540px] text-left text-xs">
                  <thead className="border-b border-line bg-surface text-muted">
                    <tr>
                      <th className="px-4 py-3 font-medium">Name</th>
                      <th className="px-4 py-3 font-medium">Email</th>
                      <th className="px-4 py-3 font-medium">Role</th>
                      <th className="px-4 py-3 font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {data.employees.map((e) => (
                      <tr key={e.id}>
                        <td className="px-4 py-3 font-medium">{e.fullName}</td>
                        <td className="px-4 py-3 text-muted">{e.email}</td>
                        <td className="px-4 py-3 font-mono">{e.role}</td>
                        <td className="px-4 py-3">{e.isActive ? "Active" : "Disabled"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {tab === "AUDIT" && (
              <div className="overflow-x-auto rounded-xl border border-line bg-white">
                <table className="w-full min-w-[680px] text-left text-xs">
                  <thead className="border-b border-line bg-surface text-muted">
                    <tr>
                      <th className="px-4 py-3 font-medium">Timestamp</th>
                      <th className="px-4 py-3 font-medium">Actor</th>
                      <th className="px-4 py-3 font-medium">Action</th>
                      <th className="px-4 py-3 font-medium">Outcome</th>
                      <th className="px-4 py-3 font-medium">Summary</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {data.auditLogs.map((l) => (
                      <tr key={l.id}>
                        <td className="px-4 py-3 whitespace-nowrap text-muted">{new Date(l.createdAt).toLocaleString("en-IN")}</td>
                        <td className="px-4 py-3">{l.actorName || "System"}</td>
                        <td className="px-4 py-3 font-mono">{l.action}</td>
                        <td className="px-4 py-3">{l.outcome}</td>
                        <td className="px-4 py-3 text-muted">{l.summary}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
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
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="mx-auto max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        {loading ? (
          <div className="rounded-xl border border-line bg-white p-10 text-center text-sm text-muted">Loading HR recruitment portal...</div>
        ) : !user ? (
          <div className="mx-auto max-w-md rounded-2xl border border-line bg-white p-8 text-center">
            <h1 className="text-xl font-semibold text-ink">HR recruitment portal</h1>
            <p className="mt-2 text-sm text-muted">Sign in with an HR Administrator or Super Admin account.</p>
            <Link to="/login" className="mt-5 inline-flex h-10 items-center rounded-lg bg-obsidian px-6 text-sm font-medium text-white">Sign in</Link>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-obsidian p-6 text-white shadow-sm sm:flex-row sm:items-center sm:justify-between">
              <div>
                <span className="font-mono text-[10px] uppercase tracking-wider text-[#e5c158]">Isolated HR Vault</span>
                <h1 className="mt-1 text-xl font-semibold">HR and recruitment dashboard</h1>
                <p className="text-xs text-zinc-400">{user.fullName} ({user.role})</p>
              </div>
              <button type="button" onClick={logout} className="h-9 rounded-lg border border-white/15 bg-white/5 px-4 text-xs font-medium text-white transition-colors hover:bg-white/10">Sign out</button>
            </div>

            {msg && <div className="rounded-lg border border-emerald-200 bg-trust-50 px-4 py-2 text-sm text-trust-800">{msg}</div>}

            {apps.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-muted">
                No candidate applications yet. Submit one on <Link to="/join-us" className="underline">Join us</Link>.
              </div>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-line bg-white">
                <table className="w-full min-w-[720px] text-left text-xs">
                  <thead className="border-b border-line bg-surface text-muted">
                    <tr>
                      <th className="px-4 py-3 font-medium">Code</th>
                      <th className="px-4 py-3 font-medium">Candidate</th>
                      <th className="px-4 py-3 font-medium">Position</th>
                      <th className="px-4 py-3 font-medium">Experience</th>
                      <th className="px-4 py-3 font-medium">Resume</th>
                      <th className="px-4 py-3 font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {apps.map((a) => (
                      <tr key={a.id}>
                        <td className="px-4 py-3 font-mono">{a.applicationCode}</td>
                        <td className="px-4 py-3">
                          <div className="font-semibold text-ink">{a.fullName}</div>
                          <div className="text-muted">{a.personalEmail}</div>
                        </td>
                        <td className="px-4 py-3">{a.positionTitle}</td>
                        <td className="px-4 py-3">{a.workExperienceYears}</td>
                        <td className="px-4 py-3">
                          {a.resumeStoredKey ? (
                            <a href={`/api/v1/hr/resume?id=${a.id}`} className="font-medium text-brand-700 underline">Download</a>
                          ) : (
                            <span className="text-muted">None</span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <select
                            value={a.status}
                            onChange={(e) => updateStatus(a.id, e.target.value as RecruitmentStatus)}
                            className="h-8 rounded-md border border-line bg-white px-2 text-xs"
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
            )}
          </div>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
