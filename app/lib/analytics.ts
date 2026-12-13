export type AnalyticsEventParams = Record<
  string,
  string | number | boolean | undefined
>;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

const RAW_GA_ID = process.env.NEXT_PUBLIC_GA_ID?.trim() ?? "";

/**
 * Validated GA4 Measurement ID (e.g. "G-XXXXXXXXXX"), or empty string if unset.
 */
export const GA_MEASUREMENT_ID = /^G-[A-Z0-9]+$/i.test(RAW_GA_ID)
  ? RAW_GA_ID
  : "";

/**
 * Safely sends a custom event to Google Analytics 4.
 * No-ops cleanly during SSR, local dev without NEXT_PUBLIC_GA_ID, or when blocked.
 */
export function trackEvent(
  eventName: string,
  params?: AnalyticsEventParams,
): void {
  if (typeof window === "undefined" || typeof window.gtag !== "function") {
    return;
  }
  const cleanParams: Record<string, string | number | boolean> = {};
  if (params) {
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined) {
        cleanParams[key] = value;
      }
    }
  }
  window.gtag("event", eventName, cleanParams);
}
