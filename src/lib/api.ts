const RAW_BASE_URL = import.meta.env.VITE_API_BASE_URL || "";
export const API_BASE_URL = RAW_BASE_URL.replace(/\/+$/, "");

/**
 * Resolves relative `/api/...` paths against `VITE_API_BASE_URL` when running
 * inside a native Capacitor shell or against a separate backend origin.
 */
export function apiUrl(path: string): string {
  if (!path.startsWith("/")) return path;
  return API_BASE_URL ? `${API_BASE_URL}${path}` : path;
}

/**
 * Patches `window.fetch` once at startup so relative `/api/...` calls
 * automatically target `VITE_API_BASE_URL` with credentials included.
 */
export function installMobileApiFetch(): void {
  if (typeof window === "undefined" || !API_BASE_URL) return;
  const originalFetch = window.fetch.bind(window);

  window.fetch = (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    if (typeof input === "string" && input.startsWith("/api")) {
      return originalFetch(apiUrl(input), {
        credentials: "include",
        ...init,
      });
    }
    if (input instanceof URL && input.pathname.startsWith("/api") && input.origin === window.location.origin) {
      return originalFetch(apiUrl(`${input.pathname}${input.search}`), {
        credentials: "include",
        ...init,
      });
    }
    return originalFetch(input, init);
  };
}
