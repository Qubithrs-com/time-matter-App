import { calculateEmi, estimateEligibility } from "./financial-engine.ts";
import type { JobPosition } from "./types.ts";

const LOCAL_ENQUIRIES_KEY = "tm_offline_enquiries_v1";
const LOCAL_GRIEVANCES_KEY = "tm_offline_grievances_v1";

const DEFAULT_POSITIONS: JobPosition[] = [];

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function readJsonArray(key: string): unknown[] {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveToLocalQueue(key: string, item: unknown): void {
  try {
    const existing = readJsonArray(key);
    existing.unshift(item);
    window.localStorage.setItem(key, JSON.stringify(existing.slice(0, 50)));
  } catch {
    // Ignore storage quota/availability errors.
  }
}

/**
 * Handles supported API routes locally inside standalone native/offline builds
 * when no backend server is configured or reachable.
 */
export async function handleStandaloneApiRequest(
  pathname: string,
  init?: RequestInit
): Promise<Response | null> {
  const method = (init?.method || "GET").toUpperCase();

  if (pathname === "/api/v1/health" && method === "GET") {
    return jsonResponse({ status: "ok", mode: "standalone-local" });
  }

  if (pathname === "/api/v1/auth/me" && method === "GET") {
    return jsonResponse({ user: null });
  }

  if (pathname === "/api/v1/hr/jobs" && method === "GET") {
    return jsonResponse({ positions: DEFAULT_POSITIONS });
  }

  if (pathname === "/api/v1/financial/calculate" && method === "POST") {
    try {
      const body = typeof init?.body === "string" ? JSON.parse(init.body) : {};
      if (body?.mode === "EMI") return jsonResponse(calculateEmi(body, true));
      return jsonResponse(estimateEligibility(body));
    } catch {
      return jsonResponse({ error: "Invalid calculation parameters." }, 400);
    }
  }

  if (pathname === "/api/v1/public/enquiry" && method === "POST") {
    try {
      const body = typeof init?.body === "string" ? JSON.parse(init.body) : {};
      const id = `local-enq-${Date.now()}`;
      const record = { ...body, id, createdAt: new Date().toISOString(), offlineQueued: true };
      saveToLocalQueue(LOCAL_ENQUIRIES_KEY, record);
      return jsonResponse({ enquiry: record }, 201);
    } catch {
      return jsonResponse({ error: "Could not save enquiry locally." }, 400);
    }
  }

  if (pathname === "/api/v1/public/grievance" && method === "POST") {
    try {
      const body = typeof init?.body === "string" ? JSON.parse(init.body) : {};
      const ticketNumber = `GRV-LOCAL-${String(Date.now()).slice(-4)}`;
      const record = {
        ...body,
        id: `local-grv-${Date.now()}`,
        ticketNumber,
        status: "OPEN",
        createdAt: new Date().toISOString(),
        offlineQueued: true,
      };
      saveToLocalQueue(LOCAL_GRIEVANCES_KEY, record);
      return jsonResponse({ grievance: record }, 201);
    } catch {
      return jsonResponse({ error: "Could not save grievance locally." }, 400);
    }
  }

  return null;
}
