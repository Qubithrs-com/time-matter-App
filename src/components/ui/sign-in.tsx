"use client";

import * as React from "react";
import { Link } from "react-router-dom";
import { Eye, EyeOff, KeyRound, Mail, Sparkles } from "lucide-react";
import { useTheme } from "next-themes";

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { OriginButton } from "@/components/ui/origin-button";
import { ORIGIN_BTN_DARK_GHOST, ORIGIN_BTN_SIGNAL } from "@/lib/button-presets";
import type { PublicUser } from "@/lib/types";
import { cn } from "@/lib/utils";

const GoogleIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
    <path
      fill="#EA4335"
      d="M12 10.2v3.9h5.4c-.2 1.3-1.5 3.8-5.4 3.8-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.7 3.3 14.6 2.4 12 2.4A9.6 9.6 0 0 0 2.4 12a9.6 9.6 0 0 0 9.6 9.6c5.5 0 9.2-3.9 9.2-9.4 0-.6-.1-1.1-.2-1.6H12Z"
    />
    <path
      fill="#34A853"
      d="M3.5 7.4l3.2 2.3A5.8 5.8 0 0 1 12 6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.7 3.3 14.6 2.4 12 2.4 8.2 2.4 5 4.5 3.5 7.4Z"
    />
    <path
      fill="#FBBC05"
      d="M12 21.6c2.5 0 4.7-.8 6.2-2.3l-2.9-2.4c-.8.6-1.9 1-3.3 1-2.5 0-4.7-1.7-5.5-4l-3.2 2.5C4.8 19.4 8.1 21.6 12 21.6Z"
    />
    <path
      fill="#4285F4"
      d="M21.2 12.2c0-.6-.1-1.1-.2-1.6H12v3.9h5.4c-.3 1.2-1 2.2-2 2.9l2.9 2.4c1.7-1.6 2.9-4 2.9-7.6Z"
    />
  </svg>
);

const MicrosoftIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
    <rect x="3" y="3" width="8.5" height="8.5" rx="1" fill="#F25022" />
    <rect x="12.5" y="3" width="8.5" height="8.5" rx="1" fill="#7FBA00" />
    <rect x="3" y="12.5" width="8.5" height="8.5" rx="1" fill="#00A4EF" />
    <rect x="12.5" y="12.5" width="8.5" height="8.5" rx="1" fill="#FFB900" />
  </svg>
);

const AppleIcon = ({ className }: { className?: string }) => {
  const { resolvedTheme } = useTheme();
  const isLight = resolvedTheme === "light";

  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={cn(isLight ? "text-[#111111]" : "text-[#fcfcfd]", className)}
      fill="currentColor"
    >
      <path d="M16.36 12.7c0-2.1 1.72-3.11 1.8-3.16-1-1.45-2.54-1.65-3.08-1.68-1.3-.13-2.56.78-3.22.78-.67 0-1.68-.76-2.77-.74-1.42.02-2.74.83-3.47 2.11-1.49 2.58-.38 6.4 1.06 8.49.71 1.02 1.55 2.17 2.66 2.13 1.07-.04 1.48-.69 2.77-.69 1.29 0 1.66.69 2.78.67 1.15-.02 1.87-1.04 2.57-2.06.82-1.19 1.15-2.34 1.17-2.4-.03-.01-2.27-.87-2.27-3.45Zm-2.12-6.2c.59-.71.99-1.7.88-2.69-.85.03-1.88.57-2.49 1.27-.54.62-1.02 1.63-.89 2.6.95.07 1.91-.48 2.5-1.18Z" />
    </svg>
  );
};

export interface AuthFormProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  title?: React.ReactNode;
  description?: React.ReactNode;
  email?: string;
  defaultEmail?: string;
  onEmailChange?: (email: string) => void;
  password?: string;
  onPasswordChange?: (password: string) => void;
  error?: string;
  loading?: boolean;
  submitLabel?: string;
  showRegisterLink?: boolean;
  registerHref?: string;
  onEmailSubmit?: (data: { email: string; password: string }) => void | Promise<void>;
  onAuthSuccess?: (user: PublicUser) => void;
  onSocialSignIn?: (provider: "google" | "microsoft" | "apple" | "sso") => void;
  onEmailLink?: () => void;
}

const AuthForm = React.forwardRef<HTMLDivElement, AuthFormProps>(
  (
    {
      className,
      title = "Sign in with email",
      description = "Access your Time Matter Digital Finance account and consent-verified vault.",
      email: controlledEmail,
      defaultEmail = "",
      onEmailChange,
      password: controlledPassword,
      onPasswordChange,
      error: externalError,
      loading: externalLoading,
      submitLabel = "Sign In",
      showRegisterLink = true,
      registerHref = "/register",
      onEmailSubmit,
      onAuthSuccess,
      onSocialSignIn,
      onEmailLink,
      ...props
    },
    ref
  ) => {
    const emailInputRef = React.useRef<HTMLInputElement>(null);
    const emailId = React.useId();
    const passwordId = React.useId();
    const [uncontrolledEmail, setUncontrolledEmail] = React.useState(defaultEmail);
    const [uncontrolledPassword, setUncontrolledPassword] = React.useState("");
    const [showPassword, setShowPassword] = React.useState(false);
    const [internalError, setInternalError] = React.useState("");
    const [infoMsg, setInfoMsg] = React.useState("");
    const [internalLoading, setInternalLoading] = React.useState(false);

    const emailValue = controlledEmail !== undefined ? controlledEmail : uncontrolledEmail;
    const passwordValue = controlledPassword !== undefined ? controlledPassword : uncontrolledPassword;
    const isLoading = externalLoading !== undefined ? externalLoading : internalLoading;
    const activeError = externalError !== undefined && externalError !== "" ? externalError : internalError;

    const handleEmailInput = (val: string) => {
      if (controlledEmail === undefined) setUncontrolledEmail(val);
      onEmailChange?.(val);
      if (internalError) setInternalError("");
    };

    const handlePasswordInput = (val: string) => {
      if (controlledPassword === undefined) setUncontrolledPassword(val);
      onPasswordChange?.(val);
      if (internalError) setInternalError("");
    };

    const handleFormSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      setInfoMsg("");
      setInternalError("");

      if (onEmailSubmit) {
        await onEmailSubmit({ email: emailValue, password: passwordValue });
        return;
      }

      setInternalLoading(true);
      try {
        const res = await fetch("/api/v1/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: emailValue, password: passwordValue }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Invalid email or password.");
        onAuthSuccess?.(data.user as PublicUser);
      } catch (err) {
        setInternalError(err instanceof Error ? err.message : "Unable to sign in.");
      } finally {
        setInternalLoading(false);
      }
    };

    const handleSocialClick = (provider: "google" | "microsoft" | "apple" | "sso") => {
      if (onSocialSignIn) {
        onSocialSignIn(provider);
        return;
      }
      const label =
        provider === "sso"
          ? "Enterprise SSO"
          : `${provider.charAt(0).toUpperCase() + provider.slice(1)} OAuth`;
      setInfoMsg(
        `${label} requires tenant IdP keys in production. Sign in below with your registered email and password.`
      );
      emailInputRef.current?.focus();
    };

    const handleEmailLinkClick = () => {
      if (onEmailLink) {
        onEmailLink();
        return;
      }
      setInfoMsg(
        "Passwordless magic-link emails require SMTP credentials in production. Enter your password or pick a sandbox role on /login."
      );
      emailInputRef.current?.focus();
    };

    const socialBtnClass =
      "h-10 w-full rounded-xl px-0 text-xs font-medium [--ic-background:#ffffff] [--ic-border:rgba(255,255,255,0.12)] [--ic-card-foreground:#fcfcfd] [--ic-card:rgba(255,255,255,0.05)] [--ic-foreground:#ff3d00]";

    return (
      <Card
        ref={ref}
        className={cn(
          "relative mx-auto w-full max-w-md overflow-hidden rounded-[22px] border border-white/12 bg-[linear-gradient(155deg,rgba(18,20,27,0.92)_0%,rgba(10,11,15,0.88)_100%)] text-[#fcfcfd] shadow-[0_28px_80px_-24px_rgba(0,0,0,0.92),inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-2xl",
          className
        )}
        {...props}
      >
        <CardHeader className="space-y-1.5 p-6 pb-4 text-left sm:px-7 sm:pt-7">
          <CardTitle className="text-[22px] font-semibold tracking-tight text-[#fcfcfd] sm:text-2xl">
            {title}
          </CardTitle>
          <CardDescription className="text-sm leading-relaxed text-[#8b8d98]">
            {description}
          </CardDescription>
        </CardHeader>

        <CardContent className="px-6 pb-5 sm:px-7">
          <div className="space-y-4">
            {/* Social Sign-in */}
            <div className="space-y-2">
              <Label className="text-xs font-medium text-[#8b8d98]">Sign in with</Label>
              <div className="grid grid-cols-4 gap-2">
                <OriginButton
                  type="button"
                  aria-label="Sign in with Google"
                  onClick={() => handleSocialClick("google")}
                  className={socialBtnClass}
                >
                  <GoogleIcon className="h-4 w-4" />
                </OriginButton>
                <OriginButton
                  type="button"
                  aria-label="Sign in with Microsoft"
                  onClick={() => handleSocialClick("microsoft")}
                  className={socialBtnClass}
                >
                  <MicrosoftIcon className="h-4 w-4" />
                </OriginButton>
                <OriginButton
                  type="button"
                  aria-label="Sign in with Apple"
                  onClick={() => handleSocialClick("apple")}
                  className={socialBtnClass}
                >
                  <AppleIcon className="h-[18px] w-[18px]" />
                </OriginButton>
                <OriginButton
                  type="button"
                  aria-label="Sign in with SSO"
                  onClick={() => handleSocialClick("sso")}
                  className={socialBtnClass}
                >
                  <KeyRound className="h-4 w-4" />
                  <span className="ml-1">SSO</span>
                </OriginButton>
              </div>
            </div>

            {/* Divider */}
            <div className="relative py-0.5">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-white/12" />
              </div>
              <div className="relative flex justify-center font-mono text-[11px] uppercase tracking-wider">
                <span className="rounded bg-[#111319] px-2.5 text-[#8b8d98]">or</span>
              </div>
            </div>

            {activeError && (
              <div className="rounded-xl border border-rose-500/35 bg-rose-500/15 px-3.5 py-2.5 text-xs font-medium text-rose-200">
                {activeError}
              </div>
            )}

            {infoMsg && (
              <div className="rounded-xl border border-[#ff3d00]/35 bg-[#ff3d00]/12 px-3.5 py-2.5 text-xs leading-relaxed text-[#ff8b66]">
                {infoMsg}
              </div>
            )}

            {/* Email Form */}
            <form onSubmit={handleFormSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor={emailId} className="text-xs font-medium text-[#d1d5db]">
                  Email
                </Label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8b8d98]" />
                  <Input
                    ref={emailInputRef}
                    id={emailId}
                    name="email"
                    type="email"
                    value={emailValue}
                    onChange={(e) => handleEmailInput(e.target.value)}
                    placeholder="name@company.com"
                    className="pl-10"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor={passwordId} className="text-xs font-medium text-[#d1d5db]">
                    Password
                  </Label>
                  <Link
                    to="/contact"
                    className="text-xs font-medium text-[#ff6b18] transition-colors hover:text-[#ff8b66] hover:underline"
                  >
                    Forgot password?
                  </Link>
                </div>
                <div className="relative">
                  <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8b8d98]" />
                  <Input
                    id={passwordId}
                    name="password"
                    type={showPassword ? "text" : "password"}
                    value={passwordValue}
                    onChange={(e) => handlePasswordInput(e.target.value)}
                    placeholder="Enter your password"
                    className="pl-10 pr-11"
                    required
                  />
                  <OriginButton
                    type="button"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-1.5 top-1/2 h-8 w-8 -translate-y-1/2 rounded-lg p-0 [--ic-background:#111319] [--ic-border:transparent] [--ic-card-foreground:#8b8d98] [--ic-card:transparent] [--ic-foreground:rgba(255,255,255,0.12)]"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </OriginButton>
                </div>
              </div>

              <OriginButton
                type="submit"
                loading={isLoading}
                className={`h-11 w-full rounded-xl text-sm font-semibold ${ORIGIN_BTN_SIGNAL}`}
              >
                {isLoading ? "Signing in..." : submitLabel}
              </OriginButton>
            </form>
          </div>
        </CardContent>

        <CardFooter className="flex-col items-stretch space-y-3.5 px-6 pb-6 pt-0 sm:px-7 sm:pb-7">
          <OriginButton
            type="button"
            onClick={handleEmailLinkClick}
            className={`h-10 w-full rounded-xl text-xs font-medium ${ORIGIN_BTN_DARK_GHOST}`}
          >
            <Sparkles className="h-3.5 w-3.5 text-[#ff6b18]" />
            Or email me a link
          </OriginButton>

          {showRegisterLink && (
            <p className="text-center text-xs text-[#8b8d98]">
              New customer?{" "}
              <Link
                to={registerHref}
                className="font-semibold text-[#ff6b18] transition-colors hover:text-[#ff8b66] hover:underline"
              >
                Create an account
              </Link>
            </p>
          )}

          <p className="w-full text-center text-[11px] leading-relaxed text-[#777e8b]">
            By logging in, you agree to our{" "}
            <Link to="/terms" className="underline transition-colors hover:text-[#fcfcfd]">
              Terms of Service
            </Link>{" "}
            &amp;{" "}
            <Link to="/privacy" className="underline transition-colors hover:text-[#fcfcfd]">
              Privacy Policy
            </Link>
            .
          </p>
        </CardFooter>
      </Card>
    );
  }
);
AuthForm.displayName = "AuthForm";

export { AuthForm };
