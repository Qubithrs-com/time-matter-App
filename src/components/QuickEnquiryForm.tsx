import React, { useState } from "react";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { LOAN_PRODUCTS } from "@/lib/loan-products";

export function QuickEnquiryForm({
  serviceType = "LOAN_QUICK_LEAD",
  title = "Request a callback",
  subtitle = "Quick lead enquiry for basic callback. Use the online wizard for full document submission.",
}: {
  serviceType?: "LOAN_QUICK_LEAD" | "INSURANCE" | "CREDIT_CARD";
  title?: string;
  subtitle?: string;
}) {
  const [fullName, setFullName] = useState("");
  const [age, setAge] = useState("");
  const [gender, setGender] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [monthlySalary, setMonthlySalary] = useState("");
  const [loanCategory, setLoanCategory] = useState("PERSONAL");
  const [approxAmount, setApproxAmount] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [refId, setRefId] = useState("");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/v1/public/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceType,
          fullName,
          age: age ? Number(age) : undefined,
          gender: gender || undefined,
          email,
          phone,
          monthlySalaryInr: monthlySalary ? Number(monthlySalary) : undefined,
          loanCategory: serviceType === "LOAN_QUICK_LEAD" ? loanCategory : undefined,
          approximateLoanAmountInr: approxAmount ? Number(approxAmount) : undefined,
          message: message || `Quick ${serviceType.toLowerCase()} enquiry submitted.`,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Unable to submit enquiry.");
      setRefId(data.enquiry.id);
      setFullName("");
      setEmail("");
      setPhone("");
      setMessage("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error submitting enquiry.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="tm-card-elevated rounded-3xl p-6 sm:p-8">
      <h3 className="text-xl font-bold tracking-tight text-brand-900">{title}</h3>
      <p className="mt-1 text-sm text-muted">{subtitle}</p>

      {refId ? (
        <div className="mt-6 rounded-2xl border border-emerald-200 bg-trust-50 p-5 text-sm text-trust-800">
          <div className="flex items-center gap-2 font-bold">
            <CheckCircle2 className="h-5 w-5 text-emerald-600" />
            Enquiry logged
          </div>
          <p className="mt-1.5 text-xs">
            Reference: <code className="rounded bg-white px-2 py-0.5 font-mono font-semibold">{refId}</code>
          </p>
          <button type="button" onClick={() => setRefId("")} className="mt-3 text-xs font-semibold underline">
            Submit another enquiry
          </button>
        </div>
      ) : (
        <form onSubmit={onSubmit} className="mt-6 space-y-4">
          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-800">
              {error}
            </div>
          )}
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Full name</label>
              <input required placeholder="As per ID" value={fullName} onChange={(e) => setFullName(e.target.value)} className="h-11 w-full rounded-xl border border-slate-200 bg-surface px-3.5 text-sm focus:bg-white" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Mobile number</label>
              <input required placeholder="10-digit number" value={phone} onChange={(e) => setPhone(e.target.value)} className="h-11 w-full rounded-xl border border-slate-200 bg-surface px-3.5 text-sm focus:bg-white" />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Email</label>
              <input required type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} className="h-11 w-full rounded-xl border border-slate-200 bg-surface px-3.5 text-sm focus:bg-white" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Age</label>
              <input type="number" min={18} max={80} placeholder="Optional" value={age} onChange={(e) => setAge(e.target.value)} className="h-11 w-full rounded-xl border border-slate-200 bg-surface px-3.5 text-sm focus:bg-white" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Gender</label>
              <select value={gender} onChange={(e) => setGender(e.target.value)} className="h-11 w-full rounded-xl border border-slate-200 bg-surface px-3 text-sm focus:bg-white">
                <option value="">Optional</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          {serviceType === "LOAN_QUICK_LEAD" && (
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Monthly salary (₹)</label>
                <input type="number" min={0} placeholder="e.g. 75000" value={monthlySalary} onChange={(e) => setMonthlySalary(e.target.value)} className="h-11 w-full rounded-xl border border-slate-200 bg-surface px-3.5 text-sm tabular-nums focus:bg-white" />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Loan product</label>
                <select value={loanCategory} onChange={(e) => setLoanCategory(e.target.value)} className="h-11 w-full rounded-xl border border-slate-200 bg-surface px-3 text-sm focus:bg-white">
                  {LOAN_PRODUCTS.map((p) => (
                    <option key={p.id} value={p.category}>{p.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Approx amount (₹)</label>
                <input type="number" min={0} placeholder="e.g. 500000" value={approxAmount} onChange={(e) => setApproxAmount(e.target.value)} className="h-11 w-full rounded-xl border border-slate-200 bg-surface px-3.5 text-sm tabular-nums focus:bg-white" />
              </div>
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Note (optional)</label>
            <textarea
              rows={2}
              placeholder="Preferred callback time or specific question"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-surface p-3.5 text-sm focus:bg-white"
            />
          </div>

          <button
            disabled={busy}
            type="submit"
            className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand-900 px-7 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-800 disabled:opacity-60 sm:w-auto"
          >
            {busy ? "Submitting..." : "Submit enquiry"}
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>
      )}
    </div>
  );
}
"use client";

import React, { useState } from "react";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { LOAN_PRODUCTS } from "@/lib/loan-products";

export function QuickEnquiryForm({
  serviceType = "LOAN_QUICK_LEAD",
  title = "Quick enquiry",
  subtitle = "Leave basic details for a callback. For full processing, use the online application.",
}: {
  serviceType?: "LOAN_QUICK_LEAD" | "INSURANCE" | "CREDIT_CARD";
  title?: string;
  subtitle?: string;
}) {
  const [fullName, setFullName] = useState("");
  const [age, setAge] = useState("");
  const [gender, setGender] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [monthlySalary, setMonthlySalary] = useState("");
  const [loanCategory, setLoanCategory] = useState("PERSONAL");
  const [approxAmount, setApproxAmount] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [refId, setRefId] = useState("");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/v1/public/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceType,
          fullName,
          age: age ? Number(age) : undefined,
          gender: gender || undefined,
          email,
          phone,
          monthlySalaryInr: monthlySalary ? Number(monthlySalary) : undefined,
          loanCategory: serviceType === "LOAN_QUICK_LEAD" ? loanCategory : undefined,
          approximateLoanAmountInr: approxAmount ? Number(approxAmount) : undefined,
          message: message || `Quick ${serviceType.toLowerCase()} enquiry submitted.`,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Unable to submit enquiry.");
      setRefId(data.enquiry.id);
      setFullName("");
      setEmail("");
      setPhone("");
      setMessage("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error submitting enquiry.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="rounded-2xl border border-line bg-white p-6 shadow-sm sm:p-8">
      <div className="flex items-center justify-between gap-3 border-b border-line pb-4">
        <div>
          <h3 className="text-xl font-semibold tracking-tight text-ink">{title}</h3>
          <p className="mt-1 text-sm text-muted">{subtitle}</p>
        </div>
        <span className="hidden rounded-full border border-[#e5c158]/40 bg-brand-50 px-3 py-1 font-mono text-[11px] font-medium text-brand-700 sm:inline-flex">
          CALLBACK DESK
        </span>
      </div>

      {refId ? (
        <div className="mt-6 rounded-xl border border-emerald-200 bg-trust-50 p-5 text-sm text-trust-800">
          <div className="flex items-center gap-2 font-semibold">
            <CheckCircle2 className="h-5 w-5 text-trust-700" />
            Enquiry recorded
          </div>
          <p className="mt-1.5 text-xs">
            Reference: <code className="rounded bg-white px-2 py-0.5 font-mono font-medium">{refId}</code>
          </p>
          <button type="button" onClick={() => setRefId("")} className="mt-3 text-xs font-medium underline">
            Submit another enquiry
          </button>
        </div>
      ) : (
        <form onSubmit={onSubmit} className="mt-6 space-y-4">
          {error && <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-800">{error}</div>}
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-muted">Full name</label>
              <input required placeholder="As per ID" value={fullName} onChange={(e) => setFullName(e.target.value)} className="h-11 w-full rounded-lg border border-line bg-surface px-3.5 text-sm transition-colors focus:border-[#e5c158] focus:bg-white focus:outline-none" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-muted">Mobile number</label>
              <input required placeholder="10-digit mobile" value={phone} onChange={(e) => setPhone(e.target.value)} className="h-11 w-full rounded-lg border border-line bg-surface px-3.5 text-sm transition-colors focus:border-[#e5c158] focus:bg-white focus:outline-none" />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-muted">Email</label>
              <input required type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} className="h-11 w-full rounded-lg border border-line bg-surface px-3.5 text-sm transition-colors focus:border-[#e5c158] focus:bg-white focus:outline-none" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-muted">Age</label>
              <input type="number" min={18} max={80} placeholder="Optional" value={age} onChange={(e) => setAge(e.target.value)} className="h-11 w-full rounded-lg border border-line bg-surface px-3.5 text-sm transition-colors focus:border-[#e5c158] focus:bg-white focus:outline-none" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-muted">Gender</label>
              <select value={gender} onChange={(e) => setGender(e.target.value)} className="h-11 w-full rounded-lg border border-line bg-surface px-3 text-sm transition-colors focus:border-[#e5c158] focus:bg-white focus:outline-none">
                <option value="">Optional</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          {serviceType === "LOAN_QUICK_LEAD" && (
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-muted">Monthly salary (₹)</label>
                <input type="number" min={0} placeholder="e.g. 75000" value={monthlySalary} onChange={(e) => setMonthlySalary(e.target.value)} className="h-11 w-full rounded-lg border border-line bg-surface px-3.5 text-sm tabular-nums transition-colors focus:border-[#e5c158] focus:bg-white focus:outline-none" />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-muted">Loan product</label>
                <select value={loanCategory} onChange={(e) => setLoanCategory(e.target.value)} className="h-11 w-full rounded-lg border border-line bg-surface px-3 text-sm transition-colors focus:border-[#e5c158] focus:bg-white focus:outline-none">
                  {LOAN_PRODUCTS.map((p) => (
                    <option key={p.id} value={p.category}>{p.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-muted">Approx amount (₹)</label>
                <input type="number" min={0} placeholder="e.g. 500000" value={approxAmount} onChange={(e) => setApproxAmount(e.target.value)} className="h-11 w-full rounded-lg border border-line bg-surface px-3.5 text-sm tabular-nums transition-colors focus:border-[#e5c158] focus:bg-white focus:outline-none" />
              </div>
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-medium text-muted">Note (optional)</label>
            <textarea rows={2} placeholder="Preferred callback time or question" value={message} onChange={(e) => setMessage(e.target.value)} className="w-full rounded-lg border border-line bg-surface p-3.5 text-sm transition-colors focus:border-[#e5c158] focus:bg-white focus:outline-none" />
          </div>

          <button disabled={busy} type="submit" className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-obsidian px-6 text-sm font-semibold text-[#e5c158] transition-all hover:bg-[#171a24] active:scale-[0.98] disabled:opacity-60 sm:w-auto">
            {busy ? "Submitting..." : "Submit enquiry"}
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>
      )}
    </div>
  );
}
