import type { ReactNode } from "react";

/**
 * Pass-through shell for the web app. The native mobile app lives in `android/`.
 */
export function MobileAppShell({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
