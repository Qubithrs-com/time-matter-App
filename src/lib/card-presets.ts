import type { ColorFillCardProps } from "@/components/ui/color-fill-card";

/**
 * Dark-to-light signature ColorFillCard preset for interactive showcase, portal, referral, feature, and KPI cards.
 */
export const CARD_DARK_TO_LIGHT: Partial<ColorFillCardProps> = {
  baseColor: "rgba(8, 8, 10, 0.88)",
  fillColor: "#ffffff",
  textColor: "#fcfcfd",
  fillTextColor: "#15191e",
  secondaryTextColor: "#a1a1aa",
  fillSecondaryTextColor: "#52525b",
  borderColor: "rgba(255, 255, 255, 0.14)",
  fillBorderColor: "rgba(255, 60, 0, 0.55)",
  glow: true,
  glowColor: "rgba(255, 60, 0, 0.24)",
  origin: "bottom-left",
  duration: 1100,
  lift: -4,
};

/**
 * Dark glass ColorFillCard preset for dark dashboards, hero previews, portal banners, and credential boxes.
 */
export const CARD_DARK_GLASS: Partial<ColorFillCardProps> = {
  baseColor: "rgba(10, 10, 14, 0.82)",
  fillColor: "rgba(18, 20, 28, 0.94)",
  textColor: "#fcfcfd",
  fillTextColor: "#ffffff",
  secondaryTextColor: "#b9bbc6",
  fillSecondaryTextColor: "#d1d5db",
  borderColor: "rgba(255, 255, 255, 0.14)",
  fillBorderColor: "rgba(255, 60, 0, 0.48)",
  glow: true,
  glowColor: "rgba(255, 60, 0, 0.22)",
  origin: "bottom-left",
  duration: 900,
  lift: -2,
  className: "cursor-default select-text backdrop-blur-xl",
};

/**
 * Crisp frosted-white ColorFillCard preset for dense forms, calculators, data tables, and ledgers.
 */
export const CARD_SURFACE_LIGHT: Partial<ColorFillCardProps> = {
  baseColor: "rgba(255, 255, 255, 0.96)",
  fillColor: "#ffffff",
  textColor: "#15191e",
  fillTextColor: "#15191e",
  secondaryTextColor: "#60646c",
  fillSecondaryTextColor: "#52525b",
  borderColor: "rgba(255, 255, 255, 0.26)",
  fillBorderColor: "rgba(255, 60, 0, 0.5)",
  glow: true,
  glowColor: "rgba(255, 60, 0, 0.22)",
  origin: "bottom-left",
  duration: 900,
  lift: -2,
  className: "cursor-default select-text backdrop-blur-md",
};
