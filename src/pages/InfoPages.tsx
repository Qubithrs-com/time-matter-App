import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { QuickEnquiryForm } from "@/components/QuickEnquiryForm";
import { COMPANY_INFO } from "@/lib/loan-products";
import type { JobPosition } from "@/lib/types";

export function AboutPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">
        <section className="relative overflow-hidden bg-obsidian py-12 text-white">
          <div className="pointer-events-none absolute -top-24 right-0 h-72 w-72 rounded-full bg-[#e5c158]/10 blur-3xl" />
          <div className="relative mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <span className="inline-flex rounded-full border border-[#e5c158]/30 bg-white/5 px-3 py-1 font-mono text-[11px] text-[#e5c158]">
              COMPANY PROFILE
            </span>
            <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">About {COMPANY_INFO.brandName}</h1>
            <p className="mt-3 text-sm leading-relaxed text-zinc-400 sm:text-base">
              Based in Vikhroli West, Mumbai, Time Matter Digital Finance supports individuals, SMEs, and corporates with structured digital loan applications, transparent repayment calculators, and advisor-assisted processing routed to regulated lenders.
            </p>
          </div>
        </section>
        <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="space-y-3 rounded-2xl border border-line bg-white p-6 text-sm text-ink shadow-sm">
            <div><span className="font-semibold text-ink">Office:</span> <span className="text-muted">{COMPANY_INFO.officeAddress}</span></div>
            <div><span className="font-semibold text-ink">Hours:</span> <span className="text-muted">{COMPANY_INFO.hours}</span></div>
            <div><span className="font-semibold text-ink">Phone:</span> <span className="font-mono text-muted">{COMPANY_INFO.phone}</span></div>
            <div><span className="font-semibold text-ink">Email:</span> <span className="text-muted">{COMPANY_INFO.email}</span></div>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

export function ContactPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">
        <section className="relative overflow-hidden bg-obsidian py-12 text-white">
          <div className="pointer-events-none absolute -top-24 right-0 h-72 w-72 rounded-full bg-[#e5c158]/10 blur-3xl" />
          <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <span className="inline-flex rounded-full border border-[#e5c158]/30 bg-white/5 px-3 py-1 font-mono text-[11px] text-[#e5c158]">
              MUMBAI DESK
            </span>
            <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">Contact and support</h1>
            <p className="mt-2 text-sm text-zinc-400">Reach our Mumbai desk for loan queries, corporate funding, or portal support.</p>
          </div>
        </section>
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="space-y-4 rounded-2xl border border-line bg-white p-6 text-sm shadow-sm lg:col-span-4">
              <div><div className="font-semibold text-ink">Phone</div><a href={COMPANY_INFO.phoneHref} className="font-mono text-muted hover:text-ink">{COMPANY_INFO.phone}</a></div>
              <div><div className="font-semibold text-ink">Email</div><a href={`mailto:${COMPANY_INFO.email}`} className="break-all text-muted hover:text-ink">{COMPANY_INFO.email}</a></div>
              <div><div className="font-semibold text-ink">Office address</div><p className="text-muted">{COMPANY_INFO.officeAddress}</p></div>
              <div><div className="font-semibold text-ink">Hours</div><p className="text-muted">{COMPANY_INFO.hours}</p></div>
            </div>
            <div className="lg:col-span-8">
              <QuickEnquiryForm />
            </div>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

export function HowItWorksPage() {
  const steps = [
    ["Select product", "Compare loan categories, indicative tenure bounds, and document checklists."],
    ["Quick enquiry or full application", "Use the quick lead form for a callback or complete the guided wizard online."],
    ["Independent customer consent", "Both self-service and advisor-assisted flows record versioned purpose-based consent."],
    ["Private document upload", "Files are validated, checksummed, and stored outside public URLs with 60-second signed access."],
    ["Advisor review and lender routing", "Assigned staff review completeness and track lender decisions through disbursement."],
  ];
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">
        <section className="relative overflow-hidden bg-obsidian py-12 text-white">
          <div className="pointer-events-none absolute -top-24 right-0 h-72 w-72 rounded-full bg-[#e5c158]/10 blur-3xl" />
          <div className="relative mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <span className="inline-flex rounded-full border border-[#e5c158]/30 bg-white/5 px-3 py-1 font-mono text-[11px] text-[#e5c158]">
              PROCESS ARCHITECTURE
            </span>
            <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">How it works</h1>
          </div>
        </section>
        <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="divide-y divide-line rounded-2xl border border-line bg-white shadow-sm">
            {steps.map(([title, desc], i) => (
              <div key={title} className="flex gap-4 p-5">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-obsidian font-mono text-xs font-semibold text-[#e5c158] tabular-nums">{i + 1}</div>
                <div>
                  <h2 className="text-base font-semibold text-ink">{title}</h2>
                  <p className="mt-1 text-sm text-muted">{desc}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-8">
            <Link to="/apply" className="inline-flex h-11 items-center rounded-lg bg-obsidian px-6 text-sm font-semibold text-[#e5c158] transition-colors hover:bg-[#171a24]">
              Start online application
            </Link>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

export function FaqsPage() {
  const faqs = [
    ["Is an EMI or eligibility estimate a guaranteed loan approval?", "No. Estimates are strictly indicative. Final loan approval, pricing, APR, and sanction come from the relevant regulated bank, NBFC, or HFC."],
    ["How is a Home Loan different from a Mortgage / Loan Against Property?", "A Home Loan finances buying or building a residence. Mortgage / LAP uses an existing owned property as collateral to raise funds for other lawful needs."],
    ["Do employees need my password or OTP to submit an assisted application?", "Never. Employees must never request passwords. Our assisted workflow records independent customer OTP consent before submission."],
    ["Are employee recruitment applications mixed with loan customer records?", "No. Careers applications submitted via Join Us are stored in a separate HR recruitment module and restricted resume vault accessible only to HR administrators."],
  ];
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="mx-auto max-w-4xl flex-1 px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <h1 className="text-3xl font-semibold tracking-tight text-ink">Frequently asked questions</h1>
        <div className="mt-8 divide-y divide-line rounded-2xl border border-line bg-white">
          {faqs.map(([q, a]) => (
            <div key={q} className="p-6">
              <h2 className="text-base font-semibold text-ink">{q}</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">{a}</p>
            </div>
          ))}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

export function GrievancePage() {
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [ticket, setTicket] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/v1/public/grievance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contactName, contactEmail, contactPhone, subject, description }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Unable to submit grievance.");
      setTicket(data.grievance.ticketNumber);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error submitting grievance.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="mx-auto max-w-3xl flex-1 px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <h1 className="text-3xl font-semibold tracking-tight text-ink">Grievance redressal</h1>
        <p className="mt-2 text-sm text-muted">Log complaints regarding processing, consent, privacy, or staff conduct.</p>
        <div className="mt-6 rounded-2xl border border-line bg-white p-6">
          {ticket ? (
            <div className="rounded-xl border border-emerald-200 bg-trust-50 p-4 text-sm text-trust-800">
              Grievance logged. Tracking ticket: <strong>{ticket}</strong>
            </div>
          ) : (
            <form onSubmit={onSubmit} className="space-y-4">
              {error && <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800">{error}</div>}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <input required placeholder="Full name" value={contactName} onChange={(e) => setContactName(e.target.value)} className="h-11 rounded-lg border border-line bg-surface px-3 text-sm focus:bg-white" />
                <input required placeholder="10-digit mobile" value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} className="h-11 rounded-lg border border-line bg-surface px-3 text-sm focus:bg-white" />
              </div>
              <input required type="email" placeholder="Email address" value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} className="h-11 w-full rounded-lg border border-line bg-surface px-3 text-sm focus:bg-white" />
              <input required placeholder="Subject" value={subject} onChange={(e) => setSubject(e.target.value)} className="h-11 w-full rounded-lg border border-line bg-surface px-3 text-sm focus:bg-white" />
              <textarea required rows={5} placeholder="Describe the issue clearly" value={description} onChange={(e) => setDescription(e.target.value)} className="w-full rounded-lg border border-line bg-surface p-3 text-sm focus:bg-white" />
              <button disabled={busy} type="submit" className="h-11 rounded-lg bg-obsidian px-6 text-sm font-medium text-white disabled:opacity-60">
                {busy ? "Submitting..." : "Submit grievance"}
              </button>
            </form>
          )}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

export function PrivacyPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="mx-auto max-w-4xl flex-1 px-4 py-12 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-semibold tracking-tight text-ink">Privacy policy</h1>
        <div className="mt-6 space-y-5 rounded-2xl border border-line bg-white p-6 text-sm leading-relaxed text-muted">
          <p>Designed around DPDP Act 2023, DPDP Rules 2025, and RBI Digital Lending Directions 2025 readiness.</p>
          <p>We collect only purpose-specific data with explicit consent. Raw Aadhaar numbers and biometrics are not stored as standard application database fields.</p>
          <p>Loan documents and HR recruitment resumes are stored in separate private vaults with role-restricted access and immutable audit logging.</p>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

export function TermsPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="mx-auto max-w-4xl flex-1 px-4 py-12 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-semibold tracking-tight text-ink">Terms and disclaimers</h1>
        <div className="mt-6 space-y-5 rounded-2xl border border-line bg-white p-6 text-sm leading-relaxed text-muted">
          <p>EMI and eligibility calculations are indicative estimates only and do not constitute loan approval, pricing, or sanction.</p>
          <p>Final lending decisions, APR disclosures, and sanction letters come strictly from regulated bank, NBFC, or HFC partners.</p>
          <p>Customers must never share passwords or authentication OTPs with employees.</p>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

export function JoinUsPage() {
  const [positions, setPositions] = useState<JobPosition[]>([]);
  const [selectedPosId, setSelectedPosId] = useState("");
  const [resume, setResume] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [appCode, setAppCode] = useState("");

  useEffect(() => {
    fetch("/api/v1/hr/jobs")
      .then((r) => r.json())
      .then((d) => {
        const list = d.positions || [];
        setPositions(list);
        if (list.length > 0) setSelectedPosId(list[0].id);
      });
  }, []);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const fd = new FormData(e.currentTarget);
      fd.set("positionId", selectedPosId);
      if (resume) fd.set("resume", resume);
      const res = await fetch("/api/v1/hr/applications", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Unable to submit application.");
      setAppCode(data.application.applicationCode);
      e.currentTarget.reset();
      setResume(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Submission failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="mx-auto max-w-6xl flex-1 px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <h1 className="text-3xl font-semibold tracking-tight text-ink">Join Time Matter Digital Finance</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted">
          Careers and employee recruitment are stored separately from loan customer records inside our restricted HR vault.
        </p>

        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-5">
            <h2 className="text-base font-semibold text-ink">Open positions</h2>
            {positions.map((pos) => (
              <button
                key={pos.id}
                type="button"
                onClick={() => setSelectedPosId(pos.id)}
                className={`w-full rounded-xl border p-4 text-left transition-colors ${
                  selectedPosId === pos.id ? "border-[#e5c158] bg-brand-50/70 ring-1 ring-[#e5c158]" : "border-line bg-white hover:bg-surface"
                }`}
              >
                <div className="text-sm font-semibold text-ink">{pos.title}</div>
                <div className="mt-1 text-xs text-muted">{pos.department} — {pos.location} ({pos.employmentType})</div>
                <p className="mt-2 text-xs leading-relaxed text-muted">{pos.summary}</p>
              </button>
            ))}
          </div>

          <div className="rounded-2xl border border-line bg-white p-6 shadow-sm lg:col-span-7">
            <h2 className="text-base font-semibold text-ink">Recruitment application form</h2>
            <p className="mt-1 text-xs text-muted">Privacy notice: Do not upload Aadhaar copies here.</p>

            {appCode ? (
              <div className="mt-6 rounded-xl border border-emerald-200 bg-trust-50 p-4 text-sm text-trust-800">
                Application submitted to HR. Tracking code: <strong>{appCode}</strong>
              </div>
            ) : (
              <form onSubmit={onSubmit} className="mt-5 space-y-3.5 text-sm">
                {error && <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-rose-800">{error}</div>}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <input required name="fullName" placeholder="Full name" className="h-11 rounded-lg border border-line bg-surface px-3 transition-colors focus:border-[#e5c158] focus:bg-white focus:outline-none" />
                  <input required name="personalEmail" type="email" placeholder="Personal email" className="h-11 rounded-lg border border-line bg-surface px-3 transition-colors focus:border-[#e5c158] focus:bg-white focus:outline-none" />
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <input required name="mobileNumber" placeholder="10-digit mobile number" className="h-11 rounded-lg border border-line bg-surface px-3 transition-colors focus:border-[#e5c158] focus:bg-white focus:outline-none" />
                  <input name="alternateMobile" placeholder="Alternate mobile (optional)" className="h-11 rounded-lg border border-line bg-surface px-3 transition-colors focus:border-[#e5c158] focus:bg-white focus:outline-none" />
                </div>
                <input required name="residentialAddress" placeholder="Residential address" className="h-11 w-full rounded-lg border border-line bg-surface px-3 transition-colors focus:border-[#e5c158] focus:bg-white focus:outline-none" />
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <input required name="highestQualification" placeholder="Highest qualification" className="h-11 rounded-lg border border-line bg-surface px-3 transition-colors focus:border-[#e5c158] focus:bg-white focus:outline-none" />
                  <input required name="workExperienceYears" placeholder="Work experience (e.g. 2 years)" className="h-11 rounded-lg border border-line bg-surface px-3 transition-colors focus:border-[#e5c158] focus:bg-white focus:outline-none" />
                </div>
                <div className="rounded-lg border border-dashed border-line bg-surface p-3">
                  <label className="block text-xs font-medium text-muted">Upload resume (PDF or Word, max 5 MB)</label>
                  <input type="file" accept=".pdf,.doc,.docx" onChange={(e) => setResume(e.target.files?.[0] || null)} className="mt-1.5 block w-full text-xs text-muted" />
                </div>
                <button disabled={busy} type="submit" className="h-11 w-full rounded-lg bg-obsidian px-6 text-sm font-semibold text-[#e5c158] transition-colors hover:bg-[#171a24] disabled:opacity-60 sm:w-auto">
                  {busy ? "Submitting..." : "Submit recruitment application"}
                </button>
              </form>
            )}
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
