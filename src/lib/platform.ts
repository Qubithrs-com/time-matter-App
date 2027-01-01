import { Capacitor } from "@capacitor/core";
import { StatusBar, Style } from "@capacitor/status-bar";

/**
 * Returns true when running inside the native Android or iOS Capacitor shell.
 */
export function isNativeApp(): boolean {
  try {
    return Capacitor.isNativePlatform();
  } catch {
    return false;
  }
}

/**
 * Configures native status bar styling to match the dark app shell.
 */
export async function initNativeShell(): Promise<void> {
  if (!isNativeApp()) return;
  document.documentElement.classList.add("native-app");
  try {
    await StatusBar.setOverlaysWebView({ overlay: false });
    await StatusBar.setStyle({ style: Style.Dark });
    await StatusBar.setBackgroundColor({ color: "#0a0a0a" });
  } catch {
    // Ignore on platforms/emulators that do not support StatusBar APIs.
  }
}
