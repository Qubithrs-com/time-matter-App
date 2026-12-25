import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle2, FileCheck2, Lock, ShieldCheck } from "lucide-react";
import { animate, createTimeline, stagger } from "animejs";
import { calculateEmi, formatInr } from "@/lib/financial-engine";
import type { LoanCategory } from "@/lib/types";
import { ThreeHeroCanvas } from "./ThreeHeroCanvas";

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
  const rootRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const [activeIdx, setActiveIdx] = useState(0);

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

  function handleCardMove(e: React.MouseEvent<HTMLDivElement>) {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    el.style.setProperty("--my", `${e.clientY - rect.top}px`);
  }

  return (
    <section ref={rootRef} className="relative overflow-hidden bg-obsidian text-white">
      <ThreeHeroCanvas />

      <div className="relative z-10 mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-12 lg:items-center lg:gap-12 lg:px-8 lg:py-24">
        <div className="min-w-0 space-y-6 lg:col-span-6">
          <div className="tm-hero-stagger inline-flex items-center gap-2 rounded-full border border-[#e5c158]/30 bg-[#e5c158]/10 px-3.5 py-1.5 text-xs font-medium text-[#e5c158] backdrop-blur-sm">
            <ShieldCheck className="h-3.5 w-3.5" />
            Private-grade digital lending platform
          </div>

          <h1 className="tm-hero-stagger break-words text-4xl font-semibold leading-[1.05] tracking-[-0.03em] sm:text-5xl lg:text-[58px]">
            Structured lending, built for transparent origination
          </h1>

          <p className="tm-hero-stagger max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
            Apply online or with a consent-verified Time Matter advisor. Calculate indicative EMIs, upload KYC documents to a private vault, and track every milestone to lender disbursement.
          </p>

          <div className="tm-hero-stagger flex flex-col gap-3 pt-1 sm:flex-row">
            <Link
              to={`/apply?category=${scenario.category}`}
              className="group inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#e5c158] px-6 text-sm font-semibold text-obsidian transition-transform duration-150 hover:bg-[#efd075] active:scale-[0.98]"
            >
              Start online application
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <a
              href="#calculator"
              className="inline-flex h-12 items-center justify-center rounded-xl border border-white/20 bg-white/5 px-6 text-sm font-medium text-white backdrop-blur-md transition-colors hover:bg-white/10 active:scale-[0.98]"
            >
              Open EMI studio
            </a>
          </div>

          <div className="tm-hero-stagger flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-xs text-slate-300">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-[#e5c158]" />
              7 loan categories
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Lock className="h-4 w-4 text-[#e5c158]" />
              60s signed vault access
            </span>
            <span className="inline-flex items-center gap-1.5">
              <FileCheck2 className="h-4 w-4 text-[#e5c158]" />
              OTP-verified assisted flows
            </span>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div
            ref={cardRef}
            onMouseMove={handleCardMove}
            className="tm-hero-card tm-glass tm-spotlight-dark relative overflow-hidden rounded-2xl p-5 shadow-2xl sm:p-7"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
              <div className="flex gap-1.5">
                {HERO_SCENARIOS.map((s, idx) => (
                  <button
                    key={s.category}
                    type="button"
                    onClick={() => setActiveIdx(idx)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                      activeIdx === idx ? "bg-[#e5c158] text-obsidian font-semibold" : "bg-white/5 text-slate-300 hover:bg-white/10"
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
              <span className="font-mono text-xs text-slate-400">{scenario.ref}</span>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 tabular-nums">
              <div className="rounded-xl border border-white/10 bg-black/40 p-4">
                <div className="text-xs text-slate-400">Illustrative principal</div>
                <div className="mt-1 text-2xl font-semibold text-white sm:text-3xl">{formatInr(displayPrincipal)}</div>
                <div className="mt-1 text-xs text-slate-400">{scenario.tenure} months at {scenario.rate}% p.a.</div>
              </div>
              <div className="rounded-xl border border-[#e5c158]/30 bg-[#e5c158]/10 p-4">
                <div className="text-xs text-[#e5c158]">Estimated monthly EMI</div>
                <div className="mt-1 text-2xl font-semibold text-[#e5c158] sm:text-3xl">{formatInr(displayEmi)}</div>
                <div className="mt-1 text-xs text-slate-300">{scenario.stageLabel}</div>
              </div>
            </div>

            <div className="mt-6 space-y-2.5">
              <div className="flex justify-between text-[11px] font-medium text-slate-400">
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
              <Link to="/portal" className="flex items-center justify-between rounded-lg bg-white/5 px-3.5 py-2.5 font-medium text-slate-200 transition-colors hover:bg-white/10">
                <span>Customer portal</span>
                <ArrowRight className="h-3.5 w-3.5 text-[#e5c158]" />
              </Link>
              <Link to="/employee" className="flex items-center justify-between rounded-lg bg-white/5 px-3.5 py-2.5 font-medium text-slate-200 transition-colors hover:bg-white/10">
                <span>Employee CRM</span>
                <ArrowRight className="h-3.5 w-3.5 text-[#e5c158]" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
