import { NextResponse } from "next/server";
import type { NextFetchEvent, NextRequest } from "next/server";
import type { Session } from "next-auth";

import { auth } from "@/auth";
import { canAccessAdminRoute, getAdminHomePath } from "@/lib/admin-permissions";
import {
  buildCanonicalUrl,
  shouldRedirectToCanonicalHost,
} from "@/lib/canonical-host";
import { buildCsp } from "@/lib/csp";
import { metaClickCookieForRequest } from "@/lib/meta-click-attribution";
import { publicServiceSlug } from "@/lib/public-service-slug";
import { snapClickCookieForRequest } from "@/lib/snap-click-attribution";

/**
 * Request proxy:
 * 1. Canonical host redirect (legacy domains -> SITE_URL).
 * 2. Auth gate for `/admin/*` (redirect anon -> /login).
 * 3. Role-based gate for protected admin routes.
 * 4. Redirect already-authenticated users away from /login.
 * 5. Forward `x-pathname` / `x-url` for server components.
 * 6. Stamp a unique `x-request-id` for log correlation.
 * 7. For admin and authenticated areas, force `no-store` so sensitive data is
 *    never cached by intermediaries.
 */
function generateRequestId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return Math.random().toString(36).slice(2);
}

function firstHeaderValue(value: string | null) {
  return value?.split(",")[0]?.trim() || "";
}

function getRequestOrigin(request: Request, fallbackUrl: URL) {
  const host =
    firstHeaderValue(request.headers.get("x-forwarded-host")) ||
    firstHeaderValue(request.headers.get("host")) ||
    fallbackUrl.host;
  const proto =
    firstHeaderValue(request.headers.get("x-forwarded-proto")) ||
    fallbackUrl.protocol.replace(/:$/, "") ||
    "https";
  return `${proto}://${host}`;
}

function handleRequest(request: NextRequest, session: Session | null) {
  const { nextUrl } = request;
  const requestHost =
    firstHeaderValue(request.headers.get("x-forwarded-host")) ||
    firstHeaderValue(request.headers.get("host"));

  if (shouldRedirectToCanonicalHost(requestHost)) {
    return NextResponse.redirect(
      buildCanonicalUrl(nextUrl.pathname, nextUrl.search),
      308,
    );
  }

  // Repair the verified legacy breast-lift URL before rendering/streaming.
  if (nextUrl.pathname.startsWith("/services/")) {
    try {
      const slug = decodeURIComponent(
        nextUrl.pathname.slice("/services/".length),
      );
      const publicSlug = publicServiceSlug(slug);
      if (publicSlug !== slug) {
        return NextResponse.redirect(
          buildCanonicalUrl(`/services/${publicSlug}`, nextUrl.search),
          308,
        );
      }
    } catch {
      // Leave malformed encoded paths to the normal route handler.
    }
  }

  if (nextUrl.pathname === "/career") {
    return new Response(null, {
      status: 308,
      headers: { Location: `${getRequestOrigin(request, nextUrl)}/career/` },
    });
  }

  if (
    nextUrl.pathname !== "/" &&
    nextUrl.pathname.endsWith("/") &&
    !nextUrl.pathname.startsWith("/career/")
  ) {
    const path = nextUrl.pathname.replace(/\/+$/, "") || "/";
    return new Response(null, {
      status: 308,
      headers: {
        Location: `${getRequestOrigin(request, nextUrl)}${path}${nextUrl.search}`,
      },
    });
  }

  const requestId = request.headers.get("x-request-id") ?? generateRequestId();
  const currentOrigin = getRequestOrigin(request, nextUrl);

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-pathname", nextUrl.pathname);
  requestHeaders.set(
    "x-url",
    `${currentOrigin}${nextUrl.pathname}${nextUrl.search}`,
  );
  requestHeaders.set("x-request-id", requestId);

  const isAdminRoute = nextUrl.pathname.startsWith("/admin");
  const isLoginRoute = nextUrl.pathname.startsWith("/login");
  const isForbiddenRoute = nextUrl.pathname.startsWith("/forbidden");
  const isApiAdminRoute = nextUrl.pathname.startsWith("/api/admin");
  const isPortalRoute = nextUrl.pathname.startsWith("/portal");
  const isPatientLoginRoute = nextUrl.pathname.startsWith("/patient-login");
  const isApiPortalRoute = nextUrl.pathname.startsWith("/api/portal");
  const isAuthRoute = nextUrl.pathname.startsWith("/api/auth");
  const isLeadReceiptRoute = nextUrl.pathname.startsWith("/api/lead-receipt");
  const isWebhookRoute = nextUrl.pathname.startsWith("/api/webhooks");
  const hasAuthenticatedUser = Boolean(session?.user?.id);
  // Auth.js may clear/rotate a cookie even when a session is invalid. Patient
  // sessions are independent of Auth.js and must also bypass shared caches.
  const hasPrivateCookie =
    /(?:^|;\s*)(?:(?:__Secure-)?(?:authjs|next-auth)\.session-token(?:\.\d+)?|rejuvera_patient_session)=/.test(
      request.headers.get("cookie") || "",
    );

  const isSensitiveSurface =
    isAdminRoute ||
    isApiAdminRoute ||
    isLoginRoute ||
    isForbiddenRoute ||
    isPortalRoute ||
    isPatientLoginRoute ||
    isApiPortalRoute ||
    isAuthRoute ||
    isLeadReceiptRoute ||
    isWebhookRoute ||
    nextUrl.pathname.startsWith("/api/");

  // Fresh nonce per request for the CSP script-src. Set on the request
  // headers (not just the response) so Next's own renderer picks it up and
  // nonces its own internal scripts (hydration bootstrap, RSC streaming) —
  // without this, hydration silently breaks once a browser stops honoring
  // the 'unsafe-inline' fallback.
  const nonce = btoa(crypto.randomUUID());
  const cspValue = buildCsp(
    isAdminRoute ||
      isLoginRoute ||
      isForbiddenRoute ||
      isPortalRoute ||
      isPatientLoginRoute
      ? "frame-ancestors 'none'"
      : "frame-ancestors 'self' https://tagassistant.google.com https://*.google.com https://*.googleusercontent.com",
    nonce,
  );
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("Content-Security-Policy", cspValue);

  const privateRedirect = (url: URL) => {
    const response = NextResponse.redirect(url);
    response.headers.set("Cache-Control", "private, no-store");
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
    response.headers.set("Vary", "Cookie");
    response.headers.set("Content-Security-Policy", cspValue);
    return response;
  };

  if (isAdminRoute && !hasAuthenticatedUser) {
    const url = buildCanonicalUrl("/login");
    url.searchParams.set("redirect", nextUrl.pathname + nextUrl.search);
    return privateRedirect(url);
  }

  if (nextUrl.pathname === "/admin" && hasAuthenticatedUser) {
    const adminHomePath = getAdminHomePath(session?.user?.role);
    if (adminHomePath !== "/admin") {
      return privateRedirect(buildCanonicalUrl(adminHomePath));
    }
  }

  if (
    isAdminRoute &&
    !canAccessAdminRoute(nextUrl.pathname, session?.user?.role)
  ) {
    return privateRedirect(buildCanonicalUrl("/forbidden"));
  }

  if (isLoginRoute && hasAuthenticatedUser) {
    return privateRedirect(
      buildCanonicalUrl(getAdminHomePath(session?.user?.role)),
    );
  }

  const response = NextResponse.next({
    request: { headers: requestHeaders },
  });

  response.headers.set("x-request-id", requestId);
  response.headers.set("Content-Security-Policy", cspValue);

  // Sensitive surfaces and authenticated user requests (including draft previews)
  // should never enter a shared CDN cache.
  if (
    isSensitiveSurface ||
    hasAuthenticatedUser ||
    hasPrivateCookie ||
    nextUrl.searchParams.has("lead_receipt")
  ) {
    response.headers.set(
      "Cache-Control",
      "private, no-store, no-cache, must-revalidate, max-age=0",
    );
    response.headers.set("Pragma", "no-cache");
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
    // Ensure authenticated and sensitive responses are not reused across sessions
    const existingVary = response.headers.get("Vary");
    if (!existingVary) {
      response.headers.set("Vary", "Cookie");
    } else if (
      !existingVary
        .split(",")
        .map((v) => v.trim().toLowerCase())
        .includes("cookie")
    ) {
      response.headers.set("Vary", `${existingVary}, Cookie`);
    }
  } else {
    // Public pages: allow short CDN caching and stay crawlable for Googlebot.
    // Overrides the `Cache-Control: private` that NextAuth injects whenever
    // it issues a CSRF cookie — that header made GSC flag the page as
    // un-indexable even though the meta robots tag said "index, follow".
    // NOTE: We deliberately do NOT set Vary: Cookie on public responses to prevent
    // CDN cache fragmentation from third-party tracking cookies (_ga, _fbp, etc.).
    response.headers.set(
      "Cache-Control",
      "public, max-age=0, s-maxage=60, must-revalidate",
    );
    response.headers.set("X-Robots-Tag", "all");
  }

  const attributionCookies = [snapClickCookieForRequest(request)];
  if (
    process.env.META_CAPI_ENABLED === "1" &&
    !isSensitiveSurface &&
    !hasAuthenticatedUser &&
    !hasPrivateCookie
  ) {
    // The internal Next URL can use the Render origin instead of the public host.
    const publicUrl = `${currentOrigin}${nextUrl.pathname}${nextUrl.search}`;
    if (URL.canParse(publicUrl)) {
      attributionCookies.push(
        metaClickCookieForRequest(request, new URL(publicUrl)),
      );
    }
  }
  for (const cookie of attributionCookies) {
    if (!cookie) continue;
    response.headers.append("Set-Cookie", cookie);
    // A response carrying a visitor-specific cookie must never enter a shared cache.
    response.headers.set("Cache-Control", "private, no-store");
  }

  return response;
}

const authenticatedMiddleware = auth((request, event: NextFetchEvent) => {
  void event;
  return handleRequest(request, request.auth);
});

export function proxy(
  request: NextRequest,
  event: NextFetchEvent,
) {
  // Auth.js bootstraps CSRF/callback cookies even for anonymous requests. Its
  // wrapper appends them *after* handleRequest returns, so do not invoke it for
  // anonymous pages that can enter a shared cache. Auth endpoints handle their
  // own bootstrap; existing staff sessions still receive normal rotation.
  const hasStaffSession =
    /(?:^|;\s*)(?:__Secure-)?(?:authjs|next-auth)\.session-token(?:\.\d+)?=/.test(
      request.headers.get("cookie") || "",
    );
  return hasStaffSession
    ? authenticatedMiddleware(request, event)
    : handleRequest(request, null);
}

export const config = {
  matcher: [
    "/((?!career(?:/|$)|_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml|sitemap2.xml|sitemap-index.xml|manifest.webmanifest|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|woff2?|txt|xml|webmanifest)$).*)",
  ],
};
