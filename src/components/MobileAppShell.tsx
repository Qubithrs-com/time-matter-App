import { useEffect, type ReactNode } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { App as CapacitorApp } from "@capacitor/app";
import {
  Briefcase,
  Calculator,
  ChevronLeft,
  FilePlus2,
  Home,
  Phone,
  UserCircle2,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { initNativeShell, isNativeApp } from "@/lib/platform";
import { cn } from "@/lib/utils";

const ROOT_TAB_PATHS = new Set(["/", "/services", "/emi-calculator", "/apply", "/login", "/portal"]);

function getScreenTitle(pathname: string): string {
  if (pathname === "/") return "Time Matter";
  if (pathname === "/services") return "Loan Products";
  if (pathname.startsWith("/loans/")) return "Loan Details";
  if (pathname === "/services/insurance") return "Insurance";
  if (pathname === "/services/credit-cards") return "Credit Cards";
  if (pathname === "/emi-calculator") return "EMI Calculator";
  if (pathname === "/eligibility-calculator") return "Eligibility";
  if (pathname === "/apply") return "Apply for Loan";
  if (pathname === "/login") return "Sign In";
  if (pathname === "/register") return "Create Account";
  if (pathname === "/portal") return "Customer Portal";
  if (pathname === "/employee") return "Employee Portal";
  if (pathname === "/admin") return "Admin Console";
  if (pathname === "/hr") return "HR Console";
  if (pathname === "/contact") return "Support";
  if (pathname === "/faqs") return "FAQs";
  if (pathname === "/about") return "About Us";
  return "Time Matter";
}

const TABS = [
  { label: "Home", to: "/", icon: Home, match: (p: string) => p === "/" },
  {
    label: "Loans",
    to: "/services",
    icon: Briefcase,
    match: (p: string) => p.startsWith("/services") || p.startsWith("/loans/"),
  },
  {
    label: "EMI",
    to: "/emi-calculator",
    icon: Calculator,
    match: (p: string) => p.includes("calculator"),
  },
  { label: "Apply", to: "/apply", icon: FilePlus2, match: (p: string) => p === "/apply" },
  {
    label: "Portal",
    to: "/login",
    icon: UserCircle2,
    match: (p: string) => ["/login", "/register", "/portal", "/employee", "/admin", "/hr"].includes(p),
  },
];

export function MobileAppShell({ children }: { children: ReactNode }) {
  const native = isNativeApp();
  const { pathname } = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (!native) return;
    void initNativeShell();
  }, [native]);

  useEffect(() => {
    if (!native) return;
    let handle: { remove: () => Promise<void> } | undefined;

    void CapacitorApp.addListener("backButton", () => {
      if (!ROOT_TAB_PATHS.has(pathname)) {
        navigate(-1);
        return;
      }
      if (pathname !== "/") {
        navigate("/");
        return;
      }
      void CapacitorApp.exitApp();
    }).then((listener) => {
      handle = listener;
    });

    return () => {
      void handle?.remove();
    };
  }, [native, pathname, navigate]);

  if (!native) {
    return <>{children}</>;
  }

  const isRootTab = ROOT_TAB_PATHS.has(pathname);
  const title = getScreenTitle(pathname);

  return (
    <div className="flex min-h-screen flex-col">
      {/* Native App Top Bar */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0a0a0a]/90 pt-[env(safe-area-inset-top)] backdrop-blur-xl">
        <div className="flex h-14 items-center justify-between px-4">
          <div className="flex min-w-0 items-center gap-2.5">
            {!isRootTab ? (
              <button
                type="button"
                aria-label="Go back"
                onClick={() => navigate(-1)}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/5 text-[#fcfcfd] active:scale-95"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
            ) : null}

            {pathname === "/" ? (
              <BrandLogo variant="header" />
            ) : (
              <span className="truncate text-base font-semibold tracking-tight text-[#fcfcfd]">
                {title}
              </span>
            )}
          </div>

          <Link
            to="/contact"
            aria-label="Support"
            className="flex h-9 items-center gap-1.5 rounded-full border border-white/12 bg-white/5 px-3 text-xs font-medium text-[#fcfcfd] active:scale-95"
          >
            <Phone className="h-3.5 w-3.5 text-[#ff6b18]" />
            <span>Help</span>
          </Link>
        </div>
      </header>

      {/* Scrollable App Content */}
      <div className="flex-1 pb-[calc(4.75rem+env(safe-area-inset-bottom))]">{children}</div>

      {/* Native Bottom Tab Bar */}
      <nav
        aria-label="Primary App Navigation"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-white/12 bg-[#0a0a0a]/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-2xl"
      >
        <div className="mx-auto grid h-16 max-w-lg grid-cols-5 items-center px-1">
          {TABS.map((tab) => {
            const active = tab.match(pathname);
            const Icon = tab.icon;
            return (
              <Link
                key={tab.to}
                to={tab.to}
                className={cn(
                  "relative flex h-full flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors active:scale-95",
                  active ? "text-[#ff6b18]" : "text-[#8b8d98]"
                )}
              >
                {active && (
                  <span className="absolute top-0 h-0.5 w-8 rounded-full bg-[#ff6b18]" />
                )}
                <Icon className="h-5 w-5" />
                <span>{tab.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
