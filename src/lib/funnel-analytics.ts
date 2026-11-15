/**
 * WATECH SALES FUNNEL TELEMETRY & EVENT TRACKING
 *
 * Privacy-safe, lightweight, client-side event tracking.
 * Never collects sensitive personal data (e.g. passwords, financial details).
 * Used for conversion rate optimization and funnel leak analysis.
 */

export type FunnelEventName =
  | "funnel_page_viewed"
  | "funnel_problem_selected"
  | "funnel_pathway_chosen"
  | "funnel_diagnostic_started"
  | "funnel_diagnostic_completed"
  | "funnel_package_selected"
  | "funnel_service_added"
  | "funnel_service_removed"
  | "funnel_quotation_submitted";

export interface FunnelEventPayload {
  [key: string]: string | number | boolean | undefined | null;
}

const STORAGE_KEY = "watech_funnel_events";
const MAX_STORED_EVENTS = 50;

export function trackFunnelEvent(
  eventName: FunnelEventName,
  payload?: FunnelEventPayload
): void {
  if (typeof window === "undefined") return;

  const eventRecord = {
    event: eventName,
    payload: payload || {},
    timestamp: new Date().toISOString(),
    url: window.location.pathname,
  };

  // 1. Console logging for active engineering & CRO verification
  if (process.env.NODE_ENV !== "production") {
    console.info(`[FunnelTelemetry] ${eventName}:`, eventRecord);
  }

  // 2. Safe local session persistence for audit
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    const existing = raw ? JSON.parse(raw) : [];
    const updated = [eventRecord, ...existing].slice(0, MAX_STORED_EVENTS);
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // SessionStorage may fail in restricted/private modes
  }

  // 3. Optional Google Analytics / Tag Manager handoff if window.dataLayer exists
  try {
    const w = window as unknown as { dataLayer?: Record<string, unknown>[] };
    if (Array.isArray(w.dataLayer)) {
      w.dataLayer.push({
        event: eventName,
        ...payload,
      });
    }
  } catch {
    // Graceful no-op
  }
}

export function getFunnelEventsHistory(): Array<{
  event: string;
  payload: Record<string, unknown>;
  timestamp: string;
  url: string;
}> {
  if (typeof window === "undefined") return [];
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}
