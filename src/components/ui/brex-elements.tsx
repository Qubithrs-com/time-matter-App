"use client";

import React from "react";
import { Link } from "react-router-dom";
import { OriginButton } from "@/components/ui/origin-button";
import { cn } from "@/lib/utils";
import { ORIGIN_BTN_LIGHT_GHOST, ORIGIN_BTN_SIGNAL } from "@/lib/button-presets";

/**
 * Brex signature 14x14 forward arrow SVG with smooth 4px hover translation.
 */
export function BrexArrowIcon({ className }: { className?: string }) {
  return (
    <span className={cn("brex-arrow-icon", className)} aria-hidden="true">
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
        <path
          fillRule="evenodd"
          clipRule="evenodd"
          d="M7.72768 1.36255L12.7388 7.00009L7.72768 12.6376L6.8557 11.8625L10.6594 7.58343H1.16669V6.41676H10.6594L6.8557 2.13764L7.72768 1.36255Z"
          fill="currentColor"
        />
      </svg>
    </span>
  );
}

/**
 * Brex signature ember-orange inline action link with animated forward arrow.
 */
export function BrexArrowLink({
  to,
  href,
  children,
  className,
}: {
  to?: string;
  href?: string;
  children: React.ReactNode;
  className?: string;
}) {
  const classes = cn(
    "brex-arrow-link inline-flex items-center gap-1.5 text-sm font-medium",
    className
  );

  if (to) {
    return (
      <Link to={to} className={classes}>
        <span>{children}</span>
        <BrexArrowIcon />
      </Link>
    );
  }

  return (
    <a href={href} className={classes}>
      <span>{children}</span>
      <BrexArrowIcon />
    </a>
  );
}

/**
 * Brex inline work-email / quick-start input pill with embedded OriginButton and inline error state.
 */
export function BrexInlineActionInput({
  id = "quick-email-input",
  placeholder = "Enter your email to start",
  buttonLabel = "Get started",
  onSubmitValue,
  darkBackground = false,
  className,
}: {
  id?: string;
  placeholder?: string;
  buttonLabel?: string;
  onSubmitValue: (value: string) => void;
  darkBackground?: boolean;
  className?: string;
}) {
  const [value, setValue] = React.useState("");
  const [error, setError] = React.useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())) {
      setError(true);
      return;
    }
    onSubmitValue(value.trim());
  }

  return (
    <form onSubmit={handleSubmit} noValidate className={cn("relative w-full max-w-[400px]", className)}>
      <div className={cn("brex-input-shell h-[56px]", error && "invalid")}>
        <input
          id={id}
          type="email"
          inputMode="email"
          autoComplete="email"
          aria-label={placeholder}
          aria-invalid={error}
          aria-describedby={error ? `${id}-error` : undefined}
          placeholder={placeholder}
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            if (error) setError(false);
          }}
          className="h-9 min-w-0 flex-1 border-0 bg-transparent pl-3.5 pr-1 text-sm text-[#15191e] placeholder-[#777e8b] outline-none"
        />
        <OriginButton
          type="submit"
          className={cn("m-2 h-10 shrink-0 rounded-lg px-4 text-sm font-medium", ORIGIN_BTN_SIGNAL)}
        >
          {buttonLabel}
        </OriginButton>
      </div>
      {error && (
        <div
          id={`${id}-error`}
          role="alert"
          className={cn(
            "mt-2 flex items-center gap-1.5 text-xs",
            darkBackground ? "text-[#fca5a5]" : "text-[#60646c]"
          )}
        >
          <span
            aria-hidden="true"
            className="inline-flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#bd0800] text-[9px] font-bold text-white"
          >
            !
          </span>
          Please provide a valid email address
        </div>
      )}
    </form>
  );
}

/**
 * Brex underline tab switcher extracted from customer-testimonial section, powered by OriginButton.
 */
export function BrexUnderlineTabs<T extends string>({
  items,
  active,
  onChange,
  dark = false,
  className,
}: {
  items: ReadonlyArray<{ id: T; label: React.ReactNode }>;
  active: T;
  onChange: (id: T) => void;
  dark?: boolean;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-wrap items-center gap-2", className)} role="tablist">
      {items.map((item) => {
        const isSelected = active === item.id;
        return (
          <div key={item.id} className="relative pb-1.5">
            <OriginButton
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => onChange(item.id)}
              className={cn(
                "h-8 rounded-lg px-3 text-xs font-medium",
                dark
                  ? isSelected
                    ? "[--ic-card:rgba(255,255,255,0.1)] [--ic-card-foreground:#ffffff] [--ic-border:transparent] [--ic-foreground:#ff3d00] [--ic-background:#ffffff]"
                    : "[--ic-card:transparent] [--ic-card-foreground:#b9bbc6] [--ic-border:transparent] [--ic-foreground:rgba(255,255,255,0.12)] [--ic-background:#ffffff]"
                  : isSelected
                    ? "[--ic-card:rgba(255,61,0,0.12)] [--ic-card-foreground:#15191e] [--ic-border:transparent] [--ic-foreground:#ff3d00] [--ic-background:#ffffff]"
                    : "[--ic-card:transparent] [--ic-card-foreground:#60646c] [--ic-border:transparent] [--ic-foreground:rgba(21,25,30,0.08)] [--ic-background:#ffffff]"
              )}
            >
              {item.label}
            </OriginButton>
            <span
              aria-hidden="true"
              className={cn(
                "pointer-events-none absolute right-2 bottom-0 left-2 h-[2px] rounded-full bg-[#ff3d00] transition-opacity duration-200",
                isSelected ? "opacity-100" : "opacity-0"
              )}
            />
          </div>
        );
      })}
    </div>
  );
}

/**
 * Brex pill switch control (inspired by footer-navigation privacy toggle).
 */
export function BrexSwitch({
  checked,
  onToggle,
  ariaLabel,
}: {
  checked: boolean;
  onToggle: () => void;
  ariaLabel: string;
}) {
  return (
    <OriginButton
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      onClick={onToggle}
      className={cn(
        "h-6 w-11 rounded-full p-0.5 transition-colors",
        checked
          ? "[--ic-card:#ff642d] [--ic-border:#ff642d] [--ic-foreground:#ff3d00] [--ic-background:#ffffff]"
          : "[--ic-card:#8b8d98] [--ic-border:#8b8d98] [--ic-foreground:#60646c] [--ic-background:#ffffff]"
      )}
    >
      <span className="flex w-full items-center">
        <span
          className={cn(
            "block h-4 w-4 rounded-full bg-white shadow-xs transition-transform duration-150",
            checked ? "translate-x-5" : "translate-x-0.5"
          )}
        />
      </span>
    </OriginButton>
  );
}
