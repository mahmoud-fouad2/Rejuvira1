import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import Script from "next/script";
import localFont from "next/font/local";

import { LanguageProvider } from "@/components/providers/LanguageProvider";
import { RouteStyles } from "@/components/layout/RouteStyles";
import { MaintenanceOverlay } from "@/components/layout/MaintenanceOverlay";
import { PageLoader } from "@/components/layout/PageLoader";
import { PageViewTracker } from "@/components/layout/PageViewTracker";
import { ExternalIntegrations } from "@/components/layout/ExternalIntegrations";
import { normalizeIntegrationSnippets } from "@/lib/integration-snippets";
import { LeadConversionTracker } from "@/components/layout/LeadConversionTracker";
import { verifiedRedirectRequestId } from "@/lib/lead-receipt";
import { CustomCursor } from "@/components/ui/new/CustomCursor";
import { getRuntimeSettings } from "@/lib/content-repository";
import { pageLanguage } from "@/lib/page-language";
import { normalizeGoogleTagConfig } from "@/lib/google-tag";
import { OPENAI_ADS_ATTRIBUTION_SCRIPT } from "@/lib/openai-ads-attribution";
import { REQUEST_ATTRIBUTION_SCRIPT } from "@/lib/request-attribution";
import {
  buildLocalBusinessJsonLd,
  buildSiteCreatorJsonLd,
  getSiteUrl,
} from "@/lib/seo";

export const dynamic = "force-dynamic";

/**
 * Temporary kill switch for the Chatbase widget.
 * Chatbase stays OFF on the public site regardless of the admin/runtime
 * "chatbaseEnabled" setting UNLESS the env var CHATBASE_ENABLED="1" is set.
 * To re-enable: set CHATBASE_ENABLED=1 in the environment (then the admin
 * toggle controls it again), or remove this guard.
 */
const CHATBASE_TEMPORARILY_DISABLED = process.env.CHATBASE_ENABLED !== "1";

export const viewport: Viewport = {
  themeColor: "#4a2476",
  colorScheme: "light dark",
};

/* ── Local IBM Plex Sans Arabic (body) ──────────────────── */
const rejuviraSans = localFont({
  src: [
    {
      path: "../../public/assets/fonts/IBMPlexSansArabic-Light.woff2",
      weight: "300",
      style: "normal",
    },
    {
      path: "../../public/assets/fonts/IBMPlexSansArabic-Regular.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "../../public/assets/fonts/IBMPlexSansArabic-Medium.woff2",
      weight: "500",
      style: "normal",
    },
    {
      path: "../../public/assets/fonts/IBMPlexSansArabic-SemiBold.woff2",
      weight: "600",
      style: "normal",
    },
    {
      path: "../../public/assets/fonts/IBMPlexSansArabic-Bold.woff2",
      weight: "700",
      style: "normal",
    },
  ],
  variable: "--font-rejuvira-sans",
  display: "swap",
  preload: false,
  fallback: ["system-ui", "Arial", "sans-serif"],
});

const rejuviraDisplay = localFont({
  src: [
    {
      path: "../../public/assets/fonts/IBMPlexSansArabic-Medium.woff2",
      weight: "500",
      style: "normal",
    },
    {
      path: "../../public/assets/fonts/IBMPlexSansArabic-SemiBold.woff2",
      weight: "600",
      style: "normal",
    },
    {
      path: "../../public/assets/fonts/IBMPlexSansArabic-Bold.woff2",
      weight: "700",
      style: "normal",
    },
  ],
  variable: "--font-rejuvira-display",
  display: "swap",
  preload: false,
  fallback: ["Georgia", "serif"],
});

export async function generateMetadata(): Promise<Metadata> {
  const runtimeSettings = await getRuntimeSettings();
  const canonical = getSiteUrl();

  return {
    metadataBase: new URL(canonical),
    title: {
      default: `${runtimeSettings.brand.siteName} | جراحات تجميلية وطب جلدية وعناية بالبشرة`,
      template: `%s | ${runtimeSettings.brand.siteName}`,
    },
    description: runtimeSettings.brand.seoDescription,
    publisher: runtimeSettings.brand.siteName,
    icons: {
      icon: [
        { url: "/favicon.ico", type: "image/x-icon" },
        { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
        { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      ],
      apple: [
        { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
      ],
      shortcut: "/favicon.ico",
    },
    openGraph: {
      title: runtimeSettings.brand.siteName,
      description: runtimeSettings.brand.seoDescription,
      url: canonical,
      siteName: runtimeSettings.brand.siteName,
      locale: "ar_SA",
      alternateLocale: "en_US",
      type: "website",
      images: [
        {
          url: runtimeSettings.media.ogImage,
          width: 1200,
          height: 630,
          alt: runtimeSettings.brand.logoAlt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: runtimeSettings.brand.siteName,
      description: runtimeSettings.brand.seoDescription,
      images: [runtimeSettings.media.ogImage],
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const runtimeSettings = await getRuntimeSettings();
  const headerStore = await headers();
  const nonce = headerStore.get("x-nonce") ?? "";
  const pathname =
    headerStore.get("x-pathname") ?? headerStore.get("x-invoke-path") ?? "/";
  const url = headerStore.get("x-url");
  const { language: initialLang, hasEnglish } = await pageLanguage(
    pathname,
    url,
  );
  const isAdminOrAuth =
    pathname.startsWith("/admin") ||
    pathname.startsWith("/login") ||
    pathname.startsWith("/forbidden") ||
    pathname.startsWith("/api");
  const allowTracking =
    !isAdminOrAuth &&
    !pathname.startsWith("/patient-login") &&
    !pathname.startsWith("/portal");
  const isLandingPage = pathname.startsWith("/p/");
  const showMaintenance =
    Boolean(runtimeSettings.ops.maintenanceMode) && !isAdminOrAuth;
  const googleTagConfig =
    runtimeSettings.integrations.googleTagEnabled && allowTracking
      ? normalizeGoogleTagConfig(runtimeSettings.integrations.googleTagUrl)
      : null;
  const localBusinessLd = buildLocalBusinessJsonLd({
    brand: runtimeSettings.brand,
    contact: runtimeSettings.contact,
    media: runtimeSettings.media,
    social: runtimeSettings.social,
  });
  const siteCreatorLd = buildSiteCreatorJsonLd({
    brand: runtimeSettings.brand,
  });
  const initialTheme = "light";
  const integrationSnippets = normalizeIntegrationSnippets(
    runtimeSettings.integrations.customHeadCode,
    runtimeSettings.integrations.customBodyCode,
    googleTagConfig,
  );

  return (
    <html
      lang={initialLang}
      dir={initialLang === "ar" ? "rtl" : "ltr"}
      data-lang={initialLang}
      data-theme={initialTheme}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={`${rejuviraSans.variable} ${rejuviraDisplay.variable} h-full antialiased`}
    >
      <head>
        <RouteStyles forceFullStyles={showMaintenance} />
        {/* IBM Plex Arabic is loaded locally through next/font. */}

        {allowTracking && url?.includes("lead_receipt") ? (
          <script
            nonce={nonce}
            dangerouslySetInnerHTML={{
              __html: `(function(){var u=new URL(location.href);u.searchParams.delete("lead_receipt");history.replaceState(history.state,"",u);})();`,
            }}
          />
        ) : null}
        {!isAdminOrAuth && !pathname.startsWith("/portal") ? (
          <script
            id="rejuvera-reload-scroll"
            nonce={nonce}
            dangerouslySetInnerHTML={{
              __html: `(function(){
  if(location.hash||!('scrollRestoration' in history)||performance.getEntriesByType('navigation')[0]?.type!=='reload')return;
  var previous=history.scrollRestoration;
  history.scrollRestoration='manual';
  window.addEventListener('pageshow',function(){
    if(!location.hash)window.scrollTo({top:0,behavior:'instant'});
    requestAnimationFrame(function(){history.scrollRestoration=previous;});
  },{once:true});
})();`,
            }}
          />
        ) : null}

        {/* Initial UI state: language + theme before hydration */}
        <Script
          id="rejuvira-boot"
          strategy="beforeInteractive"
          nonce={nonce}
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var d=document.documentElement;var defaultTheme=${JSON.stringify(initialTheme)};var effective=${JSON.stringify(initialLang)};d.setAttribute("data-lang",effective);d.lang=effective;d.dir=effective==="ar"?"rtl":"ltr";var t=localStorage.getItem("rejuvira-theme");if(t!=="dark"&&t!=="light"){t=defaultTheme==="dark"?"dark":"light";}d.setAttribute("data-theme",t);}catch(e){}})();`,
          }}
        />
        <script
          id="rejuvira-local-business-ld"
          type="application/ld+json"
          nonce={nonce}
          dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessLd) }}
        />
        <script
          id="rejuvera-site-creator-ld"
          type="application/ld+json"
          nonce={nonce}
          dangerouslySetInnerHTML={{ __html: JSON.stringify(siteCreatorLd) }}
        />
        {googleTagConfig?.kind === "gtag" ? (
          <>
            <Script
              id="rejuvera-google-tag-src"
              src={googleTagConfig.scriptUrl}
              strategy="afterInteractive"
            />
            <Script
              id="rejuvera-google-tag-init"
              strategy="afterInteractive"
              nonce={nonce}
              dangerouslySetInnerHTML={{
                __html: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config',${JSON.stringify(googleTagConfig.id)});`,
              }}
            />
          </>
        ) : null}
        {googleTagConfig?.kind === "gtm" ? (
          <Script
            id="rejuvera-google-tag-manager"
            strategy="afterInteractive"
            nonce={nonce}
            dangerouslySetInnerHTML={{
              __html: `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0];var j=d.createElement(s);var dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+encodeURIComponent(i)+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer',${JSON.stringify(googleTagConfig.id)});`,
            }}
          />
        ) : null}
        {allowTracking && process.env.OPENAI_ADS_CAPI_ENABLED === "1" ? (
          <Script
            id="rejuvera-openai-ads-attribution"
            strategy="afterInteractive"
            nonce={nonce}
            dangerouslySetInnerHTML={{ __html: OPENAI_ADS_ATTRIBUTION_SCRIPT }}
          />
        ) : null}
      </head>
      <body
        className={[
          pathname === "/" || isLandingPage ? "" : "page-enter",
          "flex min-h-full min-w-0 flex-col",
        ]
          .filter(Boolean)
          .join(" ")}
      >
        {googleTagConfig?.kind === "gtm" ? (
          <noscript>
            <iframe
              src={googleTagConfig.noscriptUrl}
              height="0"
              width="0"
              style={{ display: "none", visibility: "hidden" }}
              title="Google Tag Manager"
            />
          </noscript>
        ) : null}
        <LanguageProvider
          initialLang={initialLang}
          initialHasEnglish={hasEnglish}
        >
          {allowTracking ? (
            <LeadConversionTracker
              verifiedRequestId={verifiedRedirectRequestId(url)}
            />
          ) : null}
          {showMaintenance ? (
            <MaintenanceOverlay
              brandName={runtimeSettings.brand.siteName}
              {...(runtimeSettings.contact.email
                ? { contactEmail: runtimeSettings.contact.email }
                : {})}
              {...(runtimeSettings.contact.phone
                ? { contactPhone: runtimeSettings.contact.phone }
                : {})}
            />
          ) : null}
          {/* Decorative animation must not compete with the booking form. */}
          {!isLandingPage ? <CustomCursor /> : null}
          {!isLandingPage ? <PageLoader /> : null}
          {allowTracking ? <PageViewTracker /> : null}
          {allowTracking ? (
            <Script
              id="rejuvera-utm-hidden-fields"
              strategy="afterInteractive"
              nonce={nonce}
              dangerouslySetInnerHTML={{
                __html: REQUEST_ATTRIBUTION_SCRIPT,
              }}
            />
          ) : null}
          {children}
          {allowTracking ? (
            <ExternalIntegrations
              nonce={nonce}
              chatbaseEnabled={
                CHATBASE_TEMPORARILY_DISABLED
                  ? false
                  : runtimeSettings.integrations.chatbaseEnabled
              }
              chatbaseWidgetId={runtimeSettings.integrations.chatbaseWidgetId}
              customHeadCode={integrationSnippets.customHeadCode}
              customBodyCode={integrationSnippets.customBodyCode}
            />
          ) : null}
          <Script
            id="rv-scroll-reveal"
            strategy="afterInteractive"
            nonce={nonce}
            dangerouslySetInnerHTML={{
              __html: `(function(){var o=new IntersectionObserver(function(e){e.forEach(function(i){if(i.isIntersecting){i.target.classList.add('is-visible');o.unobserve(i.target);}});},{threshold:0.1,rootMargin:'0px 0px -40px 0px'});document.querySelectorAll('.rv-reveal,.rv-reveal-left,.rv-reveal-scale,.rv-v0-section-title,.rv-v0-services-grid,.rv-v0-devices-grid,.rv-v0-trust-grid,.rv-v0-testimonials,.rv-v0-wide-stats,.rv-v0-partners,.rv-v0-gallery-grid,.rv-doctors-section,.rv-strip-section,.rv-v0-home-contact-section').forEach(function(el){o.observe(el);});})();`,
            }}
          />
          <Script
            id="rv-header-scroll"
            strategy="afterInteractive"
            nonce={nonce}
            dangerouslySetInnerHTML={{
              __html: `(function(){var h=document.querySelector('.rv-v0-header');if(!h)return;window.addEventListener('scroll',function(){h.classList.toggle('is-scrolled',window.scrollY>20);},{passive:true});})();`,
            }}
          />
        </LanguageProvider>
      </body>
    </html>
  );
}
