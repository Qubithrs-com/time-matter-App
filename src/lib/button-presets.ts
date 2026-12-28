/**
 * Shared OriginButton presets aligned to Brex's Obsidian, Cool Slate, and Signal Orange (#ff3d00) palette.
 * Using CSS variable overrides (--ic-*) preserves OriginButton's radial origin fill inversion
 * without colliding with tailwind-merge color utility precedence.
 */
export const ORIGIN_BTN_OBSIDIAN =
  "[--ic-card:#000710] [--ic-card-foreground:#fcfcfd] [--ic-border:#000710] [--ic-foreground:#ff3d00] [--ic-background:#ffffff]";

export const ORIGIN_BTN_SIGNAL =
  "[--ic-card:#ff3d00] [--ic-card-foreground:#ffffff] [--ic-border:#ff3d00] [--ic-foreground:#ff6b18] [--ic-background:#ffffff]";

/* Alias kept for drop-in compatibility while shifting primary CTAs to Brex signal orange */
export const ORIGIN_BTN_GOLD = ORIGIN_BTN_SIGNAL;

export const ORIGIN_BTN_DARK_GHOST =
  "[--ic-card:rgba(255,255,255,0.06)] [--ic-card-foreground:#fcfcfd] [--ic-border:rgba(255,255,255,0.18)] [--ic-foreground:#ff6b18] [--ic-background:#ffffff]";

export const ORIGIN_BTN_DARK_NAV =
  "[--ic-card:transparent] [--ic-card-foreground:#b9bbc6] [--ic-border:transparent] [--ic-foreground:#ff6b18] [--ic-background:#ffffff]";

export const ORIGIN_BTN_LIGHT_NAV =
  "[--ic-card:transparent] [--ic-card-foreground:#15191e] [--ic-border:transparent] [--ic-foreground:#f3f3f7] [--ic-background:#15191e]";

export const ORIGIN_BTN_LIGHT_GHOST =
  "[--ic-card:transparent] [--ic-card-foreground:#60646c] [--ic-border:transparent] [--ic-foreground:#15191e] [--ic-background:#ffffff]";

export const ORIGIN_BTN_LIGHT_MUTED =
  "[--ic-card:#f3f3f7] [--ic-card-foreground:#15191e] [--ic-border:rgba(66,87,138,0.15)] [--ic-foreground:#15191e] [--ic-background:#ffffff]";

export const ORIGIN_BTN_EMERALD =
  "[--ic-card:#047857] [--ic-card-foreground:#ffffff] [--ic-border:#047857] [--ic-foreground:#065f46] [--ic-background:#ffffff]";

export const ORIGIN_BTN_DANGER =
  "[--ic-card:#fff1f2] [--ic-card-foreground:#be123c] [--ic-border:#fecdd3] [--ic-foreground:#be123c] [--ic-background:#ffffff]";

export const ORIGIN_BTN_SELECT_ACTIVE =
  "ring-1 ring-[#ff3d00] [--ic-card:#fff4f0] [--ic-card-foreground:#15191e] [--ic-border:#ff3d00] [--ic-foreground:#15191e] [--ic-background:#ffffff]";

export const ORIGIN_BTN_SELECT_IDLE =
  "[--ic-card:#ffffff] [--ic-card-foreground:#15191e] [--ic-border:rgba(66,87,138,0.18)] [--ic-foreground:#15191e] [--ic-background:#ffffff]";

export const ORIGIN_BTN_BLOCK_CARD =
  "flex h-auto w-full justify-start text-left [&>span:last-of-type]:w-full [&>span:last-of-type]:justify-start";
