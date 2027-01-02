"use client";

import React, { useId, useState } from "react";
import { ArrowRight, CheckCircle2, IndianRupee, Mail, Phone, User } from "lucide-react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { OriginButton } from "@/components/ui/origin-button";
import { ORIGIN_BTN_DARK_GHOST, ORIGIN_BTN_SIGNAL } from "@/lib/button-presets";
import { safeReadJson } from "@/lib/api";
import { LOAN_PRODUCTS } from "@/lib/loan-products";

const FROSTED_SELECT_CLASS =
  "flex h-11 w-full rounded-xl border border-white/15 bg-white/[0.04] px-3 text-sm text-[#fcfcfd] transition-colors focus-visible:border-[#ff3d00] focus-visible:bg-white/[0.07] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#ff3d00]";

const FROSTED_OPTION_CLASS = "bg-[#101218] text-[#fcfcfd]";

export function QuickEnquiryForm({
  serviceType = "LOAN_QUICK_LEAD",
  title = "Quick enquiry",
  subtitle = "Leave basic details for a callback. For full processing, use the online application.",
}: {
  serviceType?: "LOAN_QUICK_LEAD" | "INSURANCE" | "CREDIT_CARD";
  title?: string;
  subtitle?: string;
}) {
  const formId = useId();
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
      const data = await safeReadJson<{ error?: string; enquiry?: { id: string } }>(res);
      if (!res.ok || !data.enquiry) throw new Error(data.error || "Unable to submit enquiry.");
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
    <Card className="rounded-[22px]">
      <CardHeader className="p-6 pb-4 sm:px-7 sm:pt-7">
        <div className="space-y-1.5">
          <CardTitle className="text-[22px] font-semibold tracking-tight text-[#fcfcfd] sm:text-2xl">
            {title}
          </CardTitle>
          <CardDescription className="text-sm leading-relaxed text-[#8b8d98]">
            {subtitle}
          </CardDescription>
        </div>
      </CardHeader>

      <div className="mx-6 border-t border-white/12 sm:mx-7" />

      <CardContent className="p-6 pt-5 sm:p-7 sm:pt-6">
        {refId ? (
          <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/12 p-5 text-sm text-emerald-200">
            <div className="flex items-center gap-2 font-semibold text-emerald-100">
              <CheckCircle2 className="h-5 w-5 text-emerald-400" />
              Enquiry recorded
            </div>
            <p className="mt-1.5 text-xs text-emerald-200/90">
              Reference:{" "}
              <code className="rounded bg-black/40 px-2 py-0.5 font-mono font-medium text-white">
                {refId}
              </code>
            </p>
            <OriginButton
              type="button"
              onClick={() => setRefId("")}
              className={`mt-4 h-9 rounded-xl px-4 text-xs font-semibold ${ORIGIN_BTN_DARK_GHOST}`}
            >
              Submit another enquiry
            </OriginButton>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="space-y-4">
            {error && (
              <div className="rounded-xl border border-rose-500/35 bg-rose-500/15 px-3.5 py-2.5 text-xs font-medium text-rose-200">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor={`${formId}-name`} className="text-xs font-medium text-[#d1d5db]">
                  Full name
                </Label>
                <div className="relative">
                  <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8b8d98]" />
                  <Input
                    id={`${formId}-name`}
                    required
                    placeholder="As per ID"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor={`${formId}-phone`} className="text-xs font-medium text-[#d1d5db]">
                  Mobile number
                </Label>
                <div className="relative">
                  <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8b8d98]" />
                  <Input
                    id={`${formId}-phone`}
                    required
                    placeholder="10-digit mobile"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor={`${formId}-email`} className="text-xs font-medium text-[#d1d5db]">
                  Email
                </Label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8b8d98]" />
                  <Input
                    id={`${formId}-email`}
                    required
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor={`${formId}-age`} className="text-xs font-medium text-[#d1d5db]">
                  Age
                </Label>
                <Input
                  id={`${formId}-age`}
                  type="number"
                  min={18}
                  max={80}
                  placeholder="Optional"
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor={`${formId}-gender`} className="text-xs font-medium text-[#d1d5db]">
                  Gender
                </Label>
                <select
                  id={`${formId}-gender`}
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className={FROSTED_SELECT_CLASS}
                >
                  <option value="" className={FROSTED_OPTION_CLASS}>Optional</option>
                  <option value="Male" className={FROSTED_OPTION_CLASS}>Male</option>
                  <option value="Female" className={FROSTED_OPTION_CLASS}>Female</option>
                  <option value="Other" className={FROSTED_OPTION_CLASS}>Other</option>
                </select>
              </div>
            </div>

            {serviceType === "LOAN_QUICK_LEAD" && (
              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
                <div className="space-y-2">
                  <Label htmlFor={`${formId}-salary`} className="text-xs font-medium text-[#d1d5db]">
                    Monthly salary (₹)
                  </Label>
                  <div className="relative">
                    <IndianRupee className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8b8d98]" />
                    <Input
                      id={`${formId}-salary`}
                      type="number"
                      min={0}
                      placeholder="e.g. 75000"
                      value={monthlySalary}
                      onChange={(e) => setMonthlySalary(e.target.value)}
                      className="pl-10 tabular-nums"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor={`${formId}-product`} className="text-xs font-medium text-[#d1d5db]">
                    Loan product
                  </Label>
                  <select
                    id={`${formId}-product`}
                    value={loanCategory}
                    onChange={(e) => setLoanCategory(e.target.value)}
                    className={FROSTED_SELECT_CLASS}
                  >
                    {LOAN_PRODUCTS.map((p) => (
                      <option key={p.id} value={p.category} className={FROSTED_OPTION_CLASS}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor={`${formId}-amount`} className="text-xs font-medium text-[#d1d5db]">
                    Approx amount (₹)
                  </Label>
                  <div className="relative">
                    <IndianRupee className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8b8d98]" />
                    <Input
                      id={`${formId}-amount`}
                      type="number"
                      min={0}
                      placeholder="e.g. 500000"
                      value={approxAmount}
                      onChange={(e) => setApproxAmount(e.target.value)}
                      className="pl-10 tabular-nums"
                    />
                  </div>
                </div>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor={`${formId}-note`} className="text-xs font-medium text-[#d1d5db]">
                Note (optional)
              </Label>
              <textarea
                id={`${formId}-note`}
                rows={2}
                placeholder="Preferred callback time or question"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-white/[0.04] p-3.5 text-sm text-[#fcfcfd] placeholder:text-[#6d7480] transition-colors focus-visible:border-[#ff3d00] focus-visible:bg-white/[0.07] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#ff3d00]"
              />
            </div>

            <OriginButton
              loading={busy}
              type="submit"
              className={`h-11 w-full rounded-xl px-6 text-sm font-semibold sm:w-auto ${ORIGIN_BTN_SIGNAL}`}
            >
              {busy ? "Submitting..." : "Submit enquiry"}
              <ArrowRight className="h-4 w-4" />
            </OriginButton>
          </form>
        )}
      </CardContent>
    </Card>
  );
}
