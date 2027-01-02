import type { ColorFillCardProps } from "@/components/ui/color-fill-card";

const SURFACE_BASE = "#24262b";
const SURFACE_HOVER = "#2a2d33";

const SHARED_CARD: Partial<ColorFillCardProps> = {
  baseColor: SURFACE_BASE,
  fillColor: SURFACE_HOVER,
  textColor: "#f2f2f3",
  fillTextColor: "#f2f2f3",
  secondaryTextColor: "#a8acb5",
  fillSecondaryTextColor: "#c5c8d0",
  borderColor: "rgba(255, 255, 255, 0.09)",
  fillBorderColor: "rgba(255, 255, 255, 0.18)",
  glow: false,
  glowColor: "transparent",
  origin: "center",
  duration: 160,
  easing: "cubic-bezier(0.22, 1, 0.36, 1)",
};

/**
 * Interactive card preset using quiet graphite surface steps and hairline borders.
 */
export const CARD_DARK_TO_LIGHT: Partial<ColorFillCardProps> = {
  ...SHARED_CARD,
  lift: 0,
  className: "rounded-2xl",
};

/**
 * Static banner/dashboard card preset.
 */
export const CARD_DARK_GLASS: Partial<ColorFillCardProps> = {
  ...SHARED_CARD,
  baseColor: "#212328",
  fillColor: "#212328",
  lift: 0,
  className: "cursor-default select-text rounded-2xl",
};

/**
 * Unified form, calculator, and ledger card preset.
 */
export const CARD_SURFACE_LIGHT: Partial<ColorFillCardProps> = {
  ...SHARED_CARD,
  fillColor: SURFACE_BASE,
  lift: 0,
  className: "cursor-default select-text rounded-2xl",
};
