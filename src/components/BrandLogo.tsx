import { cn } from "@/lib/utils";

interface BrandLogoProps {
  variant?: "header" | "footer";
  className?: string;
}

/** Official Time Matter Digital Finance Pvt Ltd emblem & wordmark with transparent background. */
export function BrandLogo({ variant = "header", className }: BrandLogoProps) {
  const isFooter = variant === "footer";
  const gradPrefix = isFooter ? "tm-footer" : "tm-header";

  return (
    <svg
      viewBox="0 0 256 70"
      fill="none"
      role="img"
      aria-label="Time Matter Digital Finance Pvt Ltd"
      className={cn(
        "block w-auto select-none transition-transform duration-200 group-hover:scale-[1.02]",
        isFooter ? "h-[44px] sm:h-[48px]" : "h-[34px] sm:h-[38px]",
        className
      )}
    >
      <defs>
        <linearGradient id={`${gradPrefix}-arc`} x1="8" y1="8" x2="54" y2="62" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ff6b18" />
          <stop offset="55%" stopColor="#ff3d00" />
          <stop offset="100%" stopColor="#d92d00" />
        </linearGradient>
        <linearGradient id={`${gradPrefix}-silver`} x1="16" y1="16" x2="54" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#e2e8f0" stopOpacity="0.92" />
          <stop offset="100%" stopColor="#8b8d98" stopOpacity="0.58" />
        </linearGradient>
        <linearGradient id={`${gradPrefix}-bar`} x1="72" y1="41" x2="248" y2="41" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ff3d00" />
          <stop offset="55%" stopColor="#ff5900" />
          <stop offset="100%" stopColor="#ff8b66" />
        </linearGradient>
      </defs>

      {/* Clock Crescent Emblem */}
      <g transform="translate(0, -1)">
        <path
          d="M 55.0 14.2 A 27.5 27.5 0 1 0 52.5 57.5 A 24.8 24.8 0 1 1 55.0 14.2 Z"
          fill={`url(#${gradPrefix}-arc)`}
        />
        <path
          d="M 26.0 19.6 A 20.5 20.5 0 0 1 56.6 25.0 A 25.0 25.0 0 0 0 26.0 19.6 Z"
          fill={`url(#${gradPrefix}-silver)`}
        />
        <path
          d="M 19.5 45.2 A 20.5 20.5 0 0 0 49.5 54.0 A 25.5 25.5 0 0 1 19.5 45.2 Z"
          fill={`url(#${gradPrefix}-silver)`}
        />
        {/* 12:00 & 9:00 Clock Hands */}
        <path d="M 37.6 38 L 39.2 15.2 Q 40 13.8 40.8 15.2 L 42.4 38 Z" fill="#fcfcfd" />
        <path d="M 40 35.6 L 17.8 37.2 Q 16.4 38 17.8 38.8 L 40 40.4 Z" fill="#fcfcfd" />
        <circle cx="40" cy="38" r="3.5" fill="#0a0a0a" stroke="#ff5900" strokeWidth="1.7" />
      </g>

      {/* Wordmark */}
      <text
        x="72"
        y="32"
        textLength="174"
        lengthAdjust="spacing"
        fill="#fcfcfd"
        fontFamily="Inter, system-ui, -apple-system, BlinkMacSystemFont, sans-serif"
        fontSize="26"
        fontWeight="700"
        letterSpacing="-0.5"
      >
        Time Matter
      </text>
      <path d="M 72 38.5 H 245 L 248 43.5 H 72 Z" fill={`url(#${gradPrefix}-bar)`} />
      <text
        x="72"
        y="59.5"
        textLength="176"
        lengthAdjust="spacing"
        fill="#ff8b66"
        fontFamily="Inter, system-ui, -apple-system, BlinkMacSystemFont, sans-serif"
        fontSize="13.8"
        fontWeight="600"
      >
        Digital Finance Pvt Ltd
      </text>
    </svg>
  );
}
