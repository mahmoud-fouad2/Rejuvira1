"use client";

import { REJUVERA_SNAP_PIXEL_ID } from "./snap-integration.ts";

type SnaptrFn = (...args: unknown[]) => void;
declare global {
  interface Window {
    snaptr?: SnaptrFn;
  }
}

const deliveredSignUps = new Set<string>();
const pendingSignUps = new Set<string>();
const privateRoute =
  /^\/(?:admin|login|patient-login|portal|api|forbidden)(?:\/|$)/;

function optedOut() {
  return (
    typeof navigator !== "undefined" &&
    (navigator.doNotTrack === "1" ||
      (navigator as Navigator & { globalPrivacyControl?: boolean })
        .globalPrivacyControl)
  );
}

// Use only versions explicitly reported by the browser. Chromium's reduced
// Android UA always says "Android 10; K" regardless of the actual device.
function mobileOS(userAgent: string) {
  const ios =
    /\b(?:CPU (?:iPhone )?OS|iPhone OS|iOS) (\d+(?:[._]\d+){0,2})(?=[ ;)\/]|$)/i.exec(
      userAgent,
    );
  if (ios?.[1])
    return { os_type: "iOS", os_version: ios[1].replaceAll("_", ".") };
  const android = /\bAndroid (\d+(?:\.\d+){0,2})(?=[;) ])/i.exec(userAgent);
  if (android?.[1] && !/\bAndroid 10; K\)/i.test(userAgent))
    return { os_type: "Android", os_version: android[1] };
  return {};
}

/** GTM owns the first view; call only after a public client-side route change. */
export function fireSnapRoutePageView(pathname: string): () => void {
  if (typeof window === "undefined" || privateRoute.test(pathname))
    return () => {};
  let canceled = false;
  let timer: number | undefined;
  function dispatch(attempt = 0) {
    if (canceled || optedOut() || window.location.pathname !== pathname) return;
    if (typeof window.snaptr === "function") {
      try {
        window.snaptr("track", REJUVERA_SNAP_PIXEL_ID, "PAGE_VIEW");
      } catch {
        // A tracker failure must not interrupt navigation or the booking form.
      }
      return;
    }
    if (attempt < 20)
      timer = window.setTimeout(() => dispatch(attempt + 1), 250);
  }
  dispatch();
  return () => {
    canceled = true;
    if (timer !== undefined) window.clearTimeout(timer);
  };
}

/** A saved lead only: no patient fields, medical parameters or invented value. */
export function fireSnapSignUp(dedupId: string): void {
  if (typeof window === "undefined" || !dedupId?.trim()) return;
  const id = dedupId.trim();
  if (deliveredSignUps.has(id) || pendingSignUps.has(id)) return;
  pendingSignUps.add(id);
  let timer: number | undefined;
  const initialPath = window.location?.pathname;
  const deadline = Date.now() + 60_000;
  let waitingForLoad = false;

  // A script can finish between polling ticks. Flush when GTM loads or
  // the tab is hidden without scheduling a second retry chain.
  function onReady() {
    if (typeof window.snaptr === "function") dispatch();
  }
  function finish() {
    pendingSignUps.delete(id);
    if (timer !== undefined) window.clearTimeout(timer);
    if (typeof document !== "undefined") {
      document.removeEventListener("load", onReady, true);
      document.removeEventListener("visibilitychange", onReady);
    }
  }
  function dispatch(attempt = 0) {
    if (!pendingSignUps.has(id)) return;
    const path = window.location?.pathname;
    if (
      optedOut() ||
      privateRoute.test(path ?? "") ||
      Date.now() >= deadline ||
      (waitingForLoad && path !== initialPath)
    ) {
      finish();
      return;
    }
    if (typeof window.snaptr === "function") {
      finish();
      // Explicit asset targeting avoids broadcasting the lead to another pixel.
      // This ID must equal event_id in the server's SIGN_UP CAPI event.
      try {
        window.snaptr("track", REJUVERA_SNAP_PIXEL_ID, "SIGN_UP", {
          client_dedup_id: id,
          sign_up_method: "web_form",
          success: true,
          ...mobileOS(
            typeof navigator === "undefined" ? "" : navigator.userAgent || "",
          ),
        });
      } catch {
        // CAPI remains independent; a browser SDK error must never fail a saved lead.
        return;
      }
      deliveredSignUps.add(id);
      return;
    }
    // GTM owns initialization. Wait briefly without blocking the booking UI.
    if (attempt < 45) {
      if (attempt === 0 && typeof document !== "undefined") {
        document.addEventListener("load", onReady, true);
        document.addEventListener("visibilitychange", onReady);
      }
      timer = window.setTimeout(
        () => dispatch(attempt + 1),
        attempt < 20 ? 250 : 1000,
      );
    } else if (attempt === 45 && path === initialPath) {
      // Keep the existing load listener for late scripts, without polling
      // indefinitely or persisting receipts in browser storage.
      waitingForLoad = true;
      timer = window.setTimeout(finish, Math.max(0, deadline - Date.now()));
    } else {
      finish();
    }
  }
  dispatch();
}
