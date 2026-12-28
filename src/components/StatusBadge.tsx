"use client";

import { STATUS_LABELS } from "@/lib/workflow";
import type { ApplicationStatus } from "@/lib/types";

const BADGE_CLASSES: Record<string, string> = {
  DRAFT: "border-white/15 bg-white/5 text-[#b9bbc6]",
  SUBMITTED: "border-blue-500/30 bg-blue-500/15 text-blue-300",
  KYC_PENDING: "border-amber-500/30 bg-amber-500/15 text-amber-300",
  DOCUMENTS_PENDING: "border-amber-500/30 bg-amber-500/15 text-amber-300",
  DOCUMENTS_UNDER_REVIEW: "border-indigo-500/30 bg-indigo-500/15 text-indigo-300",
  ELIGIBILITY_ASSESSMENT: "border-sky-500/30 bg-sky-500/15 text-sky-300",
  READY_FOR_LENDER: "border-cyan-500/30 bg-cyan-500/15 text-cyan-300",
  SUBMITTED_TO_LENDER: "border-violet-500/30 bg-violet-500/15 text-violet-300",
  LENDER_PROCESSING: "border-violet-500/30 bg-violet-500/15 text-violet-300",
  APPROVED: "border-emerald-500/35 bg-emerald-500/15 text-emerald-300",
  DISBURSEMENT_PENDING: "border-teal-500/30 bg-teal-500/15 text-teal-300",
  DISBURSED: "border-emerald-400/40 bg-emerald-500/20 text-emerald-200",
  REJECTED: "border-rose-500/35 bg-rose-500/15 text-rose-300",
  MORE_INFO_REQUIRED: "border-orange-500/35 bg-orange-500/15 text-orange-300",
  ON_HOLD: "border-stone-500/30 bg-stone-500/15 text-stone-300",
  WITHDRAWN: "border-white/15 bg-white/5 text-[#8b8d98]",
  EXPIRED: "border-white/15 bg-white/5 text-[#8b8d98]",
  CANCELLED: "border-rose-500/35 bg-rose-500/15 text-rose-300",
};

export function StatusBadge({ status }: { status: ApplicationStatus }) {
  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-md border px-2.5 py-0.5 text-xs font-medium ${
        BADGE_CLASSES[status] || "border-white/15 bg-white/5 text-[#b9bbc6]"
      }`}
    >
      {STATUS_LABELS[status] || status}
    </span>
  );
}
