import React, { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, CheckCircle2, FileCheck2, Lock, ShieldCheck, X } from "lucide-react";
import { animate, createTimeline, stagger } from "animejs";
import { OriginButton } from "@/components/ui/origin-button";
import { ColorFillCard } from "@/components/ui/color-fill-card";
import { BrexInlineActionInput } from "@/components/ui/brex-elements";
import { CARD_DARK_GLASS, CARD_DARK_TO_LIGHT, CARD_SURFACE_LIGHT } from "@/lib/card-presets";
import { ORIGIN_BTN_DARK_GHOST, ORIGIN_BTN_LIGHT_MUTED, ORIGIN_BTN_SIGNAL } from "@/lib/button-presets";
import { calculateEmi, formatInr } from "@/lib/financial-engine";
import type { LoanCategory } from "@/lib/types";

const HERO_SCENARIOS: Array<{
  category: LoanCategory;
  label: string;
  ref: string;
  amount: number;
  rate: number;
  tenure: number;
  stage: number;
  stageLabel: string;
}> = [
  { category: "PERSONAL", label: "Personal", ref: "TM-2026-10001", amount: 800000, rate: 11.0, tenure: 60, stage: 3, stageLabel: "Documents under review" },
  { category: "HOME", label: "Home", ref: "TM-2026-10042", amount: 4500000, rate: 8.75, tenure: 240, stage: 4, stageLabel: "Sent to lender" },
  { category: "BUSINESS", label: "Business", ref: "TM-2026-10078", amount: 1800000, rate: 13.5, tenure: 48, stage: 2, stageLabel: "KYC verification" },
  { category: "CAR", label: "Car", ref: "TM-2026-10105", amount: 1200000, rate: 9.5, tenure: 60, stage: 5, stageLabel: "Sanctioned" },
];

export function HeroShowcase() {
  const navigate = useNavigate();
  const rootRef = useRef<HTMLDivElement>(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const [walkthroughOpen, setWalkthroughOpen] = useState(false);

  const scenario = HERO_SCENARIOS[activeIdx];
  const emiData = calculateEmi(
    { principal: scenario.amount, annualInterestRatePct: scenario.rate, tenureMonths: scenario.tenure },
    false
  );

  const [displayPrincipal, setDisplayPrincipal] = useState(scenario.amount);
  const [displayEmi, setDisplayEmi] = useState(emiData.monthlyEmi);
  const counterRef = useRef({ principal: scenario.amount, emi: emiData.monthlyEmi });

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced || !rootRef.current) return;

    const tl = createTimeline({ defaults: { ease: "outExpo", duration: 850 } });
    tl.add(".tm-hero-stagger", {
      translateY: [24, 0],
      opacity: [0, 1],
      delay: stagger(85),
    }).add(
      ".tm-hero-card",
      { translateY: [28, 0], scale: [0.97, 1], opacity: [0, 1], duration: 900 },
      "-=600"
    );

    return () => {
      tl.pause();
    };
  }, []);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      setDisplayPrincipal(scenario.amount);
      setDisplayEmi(emiData.monthlyEmi);
      return;
    }

    const anim = animate(counterRef.current, {
      principal: scenario.amount,
      emi: emiData.monthlyEmi,
      duration: 500,
      ease: "outCubic",
      onUpdate: () => {
        setDisplayPrincipal(Math.round(counterRef.current.principal));
        setDisplayEmi(Math.round(counterRef.current.emi));
      },
    });
    return () => {
      anim.pause();
    };
  }, [scenario.amount, emiData.monthlyEmi]);

  return (
    <section ref={rootRef} className="relative flex min-h-[calc(100dvh-66px)] items-center overflow-hidden border-b border-white/10 bg-transparent text-[#fcfcfd]">
      <div className="relative z-10 mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-12 lg:items-center lg:gap-12 lg:px-8 lg:py-24">
        <div className="min-w-0 space-y-6 lg:col-span-6">
          <div className="tm-hero-stagger inline-flex items-center gap-2 rounded-full border border-[#ff3d00]/40 bg-[#ff3d00]/15 px-3.5 py-1.5 text-xs font-medium text-[#ff8b66] backdrop-blur-sm">
            <ShieldCheck className="h-3.5 w-3.5" />
            Private-grade digital lending platform
          </div>

          <h1 className="tm-hero-stagger break-words text-4xl font-semibold leading-[1.04] tracking-[-0.03em] text-[#fcfcfd] sm:text-5xl lg:text-[58px]">
            Structured lending, built for transparent origination
          </h1>

          <p className="tm-hero-stagger max-w-xl text-base leading-relaxed text-[#d1d5db] sm:text-lg">
            Apply online or with a consent-verified Time Matter advisor. Calculate indicative EMIs, upload KYC documents to a private vault, and track every milestone to lender disbursement.
          </p>

          <div className="tm-hero-stagger space-y-3 pt-1">
            <BrexInlineActionInput
              id="hero-email-start"
              placeholder="Enter your email to start"
              buttonLabel="Start online"
              darkBackground
              onSubmitValue={(email) =>
                navigate(`/apply?category=${scenario.category}&email=${encodeURIComponent(email)}`)
              }
            />

            <div className="flex flex-wrap items-center gap-3">
              <OriginButton
                type="button"
                onClick={() => document.getElementById("calculator")?.scrollIntoView({ behavior: "smooth" })}
                className={`h-10 rounded-[10px] px-5 text-sm font-medium backdrop-blur-md ${ORIGIN_BTN_DARK_GHOST}`}
              >
                Open EMI studio
              </OriginButton>
              <OriginButton
                type="button"
                onClick={() => setWalkthroughOpen(true)}
                className="h-10 rounded-[10px] px-3 text-sm font-medium [--ic-card:transparent] [--ic-card-foreground:#ff8b66] [--ic-border:transparent] [--ic-foreground:rgba(255,61,0,0.18)] [--ic-background:#ffffff]"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="currentColor"
                    fillRule="evenodd"
                    d="M12 24c6.627 0 12-5.373 12-12S18.627 0 12 0 0 5.373 0 12s5.373 12 12 12Zm0-2c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10Z"
                  />
                  <path
                    fill="currentColor"
                    d="M9.287 16.75c-.45 0-.787-.346-.787-.901V8.15c0-.555.337-.901.787-.901.234 0 .44.08.702.227l6.382 3.678c.48.273.679.494.679.845s-.2.572-.679.845L9.99 16.523c-.263.148-.468.227-.702.227Z"
                  />
                </svg>
                <span>See Time Matter in action</span>
              </OriginButton>
            </div>
          </div>

          <div className="tm-hero-stagger flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-xs font-medium text-[#d1d5db]">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-[#ff6b18]" />
              7 loan categories
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Lock className="h-4 w-4 text-[#ff6b18]" />
              60s signed vault access
            </span>
            <span className="inline-flex items-center gap-1.5">
              <FileCheck2 className="h-4 w-4 text-[#ff6b18]" />
              OTP-verified assisted flows
            </span>
          </div>
        </div>

        <div className="lg:col-span-6">
          <ColorFillCard
            {...CARD_DARK_GLASS}
            origin="mouse"
            className="tm-hero-card rounded-2xl p-5 shadow-2xl sm:p-7 cursor-default select-text backdrop-blur-xl"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
              <div className="flex gap-1.5">
                {HERO_SCENARIOS.map((s, idx) => (
                  <OriginButton
                    key={s.category}
                    type="button"
                    onClick={() => setActiveIdx(idx)}
                    className={`h-8 rounded-lg px-3 text-xs ${
                      activeIdx === idx ? `font-semibold ${ORIGIN_BTN_SIGNAL}` : `font-medium ${ORIGIN_BTN_DARK_GHOST}`
                    }`}
                  >
                    {s.label}
                  </OriginButton>
                ))}
              </div>
              <span className="font-mono text-xs text-[#8b8d98]">{scenario.ref}</span>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 tabular-nums">
              <ColorFillCard
                {...CARD_DARK_TO_LIGHT}
                baseColor="rgba(0, 0, 0, 0.42)"
                borderColor="rgba(255, 255, 255, 0.1)"
                duration={750}
                lift={-2}
                className="rounded-xl p-4"
              >
                <div className="text-xs opacity-75">Illustrative principal</div>
                <div className="mt-1 text-2xl font-semibold sm:text-3xl">{formatInr(displayPrincipal)}</div>
                <div className="mt-1 text-xs opacity-75">{scenario.tenure} months at {scenario.rate}% p.a.</div>
              </ColorFillCard>

              <ColorFillCard
                baseColor="rgba(255, 61, 0, 0.16)"
                fillColor="#ff3d00"
                textColor="#ff8b66"
                fillTextColor="#ffffff"
                borderColor="rgba(255, 61, 0, 0.4)"
                fillBorderColor="#ff3d00"
                duration={750}
                lift={-2}
                origin="bottom-left"
                className="rounded-xl p-4"
              >
                <div className="text-xs font-medium opacity-90">Estimated monthly EMI</div>
                <div className="mt-1 text-2xl font-semibold sm:text-3xl">{formatInr(displayEmi)}</div>
                <div className="mt-1 text-xs opacity-85">{scenario.stageLabel}</div>
              </ColorFillCard>
            </div>

            <div className="mt-6 space-y-2.5">
              <div className="flex justify-between text-[11px] font-medium text-[#b9bbc6]">
                {["Submitted", "KYC", "Review", "Lender", "Disbursed"].map((step, i) => (
                  <span key={step} className={i + 1 <= scenario.stage ? "text-emerald-400" : ""}>{step}</span>
                ))}
              </div>
              <div className="grid grid-cols-5 gap-1.5">
                {[1, 2, 3, 4, 5].map((n) => (
                  <div
                    key={n}
                    className={`h-1.5 rounded-full transition-colors duration-300 ${
                      n <= scenario.stage ? "bg-emerald-400" : "bg-white/15"
                    }`}
                  />
                ))}
              </div>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-2.5 border-t border-white/10 pt-4 text-xs">
              <Link to="/portal" className="flex items-center justify-between rounded-lg bg-white/5 px-3.5 py-2.5 font-medium text-[#fcfcfd] transition-colors hover:bg-white/10">
                <span>Customer portal</span>
                <ArrowRight className="h-3.5 w-3.5 text-[#ff6b18]" />
              </Link>
              <Link to="/employee" className="flex items-center justify-between rounded-lg bg-white/5 px-3.5 py-2.5 font-medium text-[#fcfcfd] transition-colors hover:bg-white/10">
                <span>Employee CRM</span>
                <ArrowRight className="h-3.5 w-3.5 text-[#ff6b18]" />
              </Link>
            </div>
          </ColorFillCard>
        </div>
      </div>

      {walkthroughOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) setWalkthroughOpen(false);
          }}
        >
          <ColorFillCard
            {...CARD_SURFACE_LIGHT}
            role="dialog"
            aria-modal="true"
            aria-label="Time Matter origination walkthrough"
            className="w-full max-w-2xl rounded-2xl p-6 shadow-2xl sm:p-8 cursor-default select-text"
          >
            <div className="flex items-center justify-between border-b border-[rgba(66,87,138,0.12)] pb-4">
              <div>
                <span className="font-mono text-[11px] font-medium text-[#ff3d00]">PLATFORM OVERVIEW</span>
                <h2 className="mt-1 text-xl font-semibold text-[#15191e]">How Time Matter processes applications</h2>
              </div>
              <OriginButton
                type="button"
                aria-label="Close walkthrough"
                onClick={() => setWalkthroughOpen(false)}
                className="h-9 w-9 rounded-lg p-0"
              >
                <X className="h-4 w-4" />
              </OriginButton>
            </div>
            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {[
                ["1. Multi-step or assisted intake", "Customers apply directly or authorize an advisor via independent OTP consent."],
                ["2. Private document vault", "KYC and bank statements are SHA-256 checksummed and served via 60s signed tokens."],
                ["3. Configurable FOIR & LTV engine", "7 loan categories enforce transparent EMI and eligibility calculations."],
                ["4. Regulated lender routing", "Applications route cleanly to partner banks, NBFCs, or HFCs with full audit trails."],
              ].map(([heading, desc]) => (
                <ColorFillCard
                  key={heading}
                  {...CARD_DARK_TO_LIGHT}
                  duration={750}
                  lift={-2}
                  className="rounded-xl p-4"
                >
                  <div className="text-sm font-semibold">{heading}</div>
                  <p className="mt-1 text-xs leading-relaxed opacity-75">{desc}</p>
                </ColorFillCard>
              ))}
            </div>
            <div className="mt-6 flex flex-wrap justify-end gap-3">
              <OriginButton
                type="button"
                onClick={() => setWalkthroughOpen(false)}
                className={`h-10 rounded-lg px-4 text-sm font-medium ${ORIGIN_BTN_LIGHT_MUTED}`}
              >
                Back to page
              </OriginButton>
              <OriginButton
                type="button"
                onClick={() => {
                  setWalkthroughOpen(false);
                  navigate(`/apply?category=${scenario.category}`);
                }}
                className={`h-10 rounded-lg px-5 text-sm font-semibold ${ORIGIN_BTN_SIGNAL}`}
              >
                Start application
              </OriginButton>
            </div>
          </ColorFillCard>
        </div>
      )}
    </section>
  );
}
