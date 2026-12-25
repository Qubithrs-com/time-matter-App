"use client";

import { STATUS_LABELS } from "@/lib/workflow";
import type { ApplicationStatus } from "@/lib/types";

const BADGE_CLASSES: Record<string, string> = {
  DRAFT: "bg-slate-100 text-slate-700",
  SUBMITTED: "bg-blue-50 text-blue-800",
  KYC_PENDING: "bg-amber-50 text-amber-800",
  DOCUMENTS_PENDING: "bg-amber-50 text-amber-800",
  DOCUMENTS_UNDER_REVIEW: "bg-indigo-50 text-indigo-800",
  ELIGIBILITY_ASSESSMENT: "bg-sky-50 text-sky-800",
  READY_FOR_LENDER: "bg-cyan-50 text-cyan-800",
  SUBMITTED_TO_LENDER: "bg-violet-50 text-violet-800",
  LENDER_PROCESSING: "bg-violet-50 text-violet-800",
  APPROVED: "bg-emerald-50 text-emerald-800",
  DISBURSEMENT_PENDING: "bg-teal-50 text-teal-800",
  DISBURSED: "bg-emerald-100 text-emerald-900",
  REJECTED: "bg-rose-50 text-rose-800",
  MORE_INFO_REQUIRED: "bg-orange-50 text-orange-800",
  ON_HOLD: "bg-stone-100 text-stone-700",
  WITHDRAWN: "bg-slate-100 text-slate-600",
  EXPIRED: "bg-slate-100 text-slate-600",
  CANCELLED: "bg-rose-50 text-rose-800",
};

export function StatusBadge({ status }: { status: ApplicationStatus }) {
  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-md px-2.5 py-0.5 text-xs font-medium ${
        BADGE_CLASSES[status] || "bg-slate-100 text-slate-700"
      }`}
    >
      {STATUS_LABELS[status] || status}
    </span>
  );
}

