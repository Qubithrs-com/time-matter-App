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
  baseColor = "#24262b",
  fillColor = "#2a2d33",
  textColor = "#f2f2f3",
  fillTextColor = "#f2f2f3",
  secondaryTextColor = "#a8acb5",
  fillSecondaryTextColor = "#c5c8d0",
  borderColor = "rgba(255, 255, 255, 0.09)",
  fillBorderColor = "rgba(255, 255, 255, 0.18)",
  glowColor = "transparent",
  glow = false,
  duration = 160,
  easing = "cubic-bezier(0.22, 1, 0.36, 1)",
  origin = "center",
  lift = 0,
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
        "relative box-border overflow-hidden rounded-2xl p-6 cursor-pointer outline-none transition-[background-color,border-color] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)]",
        className
      )}
      style={{
        background: isFilled ? fillColor : baseColor,
        borderWidth: "1px",
        borderStyle: "solid",
        borderColor: isFilled ? fillBorderColor : borderColor,
        ...style,
      }}
      {...restProps}
    >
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
