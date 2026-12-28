import React, { useState, useRef, useCallback, CSSProperties, ReactNode, MouseEvent } from "react";
import { cn } from "@/lib/utils";

export type ColorFillOrigin =
  | "mouse"
  | "bottom-left"
  | "bottom-right"
  | "top-left"
  | "top-right"
  | "center";

export type ColorFillTrigger = "hover" | "click" | "manual";

export interface ColorFillCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children?: ReactNode;
  title?: string;
  description?: string;
  icon?: ReactNode;
  baseColor?: string;
  fillColor?: string;
  textColor?: string;
  fillTextColor?: string;
  secondaryTextColor?: string;
  fillSecondaryTextColor?: string;
  borderColor?: string;
  fillBorderColor?: string;
  glowColor?: string;
  glow?: boolean;
  duration?: number;
  easing?: string;
  origin?: ColorFillOrigin;
  lift?: number;
  trigger?: ColorFillTrigger;
  isFilled?: boolean;
  onFillChange?: (filled: boolean) => void;
  className?: string;
  style?: CSSProperties;
}

export const ColorFillCard: React.FC<ColorFillCardProps> = ({
  children,
  title,
  description,
  icon,
  baseColor = "linear-gradient(155deg, rgba(18, 20, 27, 0.92) 0%, rgba(10, 11, 15, 0.88) 100%)",
  fillColor = "radial-gradient(120% 90% at 50% 100%, rgba(255, 61, 0, 0.14) 0%, rgba(18, 20, 27, 0.96) 75%)",
  textColor = "#fcfcfd",
  fillTextColor = "#fcfcfd",
  secondaryTextColor = "#8b8d98",
  fillSecondaryTextColor = "#d1d5db",
  borderColor = "rgba(255, 255, 255, 0.12)",
  fillBorderColor = "rgba(255, 61, 0, 0.45)",
  glowColor = "transparent",
  glow = false,
  duration = 2200,
  easing = "cubic-bezier(0.22, 1, 0.36, 1)",
  origin = "bottom-left",
  lift = -4,
  trigger = "hover",
  isFilled: controlledFilled,
  onFillChange,
  className = "",
  style = {},
  onMouseEnter,
  onMouseMove,
  onMouseLeave,
  onClick,
  tabIndex,
  role,
  ...restProps
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [internalFilled, setInternalFilled] = useState<boolean>(false);
  const [mouseOrigin, setMouseOrigin] = useState<{ x: number; y: number }>({ x: 0, y: 100 });

  const isFilled = controlledFilled !== undefined ? controlledFilled : internalFilled;

  const resolveOrigin = useCallback(
    (e?: MouseEvent<HTMLDivElement>): string => {
      if (origin === "mouse" && cardRef.current && e) {
        const rect = cardRef.current.getBoundingClientRect();
        const x = Math.round(((e.clientX - rect.left) / rect.width) * 100);
        const y = Math.round(((e.clientY - rect.top) / rect.height) * 100);
        setMouseOrigin({ x, y });
        return `${x}% ${y}%`;
      }

      switch (origin) {
        case "bottom-left":
          return "0% 100%";
        case "bottom-right":
          return "100% 100%";
        case "top-left":
          return "0% 0%";
        case "top-right":
          return "100% 0%";
        case "center":
          return "50% 50%";
        default:
          return "0% 100%";
      }
    },
    [origin]
  );

  const handleMouseEnter = (e: MouseEvent<HTMLDivElement>) => {
    if (origin === "mouse") resolveOrigin(e);
    if (trigger === "hover") {
      setInternalFilled(true);
      onFillChange?.(true);
    }
    onMouseEnter?.(e);
  };

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (origin === "mouse" && !isFilled) {
      resolveOrigin(e);
    }
    onMouseMove?.(e);
  };

  const handleMouseLeave = (e: MouseEvent<HTMLDivElement>) => {
    if (trigger === "hover") {
      setInternalFilled(false);
      onFillChange?.(false);
    }
    onMouseLeave?.(e);
  };

  const handleClick = (e: MouseEvent<HTMLDivElement>) => {
    if (trigger === "click") {
      if (origin === "mouse" && !isFilled) resolveOrigin(e);
      const next = !isFilled;
      setInternalFilled(next);
      onFillChange?.(next);
    }
    onClick?.(e);
  };

  const currentOriginStr =
    origin === "mouse" ? `${mouseOrigin.x}% ${mouseOrigin.y}%` : resolveOrigin();

  return (
    <div
      ref={cardRef}
      onMouseEnter={handleMouseEnter}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={handleClick}
      tabIndex={tabIndex ?? (trigger === "click" ? 0 : undefined)}
      role={role ?? (trigger === "click" ? "button" : "region")}
      aria-pressed={trigger === "click" ? isFilled : undefined}
      className={cn(
        "relative box-border overflow-hidden rounded-[22px] p-7 cursor-pointer outline-none select-none isolate backdrop-blur-2xl transition-all duration-500",
        className
      )}
      style={{
        background: baseColor,
        borderWidth: "1px",
        borderStyle: "solid",
        borderColor: isFilled ? fillBorderColor : borderColor,
        transform: isFilled ? `translateY(${lift}px)` : "translateY(0)",
        boxShadow:
          isFilled && glow
            ? `0 28px 80px -24px rgba(0, 0, 0, 0.92), 0 0 28px -6px ${glowColor}, inset 0 1px 0 rgba(255, 255, 255, 0.12)`
            : "0 28px 80px -24px rgba(0, 0, 0, 0.92), inset 0 1px 0 rgba(255, 255, 255, 0.08)",
        ...style,
      }}
      {...restProps}
    >
      {/* Signature top signal shimmer matching the Sign In card */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-[3] h-px bg-[linear-gradient(90deg,transparent,rgba(255,61,0,0.55),transparent)]"
      />
      {/* Radial flood overlay */}
      <div
        className="pointer-events-none absolute inset-0 z-[1] rounded-[inherit] will-change-[clip-path]"
        style={{
          background: fillColor,
          clipPath: isFilled
            ? `circle(142% at ${currentOriginStr})`
            : `circle(0% at ${currentOriginStr})`,
          transition: `clip-path ${duration}ms ${easing}`,
        }}
        aria-hidden="true"
      />

      {/* Card Content */}
      <div
        className="relative z-[2] flex h-full flex-col"
        style={{
          color: isFilled ? fillTextColor : textColor,
          transition: `color ${duration}ms ${easing}`,
        }}
      >
        {icon && (
          <div
            className="mb-3.5 inline-flex items-center text-xl"
            style={{
              color: isFilled ? fillTextColor : textColor,
              transition: `color ${duration}ms ${easing}`,
            }}
          >
            {icon}
          </div>
        )}
        {title && (
          <h3
            className="m-0 mb-2.5 text-base font-bold leading-snug tracking-tight"
            style={{
              color: isFilled ? fillTextColor : textColor,
              transition: `color ${duration}ms ${easing}`,
            }}
          >
            {title}
          </h3>
        )}
        {description && (
          <p
            className="m-0 text-[13.5px] leading-relaxed"
            style={{
              color: isFilled ? fillSecondaryTextColor : secondaryTextColor,
              transition: `color ${duration}ms ${easing}`,
            }}
          >
            {description}
          </p>
        )}
        {children}
      </div>
    </div>
  );
};

export default ColorFillCard;
