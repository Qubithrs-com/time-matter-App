import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { OriginButton } from "@/components/ui/origin-button";
import { ColorFillCard } from "@/components/ui/color-fill-card";
import { AuthForm } from "@/components/ui/sign-in";
import { CARD_DARK_GLASS, CARD_SURFACE_LIGHT } from "@/lib/card-presets";
import {
  ORIGIN_BTN_BLOCK_CARD,
  ORIGIN_BTN_DARK_GHOST,
  ORIGIN_BTN_EMERALD,
  ORIGIN_BTN_OBSIDIAN,
  ORIGIN_BTN_SELECT_ACTIVE,
  ORIGIN_BTN_SELECT_IDLE,
  ORIGIN_BTN_SIGNAL,
} from "@/lib/button-presets";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { LOAN_PRODUCTS } from "@/lib/loan-products";
import { safeReadJson } from "@/lib/api";
import { estimateEligibility, formatInr } from "@/lib/financial-engine";
import type { LoanCategory, PublicUser } from "@/lib/types";

const SHOW_SANDBOX_LOGINS =
  import.meta.env.DEV || import.meta.env.VITE_ENABLE_SANDBOX_LOGIN === "true";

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
  const [params] = useSearchParams();
  const [email, setEmail] = useState(params.get("email") || "");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function authenticate(targetEmail: string, targetPassword: string) {
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/v1/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: targetEmail, password: targetPassword }),
      });
      const data = await safeReadJson<{ error?: string; user?: PublicUser }>(res);
      if (!res.ok || !data.user) throw new Error(data.error || "Login failed.");
      const role = data.user.role;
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
    <div className="flex min-h-screen flex-col bg-transparent text-[#fcfcfd]">
      <SiteHeader />
      <main className="min-h-[calc(100dvh-66px)] flex-1">
        <section className="relative overflow-hidden border-b border-white/[0.08] bg-[#191a1d] py-10 text-white">
          <div className="relative mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            <h1 className="text-2xl font-semibold tracking-tight text-[#fcfcfd] sm:text-3xl">Sign in to Time Matter</h1>
            <p className="mt-1 text-sm text-[#8b8d98]">Access your Customer, Employee CRM, HR, or Administrator account.</p>
          </div>
        </section>

        <div className="mx-auto grid max-w-5xl grid-cols-1 gap-8 px-4 py-10 sm:px-6 lg:grid-cols-12 lg:items-start">
          <div className={SHOW_SANDBOX_LOGINS ? "lg:col-span-6" : "mx-auto w-full max-w-md lg:col-span-12"}>
            <AuthForm
              title="Sign in with email"
              description="Access your Customer, Employee CRM, HR, or Administrator account."
              email={email}
              onEmailChange={setEmail}
              password={password}
              onPasswordChange={setPassword}
              error={error}
              loading={busy}
              onEmailSubmit={({ email: submittedEmail, password: submittedPassword }) =>
                authenticate(submittedEmail, submittedPassword)
              }
              className="max-w-none"
            />
          </div>

          {SHOW_SANDBOX_LOGINS && (
            <ColorFillCard
              {...CARD_DARK_GLASS}
              className="rounded-[22px] p-6 sm:p-7 cursor-default select-text lg:col-span-6"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-[#ff6b18]">Sandbox accounts (non-production)</h2>
                <span className="rounded border border-white/10 bg-white/5 px-2 py-0.5 font-mono text-[10px] text-[#8b8d98]">RBAC DEMO</span>
              </div>
              <p className="mt-1.5 text-xs text-[#8b8d98]">
                Select a role to prefill credentials. Default password:{" "}
                <code className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[#ff6b18]">TimeMatter@2026</code>
              </p>
              <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {SANDBOX_ROLES.map((r) => (
                  <OriginButton
                    key={r.email}
                    type="button"
                    onClick={() => {
                      setEmail(r.email);
                      setPassword("TimeMatter@2026");
                      setError("");
                    }}
                    className={`rounded-lg px-3 py-2.5 ${ORIGIN_BTN_BLOCK_CARD} ${ORIGIN_BTN_DARK_GHOST}`}
                  >
                    <div className="w-full text-left">
                      <div className="text-sm font-medium">{r.label}</div>
                      <div className="text-xs opacity-70">{r.dest}</div>
                    </div>
                  </OriginButton>
                ))}
              </div>
            </ColorFillCard>
          )}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

export function RegisterPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState(params.get("email") || "");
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
      const data = await safeReadJson<{ error?: string }>(res);
      if (!res.ok) throw new Error(data.error || "Registration failed.");
      navigate("/portal");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to register.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-transparent text-[#fcfcfd]">
      <SiteHeader />
      <main className="mx-auto min-h-[calc(100dvh-66px)] w-full max-w-lg flex-1 px-4 py-10 sm:py-14">
        <ColorFillCard {...CARD_SURFACE_LIGHT} className="p-6 sm:p-8 cursor-default select-text">
          <h1 className="text-2xl font-semibold tracking-tight text-[#fcfcfd]">Create customer account</h1>
          <p className="mt-1 text-sm text-[#8b8d98]">Apply online, upload documents securely, and track status.</p>
          <form onSubmit={onSubmit} className="mt-6 space-y-4">
            {error && <div className="rounded-xl border border-rose-500/35 bg-rose-500/15 px-3.5 py-2.5 text-xs font-medium text-rose-200">{error}</div>}
            <input required placeholder="Full legal name" value={fullName} onChange={(e) => setFullName(e.target.value)} className="h-11 w-full rounded-xl border border-white/15 bg-white/[0.04] px-3.5 text-sm text-[#fcfcfd] placeholder:text-[#6d7480] transition-colors focus:border-[#ff3d00] focus:bg-white/[0.07] focus:outline-none focus:ring-1 focus:ring-[#ff3d00]" />
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input required placeholder="10-digit mobile" value={mobileNumber} onChange={(e) => setMobileNumber(e.target.value)} className="h-11 rounded-xl border border-white/15 bg-white/[0.04] px-3.5 text-sm text-[#fcfcfd] placeholder:text-[#6d7480] transition-colors focus:border-[#ff3d00] focus:bg-white/[0.07] focus:outline-none focus:ring-1 focus:ring-[#ff3d00]" />
              <input required type="email" placeholder="Email address" value={email} onChange={(e) => setEmail(e.target.value)} className="h-11 rounded-xl border border-white/15 bg-white/[0.04] px-3.5 text-sm text-[#fcfcfd] placeholder:text-[#6d7480] transition-colors focus:border-[#ff3d00] focus:bg-white/[0.07] focus:outline-none focus:ring-1 focus:ring-[#ff3d00]" />
            </div>
            <input required minLength={8} type="password" placeholder="Password (min 8 chars)" value={password} onChange={(e) => setPassword(e.target.value)} className="h-11 w-full rounded-xl border border-white/15 bg-white/[0.04] px-3.5 text-sm text-[#fcfcfd] placeholder:text-[#6d7480] transition-colors focus:border-[#ff3d00] focus:bg-white/[0.07] focus:outline-none focus:ring-1 focus:ring-[#ff3d00]" />
            <label className="flex items-start gap-2.5 rounded-xl border border-white/12 bg-white/[0.04] p-3 text-xs text-[#8b8d98]">
              <input type="checkbox" checked={privacyConsent} onChange={(e) => setPrivacyConsent(e.target.checked)} className="mt-0.5 h-4 w-4 accent-[#ff3d00]" />
              <span>I consent to processing under the <Link to="/privacy" className="text-[#fcfcfd] underline hover:text-[#ff6b18]">Privacy Policy</Link> and <Link to="/terms" className="text-[#fcfcfd] underline hover:text-[#ff6b18]">Terms</Link>.</span>
            </label>
            <OriginButton
              loading={busy}
              type="submit"
              className={`h-11 w-full rounded-xl px-6 text-sm font-semibold ${ORIGIN_BTN_SIGNAL}`}
            >
              {busy ? "Creating account..." : "Register"}
            </OriginButton>
          </form>
        </ColorFillCard>
      </main>
      <SiteFooter />
    </div>
  );
}

export function ApplyPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const initCat = (params.get("category") as LoanCategory) || "PERSONAL";
  const prefillEmail = params.get("email") || "";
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
      .then((r) => (r.ok ? r.json() : { user: null }))
      .then((d) => setUser(d?.user || null))
      .catch(() => setUser(null))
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
      const data = await safeReadJson<{ error?: string; application?: { referenceNumber: string } }>(res);
      if (!res.ok || !data.application) throw new Error(data.error || "Unable to submit.");
      setRefNo(data.application.referenceNumber);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error submitting.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-transparent text-[#fcfcfd]">
      <SiteHeader />
      <main className="mx-auto min-h-[calc(100dvh-66px)] w-full max-w-3xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
        <h1 className="text-2xl font-semibold tracking-tight text-[#fcfcfd] sm:text-3xl">Apply for {product.name}</h1>

        <div className="mt-5 mb-6 grid grid-cols-4 gap-2">
          {["Product", "Financials", "Details", "Consent"].map((label, i) => (
            <div key={label} className="space-y-1">
              <div className={`h-1.5 rounded-full transition-colors ${step >= i + 1 ? "bg-[#ff3d00]" : "bg-white/20"}`} />
              <div className={`text-xs ${step >= i + 1 ? "font-medium text-[#fcfcfd]" : "text-[#b9bbc6]"}`}>{i + 1}. {label}</div>
            </div>
          ))}
        </div>

        {!checked ? (
          <ColorFillCard {...CARD_SURFACE_LIGHT} className="p-8 text-center text-sm text-[#8b8d98] cursor-default select-text">Checking session...</ColorFillCard>
        ) : !user ? (
          <AuthForm
            title="Sign in to apply"
            description="Authenticate with your Time Matter account to submit a consent-tracked loan application."
            defaultEmail={prefillEmail}
            registerHref={prefillEmail ? `/register?email=${encodeURIComponent(prefillEmail)}` : "/register"}
            onAuthSuccess={(loggedInUser) => setUser(loggedInUser)}
          />
        ) : refNo ? (
          <ColorFillCard {...CARD_SURFACE_LIGHT} borderColor="rgba(16,185,129,0.38)" fillBorderColor="#10b981" className="p-8 text-center cursor-default select-text">
            <h2 className="text-xl font-semibold text-[#fcfcfd]">Application recorded</h2>
            <p className="mt-2 text-sm text-[#8b8d98]">Reference number: <strong className="font-mono text-[#fcfcfd]">{refNo}</strong></p>
            <OriginButton
              type="button"
              onClick={() => navigate("/portal")}
              className={`mt-6 h-10 rounded-xl px-6 text-sm font-semibold ${ORIGIN_BTN_SIGNAL}`}
            >
              Open customer portal
            </OriginButton>
          </ColorFillCard>
        ) : (
          <ColorFillCard {...CARD_SURFACE_LIGHT} className="p-5 sm:p-7 cursor-default select-text">
            {error && <div className="mb-4 rounded-xl border border-rose-500/35 bg-rose-500/15 px-3.5 py-2.5 text-xs font-medium text-rose-200">{error}</div>}

            {step === 1 && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {LOAN_PRODUCTS.map((p) => (
                    <OriginButton
                      key={p.id}
                      type="button"
                      onClick={() => setLoanCategory(p.category)}
                      className={`rounded-xl p-3.5 ${ORIGIN_BTN_BLOCK_CARD} ${
                        loanCategory === p.category ? ORIGIN_BTN_SELECT_ACTIVE : ORIGIN_BTN_SELECT_IDLE
                      }`}
                    >
                      <div className="w-full text-left">
                        <div className="text-sm font-semibold">{p.name}</div>
                        <div className="text-xs opacity-75 line-clamp-1">{p.tagline}</div>
                      </div>
                    </OriginButton>
                  ))}
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-[#d1d5db]">Requested amount (₹)</label>
                    <input type="number" min={10000} value={amount} onChange={(e) => setAmount(Number(e.target.value))} className="h-11 w-full rounded-xl border border-white/15 bg-white/[0.04] px-3.5 text-sm text-[#fcfcfd] tabular-nums transition-colors focus:border-[#ff3d00] focus:bg-white/[0.07] focus:outline-none focus:ring-1 focus:ring-[#ff3d00]" />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-[#d1d5db]">Tenure (months)</label>
                    <input type="number" min={6} max={product.maxTenureMonths} value={tenure} onChange={(e) => setTenure(Number(e.target.value))} className="h-11 w-full rounded-xl border border-white/15 bg-white/[0.04] px-3.5 text-sm text-[#fcfcfd] tabular-nums transition-colors focus:border-[#ff3d00] focus:bg-white/[0.07] focus:outline-none focus:ring-1 focus:ring-[#ff3d00]" />
                  </div>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-4">
                <select value={employmentType} onChange={(e) => setEmploymentType(e.target.value as "SALARIED" | "SELF_EMPLOYED_PROFESSIONAL" | "SELF_EMPLOYED_BUSINESS")} className="h-11 w-full rounded-xl border border-white/15 bg-white/[0.04] px-3 text-sm text-[#fcfcfd] transition-colors focus:border-[#ff3d00] focus:bg-white/[0.07] focus:outline-none focus:ring-1 focus:ring-[#ff3d00]">
                  <option value="SALARIED" className="bg-[#101218] text-[#fcfcfd]">Salaried</option>
                  <option value="SELF_EMPLOYED_PROFESSIONAL" className="bg-[#101218] text-[#fcfcfd]">Self-employed professional</option>
                  <option value="SELF_EMPLOYED_BUSINESS" className="bg-[#101218] text-[#fcfcfd]">Self-employed business</option>
                </select>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <input type="number" placeholder="Net monthly income (₹)" value={income} onChange={(e) => setIncome(Number(e.target.value))} className="h-11 rounded-xl border border-white/15 bg-white/[0.04] px-3.5 text-sm text-[#fcfcfd] placeholder:text-[#6d7480] tabular-nums transition-colors focus:border-[#ff3d00] focus:bg-white/[0.07] focus:outline-none focus:ring-1 focus:ring-[#ff3d00]" />
                  <input type="number" placeholder="Existing EMIs (₹)" value={existingEmi} onChange={(e) => setExistingEmi(Number(e.target.value))} className="h-11 rounded-xl border border-white/15 bg-white/[0.04] px-3.5 text-sm text-[#fcfcfd] placeholder:text-[#6d7480] tabular-nums transition-colors focus:border-[#ff3d00] focus:bg-white/[0.07] focus:outline-none focus:ring-1 focus:ring-[#ff3d00]" />
                </div>
                <div className="rounded-xl border border-white/12 bg-white/[0.04] p-4 text-xs text-[#8b8d98] tabular-nums">
                  Indicative eligibility ({est.policyVersion}): <strong className="text-[#fcfcfd]">{formatInr(est.estimatedEligibleAmount)}</strong> — Estimated EMI: <strong className="text-[#ff6b18]">{formatInr(est.estimatedEmiAtEligible)}</strong>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-3">
                <input placeholder="Employer or business name" value={details.entityName || ""} onChange={(e) => setDetails({ ...details, entityName: e.target.value })} className="h-11 w-full rounded-xl border border-white/15 bg-white/[0.04] px-3.5 text-sm text-[#fcfcfd] placeholder:text-[#6d7480] transition-colors focus:border-[#ff3d00] focus:bg-white/[0.07] focus:outline-none focus:ring-1 focus:ring-[#ff3d00]" />
                <input placeholder="City / property or vehicle location (if applicable)" value={details.location || ""} onChange={(e) => setDetails({ ...details, location: e.target.value })} className="h-11 w-full rounded-xl border border-white/15 bg-white/[0.04] px-3.5 text-sm text-[#fcfcfd] placeholder:text-[#6d7480] transition-colors focus:border-[#ff3d00] focus:bg-white/[0.07] focus:outline-none focus:ring-1 focus:ring-[#ff3d00]" />
                <input placeholder="Additional notes (optional)" value={details.notes || ""} onChange={(e) => setDetails({ ...details, notes: e.target.value })} className="h-11 w-full rounded-xl border border-white/15 bg-white/[0.04] px-3.5 text-sm text-[#fcfcfd] placeholder:text-[#6d7480] transition-colors focus:border-[#ff3d00] focus:bg-white/[0.07] focus:outline-none focus:ring-1 focus:ring-[#ff3d00]" />
              </div>
            )}

            {step === 4 && (
              <div className="space-y-4">
                <div className="space-y-1.5 rounded-xl border border-white/12 bg-white/[0.04] p-4 text-sm tabular-nums">
                  <div className="flex justify-between"><span className="text-[#8b8d98]">Product</span><span className="font-medium text-[#fcfcfd]">{product.name}</span></div>
                  <div className="flex justify-between"><span className="text-[#8b8d98]">Requested amount</span><span className="font-medium text-[#fcfcfd]">{formatInr(amount)}</span></div>
                  <div className="flex justify-between"><span className="text-[#8b8d98]">Tenure</span><span className="font-medium text-[#fcfcfd]">{tenure} months</span></div>
                  <div className="flex justify-between"><span className="text-[#8b8d98]">Indicative estimate</span><span className="font-medium text-[#ff6b18]">{formatInr(est.estimatedEligibleAmount)}</span></div>
                </div>
                <label className="flex items-start gap-2.5 rounded-xl border border-white/12 bg-white/[0.03] p-3 text-xs text-[#8b8d98]">
                  <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5 h-4 w-4 accent-[#ff3d00]" />
                  <span>I consent to Time Matter processing this application and sharing details only with authorized regulated lenders. I understand estimates are not approvals.</span>
                </label>
              </div>
            )}

            <div className="mt-7 flex flex-col-reverse gap-2.5 border-t border-white/12 pt-5 sm:flex-row sm:justify-between">
              <OriginButton
                type="button"
                onClick={() => setStep((s) => Math.max(1, s - 1))}
                disabled={step === 1}
                className={`h-10 rounded-xl px-4 text-sm font-medium ${ORIGIN_BTN_DARK_GHOST}`}
              >
                Back
              </OriginButton>
              <div className="flex gap-2">
                {step === 4 ? (
                  <>
                    <OriginButton
                      type="button"
                      disabled={busy}
                      onClick={() => submit(true)}
                      className={`h-10 rounded-xl px-4 text-sm font-medium ${ORIGIN_BTN_DARK_GHOST}`}
                    >
                      Save draft
                    </OriginButton>
                    <OriginButton
                      type="button"
                      loading={busy}
                      disabled={!consent}
                      onClick={() => submit(false)}
                      className={`h-10 rounded-lg px-5 text-sm font-medium ${ORIGIN_BTN_EMERALD}`}
                    >
                      {busy ? "Submitting..." : "Submit application"}
                    </OriginButton>
                  </>
                ) : (
                  <OriginButton
                    type="button"
                    onClick={() => {
                      setError("");
                      if (step === 1) {
                        if (!Number.isFinite(amount) || amount < product.minAmountInr || amount > product.maxAmountInr) {
                          setError(`Enter a loan amount between ${formatInr(product.minAmountInr)} and ${formatInr(product.maxAmountInr)}.`);
                          return;
                        }
                        if (!Number.isInteger(tenure) || tenure < product.minTenureMonths || tenure > product.maxTenureMonths) {
                          setError(`Enter a tenure between ${product.minTenureMonths} and ${product.maxTenureMonths} months.`);
                          return;
                        }
                      } else if (step === 2) {
                        if (!Number.isFinite(income) || income <= 0) {
                          setError("Enter a positive net monthly income to continue.");
                          return;
                        }
                        if (!Number.isFinite(existingEmi) || existingEmi < 0) {
                          setError("Existing EMIs cannot be negative.");
                          return;
                        }
                      }
                      setStep((s) => Math.min(4, s + 1));
                    }}
                    className={`h-10 rounded-lg px-5 text-sm font-semibold ${ORIGIN_BTN_SIGNAL}`}
                  >
                    Continue
                  </OriginButton>
                )}
              </div>
            </div>
          </ColorFillCard>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
