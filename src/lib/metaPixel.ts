const DEFAULT_META_PIXEL_ID = "1157989600449506";

const configuredPixelId = process.env.NEXT_PUBLIC_META_PIXEL_ID?.trim();

export const META_PIXEL_ID =
  configuredPixelId && /^\d+$/.test(configuredPixelId)
    ? configuredPixelId
    : DEFAULT_META_PIXEL_ID;

export type MetaStandardEvent =
  | "PageView"
  | "ViewContent"
  | "InitiateCheckout"
  | "Lead"
  | "Purchase"
  | "Contact";

export type MetaEventParams = {
  content_name?: string;
  content_category?: string;
  content_type?: string;
  currency?: string;
  value?: number;
  num_items?: number;
  order_id?: string;
  [key: string]: unknown;
};

type FbqFunction = (
  command: "init" | "track" | "trackCustom",
  eventOrId: string,
  params?: Record<string, unknown>,
  options?: { eventID?: string }
) => void;

declare global {
  interface Window {
    fbq?: FbqFunction;
    _fbq?: FbqFunction;
  }
}

/**
 * Safely fires a Meta Pixel standard event in the browser.
 * No-ops on SSR or when blocked by privacy/ad-blocker extensions.
 */
export function trackMetaEvent(
  eventName: MetaStandardEvent,
  params?: MetaEventParams,
  options?: { eventID?: string }
): void {
  if (typeof window === "undefined" || typeof window.fbq !== "function") {
    return;
  }

  try {
    if (options?.eventID) {
      window.fbq("track", eventName, params ?? {}, { eventID: options.eventID });
    } else if (params) {
      window.fbq("track", eventName, params);
    } else {
      window.fbq("track", eventName);
    }
  } catch {
    // Never let analytics failures interrupt checkout or UI flows.
  }
}
