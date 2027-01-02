import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { OriginButton } from "@/components/ui/origin-button";
import { ColorFillCard } from "@/components/ui/color-fill-card";
import { CARD_DARK_TO_LIGHT, CARD_SURFACE_LIGHT } from "@/lib/card-presets";
import {
  ORIGIN_BTN_BLOCK_CARD,
  ORIGIN_BTN_SELECT_ACTIVE,
  ORIGIN_BTN_SELECT_IDLE,
  ORIGIN_BTN_SIGNAL,
} from "@/lib/button-presets";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { QuickEnquiryForm } from "@/components/QuickEnquiryForm";
import { COMPANY_INFO } from "@/lib/loan-products";
import { safeReadJson } from "@/lib/api";
import type { JobPosition } from "@/lib/types";

export function AboutPage() {
  return (
    <div className="flex min-h-screen flex-col bg-transparent text-[#fcfcfd]">
      <SiteHeader />
      <main className="min-h-[calc(100dvh-66px)] flex-1">
        <section className="relative overflow-hidden border-b border-white/[0.08] bg-[#191a1d] py-12 text-white">
          <div className="relative mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <h1 className="text-3xl font-semibold tracking-tight text-[#fcfcfd] sm:text-4xl">About {COMPANY_INFO.brandName}</h1>
            <p className="mt-3 text-sm leading-relaxed text-[#b9bbc6] sm:text-base">
              Based in Vikhroli West, Mumbai, Time Matter Digital Finance supports individuals, SMEs, and corporates with structured digital loan applications, transparent repayment calculators, and advisor-assisted processing routed to regulated lenders.
            </p>
          </div>
        </section>
        <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
          <ColorFillCard {...CARD_DARK_TO_LIGHT} origin="bottom-left" className="rounded-[22px] p-6 text-sm">
            <div className="space-y-3">
              <div><span className="font-semibold">Company:</span> <span className="opacity-75">{COMPANY_INFO.brandName}</span></div>
              <div><span className="font-semibold">CIN:</span> <span className="font-mono opacity-75">{COMPANY_INFO.cin}</span></div>
              <div><span className="font-semibold">Office:</span> <span className="opacity-75">{COMPANY_INFO.officeAddress}</span></div>
              <div><span className="font-semibold">Typical processing:</span> <span className="opacity-75">{COMPANY_INFO.processingTime}</span></div>
              <div><span className="font-semibold">Phone:</span> <span className="font-mono opacity-75">{COMPANY_INFO.phone}</span></div>
              <div><span className="font-semibold">Email:</span> <span className="opacity-75">{COMPANY_INFO.email}</span></div>
              <div><span className="font-semibold">Website:</span> <a href={COMPANY_INFO.website} target="_blank" rel="noopener noreferrer" className="opacity-75 underline hover:text-[#ff6b18]">{COMPANY_INFO.website}</a></div>
            </div>
          </ColorFillCard>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

export function ContactPage() {
  return (
    <div className="flex min-h-screen flex-col bg-transparent text-[#fcfcfd]">
      <SiteHeader />
      <main className="min-h-[calc(100dvh-66px)] flex-1">
        <section className="relative overflow-hidden border-b border-white/[0.08] bg-[#191a1d] py-12 text-white">
          <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <h1 className="text-3xl font-semibold tracking-tight text-[#fcfcfd] sm:text-4xl">Contact and support</h1>
            <p className="mt-2 text-sm text-[#b9bbc6]">Reach our Mumbai desk for loan queries, corporate funding, or portal support.</p>
          </div>
        </section>
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <ColorFillCard {...CARD_DARK_TO_LIGHT} origin="bottom-left" className="rounded-[22px] p-6 text-sm lg:col-span-4">
              <div className="space-y-4">
                <div><div className="font-semibold">Phone</div><a href={COMPANY_INFO.phoneHref} className="font-mono opacity-75 hover:text-[#ff3d00]">{COMPANY_INFO.phone}</a></div>
                <div><div className="font-semibold">Email</div><a href={`mailto:${COMPANY_INFO.email}`} className="break-all opacity-75 hover:text-[#ff3d00]">{COMPANY_INFO.email}</a></div>
                <div><div className="font-semibold">Office address</div><p className="opacity-75">{COMPANY_INFO.officeAddress}</p></div>
                <div><div className="font-semibold">Hours</div><p className="opacity-75">{COMPANY_INFO.hours}</p></div>
              </div>
            </ColorFillCard>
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
  const navigate = useNavigate();
  const steps = [
    ["Select product", "Compare loan categories, indicative tenure bounds, and document checklists."],
    ["Quick enquiry or full application", "Use the quick lead form for a callback or complete the guided wizard online."],
    ["Independent customer consent", "Both self-service and advisor-assisted flows record versioned purpose-based consent."],
    ["Private document upload", "Files are validated, checksummed, and stored outside public URLs with 60-second signed access."],
    ["Advisor review and lender routing", "Assigned staff review completeness and track lender decisions through disbursement."],
  ];
  return (
    <div className="flex min-h-screen flex-col bg-transparent text-[#fcfcfd]">
      <SiteHeader />
      <main className="min-h-[calc(100dvh-66px)] flex-1">
        <section className="relative overflow-hidden border-b border-white/[0.08] bg-[#191a1d] py-12 text-white">
          <div className="relative mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <h1 className="text-3xl font-semibold tracking-tight text-[#fcfcfd] sm:text-4xl">How it works</h1>
          </div>
        </section>
        <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
          <ColorFillCard {...CARD_DARK_TO_LIGHT} origin="bottom-left" className="rounded-[22px] p-0">
            <div className="divide-y divide-current/10">
              {steps.map(([title, desc], i) => (
                <div key={title} className="flex gap-4 p-5">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#ff3d00]/15 font-mono text-xs font-semibold text-[#ff3d00] tabular-nums">{i + 1}</div>
                  <div>
                    <h2 className="text-base font-semibold">{title}</h2>
                    <p className="mt-1 text-sm opacity-75">{desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </ColorFillCard>
          <div className="mt-8">
            <OriginButton
              type="button"
              onClick={() => navigate("/apply")}
              className={`h-11 rounded-[10px] px-6 text-sm font-semibold ${ORIGIN_BTN_SIGNAL}`}
            >
              Start online application
            </OriginButton>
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
    <div className="flex min-h-screen flex-col bg-transparent text-[#fcfcfd]">
      <SiteHeader />
      <main className="mx-auto min-h-[calc(100dvh-66px)] w-full max-w-4xl flex-1 px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <h1 className="text-3xl font-semibold tracking-tight text-[#fcfcfd]">Frequently asked questions</h1>
        <ColorFillCard {...CARD_DARK_TO_LIGHT} origin="bottom-left" className="mt-8 rounded-[22px] p-0">
          <div className="divide-y divide-current/10">
            {faqs.map(([q, a]) => (
              <div key={q} className="p-6">
                <h2 className="text-base font-semibold">{q}</h2>
                <p className="mt-2 text-sm leading-relaxed opacity-75">{a}</p>
              </div>
            ))}
          </div>
        </ColorFillCard>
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
      const data = await safeReadJson<{ error?: string; grievance?: { ticketNumber: string } }>(res);
      if (!res.ok || !data.grievance) throw new Error(data.error || "Unable to submit grievance.");
      setTicket(data.grievance.ticketNumber);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error submitting grievance.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-transparent text-[#fcfcfd]">
      <SiteHeader />
      <main className="mx-auto min-h-[calc(100dvh-66px)] w-full max-w-3xl flex-1 px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <h1 className="text-3xl font-semibold tracking-tight text-[#fcfcfd]">Grievance redressal</h1>
        <p className="mt-2 text-sm text-[#c7cad4]">Log complaints regarding processing, consent, privacy, or staff conduct.</p>
        <ColorFillCard {...CARD_SURFACE_LIGHT} className="mt-6 p-6 sm:p-7 cursor-default select-text">
          {ticket ? (
            <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/12 p-4 text-sm text-emerald-200">
              Grievance logged. Tracking ticket: <strong className="text-white">{ticket}</strong>
            </div>
          ) : (
            <form onSubmit={onSubmit} className="space-y-4">
              {error && <div className="rounded-xl border border-rose-500/35 bg-rose-500/15 px-3.5 py-2.5 text-xs font-medium text-rose-200">{error}</div>}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <input required placeholder="Full name" value={contactName} onChange={(e) => setContactName(e.target.value)} className="h-11 rounded-xl border border-white/15 bg-white/[0.04] px-3.5 text-sm text-[#fcfcfd] placeholder:text-[#6d7480] transition-colors focus:border-[#ff3d00] focus:bg-white/[0.07] focus:outline-none focus:ring-1 focus:ring-[#ff3d00]" />
                <input required placeholder="10-digit mobile" value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} className="h-11 rounded-xl border border-white/15 bg-white/[0.04] px-3.5 text-sm text-[#fcfcfd] placeholder:text-[#6d7480] transition-colors focus:border-[#ff3d00] focus:bg-white/[0.07] focus:outline-none focus:ring-1 focus:ring-[#ff3d00]" />
              </div>
              <input required type="email" placeholder="Email address" value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} className="h-11 w-full rounded-xl border border-white/15 bg-white/[0.04] px-3.5 text-sm text-[#fcfcfd] placeholder:text-[#6d7480] transition-colors focus:border-[#ff3d00] focus:bg-white/[0.07] focus:outline-none focus:ring-1 focus:ring-[#ff3d00]" />
              <input required placeholder="Subject" value={subject} onChange={(e) => setSubject(e.target.value)} className="h-11 w-full rounded-xl border border-white/15 bg-white/[0.04] px-3.5 text-sm text-[#fcfcfd] placeholder:text-[#6d7480] transition-colors focus:border-[#ff3d00] focus:bg-white/[0.07] focus:outline-none focus:ring-1 focus:ring-[#ff3d00]" />
              <textarea required rows={5} placeholder="Describe the issue clearly" value={description} onChange={(e) => setDescription(e.target.value)} className="w-full rounded-xl border border-white/15 bg-white/[0.04] p-3.5 text-sm text-[#fcfcfd] placeholder:text-[#6d7480] transition-colors focus:border-[#ff3d00] focus:bg-white/[0.07] focus:outline-none focus:ring-1 focus:ring-[#ff3d00]" />
              <OriginButton
                loading={busy}
                type="submit"
                className={`h-11 rounded-xl px-6 text-sm font-semibold ${ORIGIN_BTN_SIGNAL}`}
              >
                {busy ? "Submitting..." : "Submit grievance"}
              </OriginButton>
            </form>
          )}
        </ColorFillCard>
      </main>
      <SiteFooter />
    </div>
  );
}

export function PrivacyPage() {
  return (
    <div className="flex min-h-screen flex-col bg-transparent text-[#fcfcfd]">
      <SiteHeader />
      <main className="mx-auto min-h-[calc(100dvh-66px)] w-full max-w-4xl flex-1 px-4 py-12 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-semibold tracking-tight text-[#fcfcfd]">Privacy policy</h1>
        <ColorFillCard {...CARD_DARK_TO_LIGHT} origin="bottom-left" className="mt-6 rounded-[22px] p-6 text-sm leading-relaxed">
          <div className="space-y-5 opacity-80">
            <p>Designed around DPDP Act 2023, DPDP Rules 2025, and RBI Digital Lending Directions 2025 readiness.</p>
            <p>We collect only purpose-specific data with explicit consent. Raw Aadhaar numbers and biometrics are not stored as standard application database fields.</p>
            <p>Loan documents and HR recruitment resumes are stored in separate private vaults with role-restricted access and immutable audit logging.</p>
          </div>
        </ColorFillCard>
      </main>
      <SiteFooter />
    </div>
  );
}

export function TermsPage() {
  return (
    <div className="flex min-h-screen flex-col bg-transparent text-[#fcfcfd]">
      <SiteHeader />
      <main className="mx-auto min-h-[calc(100dvh-66px)] w-full max-w-4xl flex-1 px-4 py-12 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-semibold tracking-tight text-[#fcfcfd]">Terms and disclaimers</h1>
        <ColorFillCard {...CARD_DARK_TO_LIGHT} origin="bottom-left" className="mt-6 rounded-[22px] p-6 text-sm leading-relaxed">
          <div className="space-y-5 opacity-80">
            <p>EMI and eligibility calculations are indicative estimates only and do not constitute loan approval, pricing, or sanction.</p>
            <p>Final lending decisions, APR disclosures, and sanction letters come strictly from regulated bank, NBFC, or HFC partners.</p>
            <p>Customers must never share passwords or authentication OTPs with employees.</p>
          </div>
        </ColorFillCard>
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
      .then((r) => (r.ok ? r.json() : { positions: [] }))
      .then((d) => {
        const list = d?.positions || [];
        setPositions(list);
        if (list.length > 0) setSelectedPosId(list[0].id);
      })
      .catch(() => setPositions([]));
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
      const data = await safeReadJson<{ error?: string; application?: { applicationCode: string } }>(res);
      if (!res.ok || !data.application) throw new Error(data.error || "Unable to submit application.");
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
    <div className="flex min-h-screen flex-col bg-transparent text-[#fcfcfd]">
      <SiteHeader />
      <main className="mx-auto min-h-[calc(100dvh-66px)] w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <h1 className="text-3xl font-semibold tracking-tight text-[#fcfcfd]">Join Time Matter Digital Finance</h1>
        <p className="mt-2 max-w-2xl text-sm text-[#c7cad4]">
          Careers and employee recruitment are stored separately from loan customer records inside our restricted HR vault.
        </p>

        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-5">
            <h2 className="text-base font-semibold text-[#fcfcfd]">Open positions</h2>
            {positions.map((pos) => (
              <OriginButton
                key={pos.id}
                type="button"
                onClick={() => setSelectedPosId(pos.id)}
                className={`rounded-xl p-4 ${ORIGIN_BTN_BLOCK_CARD} ${
                  selectedPosId === pos.id ? ORIGIN_BTN_SELECT_ACTIVE : ORIGIN_BTN_SELECT_IDLE
                }`}
              >
                <div className="w-full text-left">
                  <div className="text-sm font-semibold">{pos.title}</div>
                  <div className="mt-1 text-xs opacity-75">{pos.department} — {pos.location} ({pos.employmentType})</div>
                  <p className="mt-2 text-xs leading-relaxed opacity-75">{pos.summary}</p>
                </div>
              </OriginButton>
            ))}
          </div>

          <ColorFillCard {...CARD_SURFACE_LIGHT} className="p-6 sm:p-7 lg:col-span-7 cursor-default select-text">
            <h2 className="text-base font-semibold text-[#fcfcfd]">Recruitment application form</h2>
            <p className="mt-1 text-xs text-[#8b8d98]">Privacy notice: Do not upload Aadhaar copies here.</p>

            {appCode ? (
              <div className="mt-6 rounded-xl border border-emerald-500/35 bg-emerald-500/12 p-4 text-sm text-emerald-200">
                Application submitted to HR. Tracking code: <strong className="text-white">{appCode}</strong>
              </div>
            ) : (
              <form onSubmit={onSubmit} className="mt-5 space-y-3.5 text-sm">
                {error && <div className="rounded-xl border border-rose-500/35 bg-rose-500/15 px-3.5 py-2.5 text-xs font-medium text-rose-200">{error}</div>}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <input required name="fullName" placeholder="Full name" className="h-11 rounded-xl border border-white/15 bg-white/[0.04] px-3.5 text-[#fcfcfd] placeholder:text-[#6d7480] transition-colors focus:border-[#ff3d00] focus:bg-white/[0.07] focus:outline-none focus:ring-1 focus:ring-[#ff3d00]" />
                  <input required name="personalEmail" type="email" placeholder="Personal email" className="h-11 rounded-xl border border-white/15 bg-white/[0.04] px-3.5 text-[#fcfcfd] placeholder:text-[#6d7480] transition-colors focus:border-[#ff3d00] focus:bg-white/[0.07] focus:outline-none focus:ring-1 focus:ring-[#ff3d00]" />
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <input required name="mobileNumber" placeholder="10-digit mobile number" className="h-11 rounded-xl border border-white/15 bg-white/[0.04] px-3.5 text-[#fcfcfd] placeholder:text-[#6d7480] transition-colors focus:border-[#ff3d00] focus:bg-white/[0.07] focus:outline-none focus:ring-1 focus:ring-[#ff3d00]" />
                  <input name="alternateMobile" placeholder="Alternate mobile (optional)" className="h-11 rounded-xl border border-white/15 bg-white/[0.04] px-3.5 text-[#fcfcfd] placeholder:text-[#6d7480] transition-colors focus:border-[#ff3d00] focus:bg-white/[0.07] focus:outline-none focus:ring-1 focus:ring-[#ff3d00]" />
                </div>
                <input required name="residentialAddress" placeholder="Residential address" className="h-11 w-full rounded-xl border border-white/15 bg-white/[0.04] px-3.5 text-[#fcfcfd] placeholder:text-[#6d7480] transition-colors focus:border-[#ff3d00] focus:bg-white/[0.07] focus:outline-none focus:ring-1 focus:ring-[#ff3d00]" />
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <input required name="highestQualification" placeholder="Highest qualification" className="h-11 rounded-xl border border-white/15 bg-white/[0.04] px-3.5 text-[#fcfcfd] placeholder:text-[#6d7480] transition-colors focus:border-[#ff3d00] focus:bg-white/[0.07] focus:outline-none focus:ring-1 focus:ring-[#ff3d00]" />
                  <input required name="workExperienceYears" placeholder="Work experience (e.g. 2 years)" className="h-11 rounded-xl border border-white/15 bg-white/[0.04] px-3.5 text-[#fcfcfd] placeholder:text-[#6d7480] transition-colors focus:border-[#ff3d00] focus:bg-white/[0.07] focus:outline-none focus:ring-1 focus:ring-[#ff3d00]" />
                </div>
                <div className="rounded-xl border border-dashed border-white/20 bg-white/[0.03] p-3.5">
                  <label className="block text-xs font-medium text-[#d1d5db]">Upload resume (PDF or Word, max 5 MB)</label>
                  <input type="file" accept=".pdf,.doc,.docx" onChange={(e) => setResume(e.target.files?.[0] || null)} className="mt-1.5 block w-full text-xs text-[#8b8d98] file:mr-3 file:rounded-lg file:border-0 file:bg-white/10 file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-[#fcfcfd]" />
                </div>
                <OriginButton
                  loading={busy}
                  type="submit"
                  className={`h-11 w-full rounded-xl px-6 text-sm font-semibold sm:w-auto ${ORIGIN_BTN_SIGNAL}`}
                >
                  {busy ? "Submitting..." : "Submit recruitment application"}
                </OriginButton>
              </form>
            )}
          </ColorFillCard>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
