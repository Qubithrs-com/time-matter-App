import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { LOAN_PRODUCTS } from "@/lib/loan-products";
import { estimateEligibility, formatInr } from "@/lib/financial-engine";
import type { LoanCategory, PublicUser } from "@/lib/types";

const SANDBOX_ROLES = [
  { label: "Customer", email: "customer@timematter.local", dest: "Customer portal" },
  { label: "Loan agent A", email: "agent.a@timematter.local", dest: "Employee CRM" },
  { label: "Loan agent B", email: "agent.b@timematter.local", dest: "IDOR isolation test" },
  { label: "Loan manager", email: "reviewer@timematter.local", dest: "Document review" },
  { label: "HR admin", email: "hr@timematter.local", dest: "HR recruitment" },
  { label: "Auditor", email: "auditor@timematter.local", dest: "Read-only audit" },
  { label: "Super admin", email: "admin@timematter.local", dest: "Admin centre" },
];

export function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/v1/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Login failed.");
      const role = data.user.role as string;
      if (role === "CUSTOMER") navigate("/portal");
      else if (role === "HR_ADMIN") navigate("/hr");
      else if (role === "SUPER_ADMIN" || role === "AUDITOR") navigate("/admin");
      else navigate("/employee");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to sign in.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">
        <section className="relative overflow-hidden bg-obsidian py-10 text-white">
          <div className="pointer-events-none absolute -top-20 right-0 h-64 w-64 rounded-full bg-[#e5c158]/10 blur-3xl" />
          <div className="relative mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            <span className="inline-flex rounded-full border border-[#e5c158]/30 bg-white/5 px-3 py-1 font-mono text-[11px] text-[#e5c158]">
              IDENTITY & ACCESS
            </span>
            <h1 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">Sign in to Time Matter</h1>
            <p className="mt-1 text-sm text-zinc-400">Access your Customer, Employee CRM, HR, or Administrator account.</p>
          </div>
        </section>

        <div className="mx-auto grid max-w-5xl grid-cols-1 gap-8 px-4 py-10 sm:px-6 lg:grid-cols-12 lg:items-start">
          <div className="rounded-2xl border border-line bg-white p-6 shadow-sm sm:p-8 lg:col-span-6">
            <h2 className="text-lg font-semibold tracking-tight text-ink">Account credentials</h2>
            <form onSubmit={onSubmit} className="mt-5 space-y-4">
              {error && <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800">{error}</div>}
              <div>
                <label className="mb-1 block text-xs font-medium text-muted">Email address</label>
                <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="h-11 w-full rounded-lg border border-line bg-surface px-3 text-sm transition-colors focus:border-[#e5c158] focus:bg-white focus:outline-none" />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-muted">Password</label>
                <input required type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="h-11 w-full rounded-lg border border-line bg-surface px-3 text-sm transition-colors focus:border-[#e5c158] focus:bg-white focus:outline-none" />
              </div>
              <button disabled={busy} type="submit" className="h-11 w-full rounded-lg bg-obsidian text-sm font-semibold text-[#e5c158] transition-colors hover:bg-[#171a24] disabled:opacity-60">
                {busy ? "Signing in..." : "Sign in"}
              </button>
            </form>
            <p className="mt-5 text-center text-sm text-muted">
              New customer? <Link to="/register" className="font-semibold text-brand-700 underline">Create an account</Link>
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-obsidian p-6 text-white shadow-sm lg:col-span-6">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-[#e5c158]">Sandbox accounts (non-production)</h2>
              <span className="rounded border border-white/10 bg-white/5 px-2 py-0.5 font-mono text-[10px] text-zinc-400">RBAC DEMO</span>
            </div>
            <p className="mt-1.5 text-xs text-zinc-400">
              Select a role to prefill credentials. Default password:{" "}
              <code className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[#e5c158]">TimeMatter@2026</code>
            </p>
            <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {SANDBOX_ROLES.map((r) => (
                <button
                  key={r.email}
                  type="button"
                  onClick={() => {
                    setEmail(r.email);
                    setPassword("TimeMatter@2026");
                    setError("");
                  }}
                  className="rounded-lg border border-white/10 bg-white/5 px-3 py-2.5 text-left transition-colors hover:border-[#e5c158]/50 hover:bg-white/10"
                >
                  <div className="text-sm font-medium text-white">{r.label}</div>
                  <div className="text-xs text-zinc-400">{r.dest}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

export function RegisterPage() {
  const navigate = useNavigate();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [mobileNumber, setMobileNumber] = useState("");
  const [password, setPassword] = useState("");
  const [privacyConsent, setPrivacyConsent] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/v1/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName, email, mobileNumber, password, privacyConsent }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Registration failed.");
      navigate("/portal");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to register.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="mx-auto max-w-lg flex-1 px-4 py-10 sm:py-14">
        <div className="rounded-2xl border border-line bg-white p-6 sm:p-8">
          <h1 className="text-2xl font-semibold tracking-tight text-ink">Create customer account</h1>
          <p className="mt-1 text-sm text-muted">Apply online, upload documents securely, and track status.</p>
          <form onSubmit={onSubmit} className="mt-6 space-y-4">
            {error && <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800">{error}</div>}
            <input required placeholder="Full legal name" value={fullName} onChange={(e) => setFullName(e.target.value)} className="h-11 w-full rounded-lg border border-line bg-surface px-3 text-sm focus:bg-white" />
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input required placeholder="10-digit mobile" value={mobileNumber} onChange={(e) => setMobileNumber(e.target.value)} className="h-11 rounded-lg border border-line bg-surface px-3 text-sm focus:bg-white" />
              <input required type="email" placeholder="Email address" value={email} onChange={(e) => setEmail(e.target.value)} className="h-11 rounded-lg border border-line bg-surface px-3 text-sm focus:bg-white" />
            </div>
            <input required minLength={8} type="password" placeholder="Password (min 8 chars)" value={password} onChange={(e) => setPassword(e.target.value)} className="h-11 w-full rounded-lg border border-line bg-surface px-3 text-sm focus:bg-white" />
            <label className="flex items-start gap-2.5 rounded-lg border border-line bg-surface p-3 text-xs text-muted">
              <input type="checkbox" checked={privacyConsent} onChange={(e) => setPrivacyConsent(e.target.checked)} className="mt-0.5 h-4 w-4 accent-obsidian" />
              <span>I consent to processing under the <Link to="/privacy" className="underline">Privacy Policy</Link> and <Link to="/terms" className="underline">Terms</Link>.</span>
            </label>
            <button disabled={busy} type="submit" className="h-11 w-full rounded-lg bg-obsidian text-sm font-semibold text-[#e5c158] transition-colors hover:bg-[#171a24] disabled:opacity-60">
              {busy ? "Creating account..." : "Register"}
            </button>
          </form>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

export function ApplyPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const initCat = (params.get("category") as LoanCategory) || "PERSONAL";
  const [user, setUser] = useState<PublicUser | null>(null);
  const [checked, setChecked] = useState(false);

  const [step, setStep] = useState(1);
  const [loanCategory, setLoanCategory] = useState<LoanCategory>(
    LOAN_PRODUCTS.some((p) => p.category === initCat) ? initCat : "PERSONAL"
  );
  const [amount, setAmount] = useState(Number(params.get("amount")) || 500000);
  const [tenure, setTenure] = useState(Number(params.get("tenure")) || 60);
  const [employmentType, setEmploymentType] = useState<
    "SALARIED" | "SELF_EMPLOYED_PROFESSIONAL" | "SELF_EMPLOYED_BUSINESS"
  >("SALARIED");
  const [income, setIncome] = useState(75000);
  const [existingEmi, setExistingEmi] = useState(0);
  const [details, setDetails] = useState<Record<string, string>>({});
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [refNo, setRefNo] = useState("");

  useEffect(() => {
    fetch("/api/v1/auth/me")
      .then((r) => r.json())
      .then((d) => setUser(d.user || null))
      .finally(() => setChecked(true));
  }, []);

  const product = useMemo(
    () => LOAN_PRODUCTS.find((p) => p.category === loanCategory) || LOAN_PRODUCTS[0],
    [loanCategory]
  );

  const est = useMemo(
    () =>
      estimateEligibility({
        loanCategory,
        netMonthlyIncome: income,
        existingMonthlyEmis: existingEmi,
        annualInterestRatePct: product.defaultRate,
        tenureMonths: tenure,
        employmentType,
        requestedAmountInr: amount,
      }),
    [loanCategory, income, existingEmi, product.defaultRate, tenure, employmentType, amount]
  );

  async function submit(saveAsDraft: boolean) {
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/v1/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          loanCategory,
          requestedAmountInr: amount,
          requestedTenureMonths: tenure,
          monthlyIncomeInr: income,
          existingEmiInr: existingEmi,
          employmentType,
          categoryDetails: details,
          saveAsDraft,
          consentGranted: consent,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Unable to submit.");
      setRefNo(data.application.referenceNumber);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error submitting.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="mx-auto max-w-3xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
        <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">Apply for {product.name}</h1>

        <div className="mt-5 mb-6 grid grid-cols-4 gap-2">
          {["Product", "Financials", "Details", "Consent"].map((label, i) => (
            <div key={label} className="space-y-1">
              <div className={`h-1.5 rounded-full transition-colors ${step >= i + 1 ? "bg-[#e5c158]" : "bg-line"}`} />
              <div className={`text-xs ${step >= i + 1 ? "font-medium text-ink" : "text-muted"}`}>{i + 1}. {label}</div>
            </div>
          ))}
        </div>

        {!checked ? (
          <div className="rounded-xl border border-line bg-white p-8 text-center text-sm text-muted">Checking session...</div>
        ) : !user ? (
          <div className="rounded-xl border border-line bg-white p-8 text-center">
            <p className="text-sm text-muted">Sign in or register to submit a consent-tracked loan application.</p>
            <div className="mt-5 flex justify-center gap-3">
              <Link to="/login" className="inline-flex h-10 items-center rounded-lg bg-obsidian px-5 text-sm font-medium text-white">Sign in</Link>
              <Link to="/register" className="inline-flex h-10 items-center rounded-lg border border-line px-5 text-sm font-medium text-ink">Register</Link>
            </div>
          </div>
        ) : refNo ? (
          <div className="rounded-xl border border-emerald-200 bg-white p-8 text-center">
            <h2 className="text-xl font-semibold text-ink">Application recorded</h2>
            <p className="mt-2 text-sm text-muted">Reference number: <strong className="font-mono text-ink">{refNo}</strong></p>
            <button type="button" onClick={() => navigate("/portal")} className="mt-6 h-10 rounded-lg bg-obsidian px-6 text-sm font-medium text-white">
              Open customer portal
            </button>
          </div>
        ) : (
          <div className="rounded-2xl border border-line bg-white p-5 sm:p-7">
            {error && <div className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800">{error}</div>}

            {step === 1 && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {LOAN_PRODUCTS.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setLoanCategory(p.category)}
                      className={`rounded-xl border p-3.5 text-left transition-colors ${
                        loanCategory === p.category ? "border-[#e5c158] bg-brand-50/70 ring-1 ring-[#e5c158]" : "border-line hover:bg-surface"
                      }`}
                    >
                      <div className="text-sm font-semibold text-ink">{p.name}</div>
                      <div className="text-xs text-muted line-clamp-1">{p.tagline}</div>
                    </button>
                  ))}
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs text-muted">Requested amount (₹)</label>
                    <input type="number" min={10000} value={amount} onChange={(e) => setAmount(Number(e.target.value))} className="h-11 w-full rounded-lg border border-line bg-surface px-3 text-sm tabular-nums focus:bg-white" />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs text-muted">Tenure (months)</label>
                    <input type="number" min={6} max={product.maxTenureMonths} value={tenure} onChange={(e) => setTenure(Number(e.target.value))} className="h-11 w-full rounded-lg border border-line bg-surface px-3 text-sm tabular-nums focus:bg-white" />
                  </div>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-4">
                <select value={employmentType} onChange={(e) => setEmploymentType(e.target.value as "SALARIED" | "SELF_EMPLOYED_PROFESSIONAL" | "SELF_EMPLOYED_BUSINESS")} className="h-11 w-full rounded-lg border border-line bg-surface px-3 text-sm focus:bg-white">
                  <option value="SALARIED">Salaried</option>
                  <option value="SELF_EMPLOYED_PROFESSIONAL">Self-employed professional</option>
                  <option value="SELF_EMPLOYED_BUSINESS">Self-employed business</option>
                </select>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <input type="number" placeholder="Net monthly income (₹)" value={income} onChange={(e) => setIncome(Number(e.target.value))} className="h-11 rounded-lg border border-line bg-surface px-3 text-sm tabular-nums focus:bg-white" />
                  <input type="number" placeholder="Existing EMIs (₹)" value={existingEmi} onChange={(e) => setExistingEmi(Number(e.target.value))} className="h-11 rounded-lg border border-line bg-surface px-3 text-sm tabular-nums focus:bg-white" />
                </div>
                <div className="rounded-xl bg-surface p-4 text-xs text-muted tabular-nums">
                  Indicative eligibility ({est.policyVersion}): <strong className="text-ink">{formatInr(est.estimatedEligibleAmount)}</strong> — Estimated EMI: <strong>{formatInr(est.estimatedEmiAtEligible)}</strong>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-3">
                <input placeholder="Employer or business name" value={details.entityName || ""} onChange={(e) => setDetails({ ...details, entityName: e.target.value })} className="h-11 w-full rounded-lg border border-line bg-surface px-3 text-sm focus:bg-white" />
                <input placeholder="City / property or vehicle location (if applicable)" value={details.location || ""} onChange={(e) => setDetails({ ...details, location: e.target.value })} className="h-11 w-full rounded-lg border border-line bg-surface px-3 text-sm focus:bg-white" />
                <input placeholder="Additional notes (optional)" value={details.notes || ""} onChange={(e) => setDetails({ ...details, notes: e.target.value })} className="h-11 w-full rounded-lg border border-line bg-surface px-3 text-sm focus:bg-white" />
              </div>
            )}

            {step === 4 && (
              <div className="space-y-4">
                <div className="rounded-xl bg-surface p-4 text-sm space-y-1.5 tabular-nums">
                  <div className="flex justify-between"><span className="text-muted">Product</span><span className="font-medium">{product.name}</span></div>
                  <div className="flex justify-between"><span className="text-muted">Requested amount</span><span className="font-medium">{formatInr(amount)}</span></div>
                  <div className="flex justify-between"><span className="text-muted">Tenure</span><span className="font-medium">{tenure} months</span></div>
                  <div className="flex justify-between"><span className="text-muted">Indicative estimate</span><span className="font-medium text-trust-700">{formatInr(est.estimatedEligibleAmount)}</span></div>
                </div>
                <label className="flex items-start gap-2.5 rounded-lg border border-line p-3 text-xs text-muted">
                  <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5 h-4 w-4 accent-obsidian" />
                  <span>I consent to Time Matter processing this application and sharing details only with authorized regulated lenders. I understand estimates are not approvals.</span>
                </label>
              </div>
            )}

            <div className="mt-7 flex flex-col-reverse gap-2.5 border-t border-line pt-5 sm:flex-row sm:justify-between">
              <button type="button" onClick={() => setStep((s) => Math.max(1, s - 1))} disabled={step === 1} className="h-10 rounded-lg border border-line px-4 text-sm font-medium disabled:opacity-40">Back</button>
              <div className="flex gap-2">
                {step === 4 ? (
                  <>
                    <button type="button" disabled={busy} onClick={() => submit(true)} className="h-10 rounded-lg border border-line px-4 text-sm font-medium">Save draft</button>
                    <button type="button" disabled={busy || !consent} onClick={() => submit(false)} className="h-10 rounded-lg bg-trust-700 px-5 text-sm font-medium text-white disabled:opacity-50">{busy ? "Submitting..." : "Submit application"}</button>
                  </>
                ) : (
                  <button type="button" onClick={() => setStep((s) => Math.min(4, s + 1))} className="h-10 rounded-lg bg-obsidian px-5 text-sm font-semibold text-[#e5c158] transition-colors hover:bg-[#171a24]">Continue</button>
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
