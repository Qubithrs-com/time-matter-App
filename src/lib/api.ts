import { isNativeApp } from "./platform";
import { handleStandaloneApiRequest } from "./local-fallback";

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
 * Safely parses a JSON response body, returning a friendly error message when
 * an upstream proxy or static host returns HTML / empty bodies instead of JSON.
 */
export async function safeReadJson<T = Record<string, unknown>>(
  res: Response
): Promise<T> {
  const contentType = res.headers.get("content-type") || "";
  if (!contentType.includes("application/json")) {
    throw new Error(
      res.ok
        ? "Unexpected response from server. Ensure the API backend is running."
        : `Service unavailable (HTTP ${res.status}). Ensure the API backend is reachable.`
    );
  }
  try {
    return (await res.json()) as T;
  } catch {
    throw new Error("Invalid response received from server.");
  }
}

/**
 * Patches `window.fetch` once at startup so relative `/api/...` calls:
 * - target `VITE_API_BASE_URL` (with credentials) when configured, and
 * - gracefully fall back to local on-device handlers inside standalone native
 *   builds when no backend URL is set or the server is unreachable.
 */
export function installMobileApiFetch(): void {
  if (typeof window === "undefined") return;
  const native = isNativeApp();
  if (!API_BASE_URL && !native) return;

  const originalFetch = window.fetch.bind(window);

  window.fetch = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    let apiPath: string | null = null;
    if (typeof input === "string" && input.startsWith("/api")) {
      apiPath = input;
    } else if (
      input instanceof URL &&
      input.pathname.startsWith("/api") &&
      input.origin === window.location.origin
    ) {
      apiPath = `${input.pathname}${input.search}`;
    }

    if (!apiPath) {
      return originalFetch(input, init);
    }

    const pathnameOnly = apiPath.split("?")[0];

    if (native && !API_BASE_URL) {
      const localRes = await handleStandaloneApiRequest(pathnameOnly, init);
      if (localRes) return localRes;
    }

    if (API_BASE_URL) {
      try {
        return await originalFetch(apiUrl(apiPath), {
          credentials: "include",
          ...init,
        });
      } catch (err) {
        if (native) {
          const localRes = await handleStandaloneApiRequest(pathnameOnly, init);
          if (localRes) return localRes;
        }
        throw err;
      }
    }

    return originalFetch(input, init);
  };
}
