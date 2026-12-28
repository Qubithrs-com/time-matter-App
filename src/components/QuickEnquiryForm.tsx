"use client";

import React, { useState } from "react";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { OriginButton } from "@/components/ui/origin-button";
import { ColorFillCard } from "@/components/ui/color-fill-card";
import { CARD_SURFACE_LIGHT } from "@/lib/card-presets";
import { ORIGIN_BTN_SIGNAL } from "@/lib/button-presets";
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
    <ColorFillCard
      {...CARD_SURFACE_LIGHT}
      className="rounded-xl p-6 shadow-sm sm:p-8 cursor-default select-text"
    >
      <div className="flex items-center justify-between gap-3 border-b border-[rgba(66,87,138,0.14)] pb-4">
        <div>
          <h3 className="text-xl font-semibold tracking-tight text-[#15191e]">{title}</h3>
          <p className="mt-1 text-sm text-[#60646c]">{subtitle}</p>
        </div>
        <span className="hidden rounded-full border border-[#ff3d00]/25 bg-[#fff4f0] px-3 py-1 font-mono text-[11px] font-medium text-[#ff3d00] sm:inline-flex">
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
          <OriginButton
            type="button"
            onClick={() => setRefId("")}
            className="mt-3 h-8 rounded-lg px-3.5 text-xs font-semibold"
          >
            Submit another enquiry
          </OriginButton>
        </div>
      ) : (
        <form onSubmit={onSubmit} className="mt-6 space-y-4">
          {error && <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-800">{error}</div>}
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#60646c]">Full name</label>
              <input required placeholder="As per ID" value={fullName} onChange={(e) => setFullName(e.target.value)} className="h-11 w-full rounded-lg border border-[rgba(66,87,138,0.18)] bg-[#f8f8f8] px-3.5 text-sm text-[#15191e] transition-colors focus:border-[#006ef5] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#006ef5]" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#60646c]">Mobile number</label>
              <input required placeholder="10-digit mobile" value={phone} onChange={(e) => setPhone(e.target.value)} className="h-11 w-full rounded-lg border border-[rgba(66,87,138,0.18)] bg-[#f8f8f8] px-3.5 text-sm text-[#15191e] transition-colors focus:border-[#006ef5] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#006ef5]" />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#60646c]">Email</label>
              <input required type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} className="h-11 w-full rounded-lg border border-[rgba(66,87,138,0.18)] bg-[#f8f8f8] px-3.5 text-sm text-[#15191e] transition-colors focus:border-[#006ef5] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#006ef5]" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#60646c]">Age</label>
              <input type="number" min={18} max={80} placeholder="Optional" value={age} onChange={(e) => setAge(e.target.value)} className="h-11 w-full rounded-lg border border-[rgba(66,87,138,0.18)] bg-[#f8f8f8] px-3.5 text-sm text-[#15191e] transition-colors focus:border-[#006ef5] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#006ef5]" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[#60646c]">Gender</label>
              <select value={gender} onChange={(e) => setGender(e.target.value)} className="h-11 w-full rounded-lg border border-[rgba(66,87,138,0.18)] bg-[#f8f8f8] px-3 text-sm text-[#15191e] transition-colors focus:border-[#006ef5] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#006ef5]">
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
                <label className="mb-1 block text-xs font-medium text-[#60646c]">Monthly salary (₹)</label>
                <input type="number" min={0} placeholder="e.g. 75000" value={monthlySalary} onChange={(e) => setMonthlySalary(e.target.value)} className="h-11 w-full rounded-lg border border-[rgba(66,87,138,0.18)] bg-[#f8f8f8] px-3.5 text-sm text-[#15191e] tabular-nums transition-colors focus:border-[#006ef5] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#006ef5]" />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[#60646c]">Loan product</label>
                <select value={loanCategory} onChange={(e) => setLoanCategory(e.target.value)} className="h-11 w-full rounded-lg border border-[rgba(66,87,138,0.18)] bg-[#f8f8f8] px-3 text-sm text-[#15191e] transition-colors focus:border-[#006ef5] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#006ef5]">
                  {LOAN_PRODUCTS.map((p) => (
                    <option key={p.id} value={p.category}>{p.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[#60646c]">Approx amount (₹)</label>
                <input type="number" min={0} placeholder="e.g. 500000" value={approxAmount} onChange={(e) => setApproxAmount(e.target.value)} className="h-11 w-full rounded-lg border border-[rgba(66,87,138,0.18)] bg-[#f8f8f8] px-3.5 text-sm text-[#15191e] tabular-nums transition-colors focus:border-[#006ef5] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#006ef5]" />
              </div>
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-medium text-[#60646c]">Note (optional)</label>
            <textarea rows={2} placeholder="Preferred callback time or question" value={message} onChange={(e) => setMessage(e.target.value)} className="w-full rounded-lg border border-[rgba(66,87,138,0.18)] bg-[#f8f8f8] p-3.5 text-sm text-[#15191e] transition-colors focus:border-[#006ef5] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#006ef5]" />
          </div>

          <OriginButton
            loading={busy}
            type="submit"
            className={`h-11 w-full rounded-[10px] px-6 text-sm font-semibold sm:w-auto ${ORIGIN_BTN_SIGNAL}`}
          >
            {busy ? "Submitting..." : "Submit enquiry"}
            <ArrowRight className="h-4 w-4" />
          </OriginButton>
        </form>
      )}
    </ColorFillCard>
  );
}
