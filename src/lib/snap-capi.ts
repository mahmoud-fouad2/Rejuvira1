/** Server-only Snap CAPI v3. Credentials must never be NEXT_PUBLIC variables. */
import { isIP } from "node:net";
import {
  cleanSnapClickId,
  getStoredSnapClickId,
  snapClickIdFromUrl,
} from "./snap-click-attribution.ts";

export type SnapSignUpPayload = {
  dedupId: string;
  ip?: string | undefined;
  userAgent?: string | undefined;
  clickId?: string | undefined;
  cookieId?: string | undefined;
  trackingDisabled?: boolean | undefined;
};

function cleanIdentifier(value: string | undefined) {
  const clean = value?.trim();
  return clean && /^[a-zA-Z0-9_.:-]{1,250}$/.test(clean) ? clean : undefined;
}

/** Read only Snap matching signals; never forward a medical page URL/query. */
export function getSnapRequestSignals(request: Request) {
  let clickId: string | undefined;
  for (const candidate of [
    request.headers.get("x-rejuvera-current-url"),
    request.headers.get("referer"),
    request.url,
  ]) {
    if (!candidate) continue;
    try {
      const url = new URL(candidate);
      clickId = snapClickIdFromUrl(url);
      if (clickId) break;
    } catch {
      /* Ignore malformed URLs without logging their contents. */
    }
  }
  const scid = request.headers
    .get("cookie")
    ?.split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith("_scid="));
  let cookieId: string | undefined;
  try {
    cookieId = cleanIdentifier(
      scid ? decodeURIComponent(scid.slice(6)) : undefined,
    );
  } catch {
    /* Ignore malformed cookie values. */
  }
  return {
    clickId: clickId ?? getStoredSnapClickId(request.headers),
    cookieId,
    userAgent: request.headers.get("user-agent") ?? undefined,
    trackingDisabled:
      request.headers.get("sec-gpc") === "1" ||
      request.headers.get("dnt") === "1",
  };
}

export function buildSnapSignUpEvent(
  payload: SnapSignUpPayload,
  now = Date.now(),
) {
  const userData: Record<string, string> = {};
  if (payload.ip && isIP(payload.ip)) userData.client_ip_address = payload.ip;
  if (payload.userAgent?.trim())
    userData.client_user_agent = payload.userAgent.trim().slice(0, 1000);
  const clickId = cleanSnapClickId(payload.clickId);
  const cookieId = cleanIdentifier(payload.cookieId);
  if (clickId) userData.sc_click_id = clickId;
  if (cookieId) userData.sc_cookie1 = cookieId;

  return {
    event_name: "SIGN_UP",
    action_source: "WEB",
    event_time: Math.floor(now / 1000),
    // CAPI v3 requires this at event level, NOT inside custom_data.
    event_id: payload.dedupId,
    event_source_url: "https://rejuvera.sa/",
    user_data: userData,
  };
}

/** Fail open: a tracking outage must never turn a saved lead into a form error. */
export async function sendSnapSignUpCapi(
  payload: SnapSignUpPayload,
): Promise<boolean> {
  const pixelId = process.env.SNAP_PIXEL_ID?.trim();
  const token = process.env.SNAP_CAPI_TOKEN?.trim();
  if (payload.trackingDisabled) {
    console.info("[snap-capi] SIGN_UP skipped (privacy)");
    return false;
  }
  if (!pixelId || !token || !payload.dedupId?.trim()) {
    console.info("[snap-capi] SIGN_UP skipped (configuration or missing ID)");
    return false;
  }
  const event = buildSnapSignUpEvent(payload);
  // Snap requires IP + user-agent (or hashed PII). Use technical matching only.
  if (
    !event.user_data.client_ip_address ||
    !event.user_data.client_user_agent
  ) {
    console.info("[snap-capi] SIGN_UP skipped (missing technical signals)");
    return false;
  }
  // The validation endpoint is isolated from production ingestion.
  const validateOnly = Boolean(process.env.SNAP_TEST_EVENT_CODE?.trim());
  const operation = validateOnly ? "validation" : "SIGN_UP";
  const endpoint = new URL(
    `https://tr.snapchat.com/v3/${encodeURIComponent(pixelId)}/events${validateOnly ? "/validate" : ""}`,
  );
  endpoint.searchParams.set("access_token", token);
  // Freeze the event ID, time and body before retrying: an ambiguous timeout
  // may already have reached Snap, so retry the same event rather than a new one.
  const body = JSON.stringify({ data: [event] });
  for (let attempt = 0; attempt < 2; attempt += 1) {
    let retryDelay = 500;
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body,
        signal: AbortSignal.timeout(5000),
      });
      if (res.ok) {
        // A connection can break after HTTP headers arrive. Retry with the
        // same event ID on transport failure, never on an explicit rejection.
        const result = (await res.json()) as {
          status?: string;
          test_event?: boolean;
        } | null;
        if (
          result?.status === "VALID" &&
          (validateOnly || !result.test_event)
        ) {
          console.info(`[snap-capi] ${operation} accepted`);
          return true;
        }
      } else {
        await res.body?.cancel().catch(() => {});
      }
      const retryAfter = res.headers.get("retry-after");
      if (retryAfter) {
        const seconds = Number(retryAfter);
        retryDelay = Number.isFinite(seconds)
          ? Math.max(0, seconds * 1000)
          : Math.max(0, Date.parse(retryAfter) - Date.now());
      }
      const transient = [408, 429, 500, 502, 503, 504].includes(res.status);
      if (
        !transient ||
        attempt === 1 ||
        !Number.isFinite(retryDelay) ||
        retryDelay > 2000
      ) {
        // Never log the URL/token, response body, or visitor matching data.
        console.warn(`[snap-capi] ${operation} rejected (HTTP ${res.status})`);
        return false;
      }
    } catch {
      if (attempt === 1) {
        console.warn(`[snap-capi] ${operation} delivery failed or timed out`);
        return false;
      }
    }
    // Runs only in the existing after-response task; never delays booking success.
    await new Promise((resolve) => setTimeout(resolve, retryDelay));
  }
  return false;
}
