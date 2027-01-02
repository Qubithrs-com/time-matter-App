/**
 * Always returns false now that the native app lives in `android/`.
 */
export function isNativeApp(): boolean {
  return false;
}

/**
 * No-op kept for compatibility.
 */
export async function initNativeShell(): Promise<void> {
  // No-op on web.
}
