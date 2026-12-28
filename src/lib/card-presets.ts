import type { ColorFillCardProps } from "@/components/ui/color-fill-card";

const SIGN_IN_SURFACE_BASE =
  "linear-gradient(155deg, rgba(18, 20, 27, 0.92) 0%, rgba(10, 11, 15, 0.88) 100%)";

const SIGN_IN_HOVER_FLOOD =
  "radial-gradient(120% 90% at 50% 100%, rgba(255, 61, 0, 0.14) 0%, rgba(18, 20, 27, 0.96) 75%)";

const SIGN_IN_CARD_SHARED: Partial<ColorFillCardProps> = {
  baseColor: SIGN_IN_SURFACE_BASE,
  fillColor: SIGN_IN_HOVER_FLOOD,
  textColor: "#fcfcfd",
  fillTextColor: "#fcfcfd",
  secondaryTextColor: "#8b8d98",
  fillSecondaryTextColor: "#d1d5db",
  borderColor: "rgba(255, 255, 255, 0.12)",
  fillBorderColor: "rgba(255, 61, 0, 0.45)",
  glow: true,
  glowColor: "rgba(255, 61, 0, 0.22)",
  origin: "bottom-left",
  duration: 850,
};

/**
 * Interactive card preset matched to the Raycast/Family Sign In card shell.
 */
export const CARD_DARK_TO_LIGHT: Partial<ColorFillCardProps> = {
  ...SIGN_IN_CARD_SHARED,
  lift: -3,
  className: "rounded-[22px]",
};

/**
 * Dark frosted dashboard/banner card preset matched to the Sign In card shell.
 */
export const CARD_DARK_GLASS: Partial<ColorFillCardProps> = {
  ...SIGN_IN_CARD_SHARED,
  lift: 0,
  className: "cursor-default select-text rounded-[22px]",
};

/**
 * Unified form, calculator, and ledger card preset matched to the Sign In card shell.
 */
export const CARD_SURFACE_LIGHT: Partial<ColorFillCardProps> = {
  ...SIGN_IN_CARD_SHARED,
  lift: 0,
  className: "cursor-default select-text rounded-[22px]",
};
