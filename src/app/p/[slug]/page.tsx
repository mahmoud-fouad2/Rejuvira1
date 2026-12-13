import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { ContentStatus } from "@prisma/client";
import { preload } from "react-dom";

import { PhoneCallLink } from "@/components/contact/PhoneCallLink";
import { LandingSearchContent } from "@/components/content/LandingSearchContent";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { RouteStyles } from "@/components/layout/RouteStyles";
import { getCustomPageBySlug, getDoctors } from "@/lib/content-repository";
import { isTeamLanding, landingTeamFromDoctors } from "@/lib/landing-team";
import {
  CLINIC_WHATSAPP_URL,
  LANDING_PAGE_PHONE_DISPLAY,
  addLandingPageWhatsappReferralHtml,
  brandLandingPageWhatsappLinks,
  normalizeClinicContactHtml,
  withGoogleWhatsappReferral,
} from "@/lib/clinic-contact";
import { hardenCustomPageLeadForms } from "@/lib/custom-page-form-hardening";
import { verifyLeadReceipt } from "@/lib/lead-receipt";
import {
  optimizeCustomPageImages,
  repairCustomPageMediaUrls,
  unwrapAdminMediaProxyUrl,
  stripCustomPageEditorState,
} from "@/lib/custom-page-media";
import {
  buildCustomPageJsonLd,
  hasCustomPageH1,
  resolveCustomPageSeo,
} from "@/lib/custom-page-quality";
import { sanitizeHtml } from "@/lib/sanitize-html";
import { needsFullSiteStyles } from "@/lib/route-styles";
import { getSiteUrl } from "@/lib/seo";
import {
  improveFocusedLanding,
  isFocusedFaceliftHtml,
  isFocusedLandingHtml,
  landingArticleClass,
} from "@/lib/focused-landing";
import { publicEditorialCopy } from "@/lib/public-editorial-copy";
import { LIPEDEMA_COVER } from "@/lib/specialist-content";
import { SAHAM_ARFAJ, LOAI_ALSALMI } from "@/lib/landing-doctors";
import "./facelift.css";
import "./specialty.css";
import "./search-content.css";
import "./whatsapp-cta.css";

export const dynamic = "force-dynamic";

function readBuilderBoolean(html: string, attr: "header" | "footer") {
  const match = html.match(new RegExp(`data-${attr}="(true|false)"`));
  if (!match) return true;
  return match[1] !== "false";
}

function readPageLayout(html: string) {
  const match = html.match(/data-layout="(theme|full|blank|canvas|custom)"/);
  return match?.[1] ?? "theme";
}

function campaignImage(slug: string) {
  if (slug === "lipedema-riyadh" || slug === "lipedema") return LIPEDEMA_COVER;
  if (slug === "dr-saham-arfaj") return SAHAM_ARFAJ.photo;
  if (slug === "facelift-riyadh" || slug === "lp-face-neck-lift")
    return LOAI_ALSALMI.photo;
  return undefined;
}

function absoluteMediaUrl(value?: string | null) {
  if (!value) return undefined;
  const repaired = unwrapAdminMediaProxyUrl(repairCustomPageMediaUrls(value));
  if (/^https?:\/\//i.test(repaired)) return repaired;
  if (repaired.startsWith("/")) return `${getSiteUrl()}${repaired}`;
  return undefined;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const page = await getCustomPageBySlug(slug);
  if (!page || page.status !== ContentStatus.PUBLISHED) {
    return { title: "Rejuvera" };
  }
  const seo = resolveCustomPageSeo(page, slug);
  const robots = page.noindex ? "noindex,nofollow" : undefined;
  const title = seo.title;
  const description = seo.description;
  const canonicalSlug = page.seoSlug || page.slug;
  const canonicalUrl = `${getSiteUrl()}/p/${canonicalSlug}`;
  const ogTitle = title;
  const ogDescription = description;
  const ogImage = absoluteMediaUrl(
    campaignImage(canonicalSlug) ?? page.ogImage,
  );
  const keywords = [
    ...new Set([
      ...seo.keywords,
      ...(campaignImage(canonicalSlug) ? [] : page.keywords),
    ]),
  ];
  return {
    metadataBase: new URL(getSiteUrl()),
    title: { absolute: title },
    description,
    keywords: keywords.length ? keywords : undefined,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: ogTitle,
      description: ogDescription,
      url: canonicalUrl,
      type: "website",
      locale: "ar_SA",
      ...(ogImage ? { images: [{ url: ogImage }] } : {}),
    },
    twitter: {
      card: ogImage ? "summary_large_image" : "summary",
      title: ogTitle,
      description: ogDescription,
      ...(ogImage ? { images: [ogImage] } : {}),
    },
    other: {
      "geo.region": "SA-01",
      "geo.placename": "Riyadh",
      "geo.position": "24.7225835;46.6527524",
      ICBM: "24.7225835, 46.6527524",
      ...(!campaignImage(canonicalSlug) && page.hashtags.length
        ? { "article:tag": page.hashtags.join(", ") }
        : {}),
    },
    ...(robots ? { robots } : {}),
  };
}

export default async function CustomPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams?: Promise<{ lead?: string; lead_receipt?: string }>;
}) {
  const { slug } = await params;
  const query = searchParams ? await searchParams : {};
  const [page, headerStore] = await Promise.all([
    getCustomPageBySlug(slug),
    headers(),
  ]);
  if (!page) notFound();
  if (page.status !== ContentStatus.PUBLISHED) {
    notFound();
  }

  const isUploadedHtml = page.htmlContent.includes("data-uploaded-html");
  const showHeader = readBuilderBoolean(page.htmlContent, "header");
  const showFooter = readBuilderBoolean(page.htmlContent, "footer");
  const pageLayout = readPageLayout(page.htmlContent);
  const team = isTeamLanding(slug)
    ? landingTeamFromDoctors(await getDoctors())
    : undefined;
  const repairedHtml = repairCustomPageMediaUrls(
    publicEditorialCopy(
      stripCustomPageEditorState(
        improveFocusedLanding(
          page.htmlContent,
          campaignImage(page.seoSlug || page.slug)
            ? page.seoSlug || page.slug
            : slug,
          team,
        ),
      ),
    ),
  );
  const isFocusedFacelift = isFocusedFaceliftHtml(repairedHtml);
  const isFocusedLanding = isFocusedLandingHtml(repairedHtml);
  const hasRouteStyles =
    slug === "facelift-riyadh"
      ? isFocusedFacelift && !showHeader && !showFooter
      : isFocusedLanding;
  // PageSpeed identifies this visible logo as the facelift LCP image.
  // Discover it in the document head, without delaying form/tracking scripts.
  if (isFocusedLanding) {
    preload("/media/brand/facelift-logo-02.png", {
      as: "image",
      fetchPriority: "high",
    });
  }
  const seo = resolveCustomPageSeo(page, slug);
  const canonicalSlug = page.seoSlug || page.slug;
  const canonicalUrl = `${getSiteUrl()}/p/${canonicalSlug}`;
  const whatsappContext = { pageTitle: seo.title, pageUrl: canonicalUrl };
  const { html: safeHtml, hasWhatsapp } = brandLandingPageWhatsappLinks(
    addLandingPageWhatsappReferralHtml(
      normalizeClinicContactHtml(
        hardenCustomPageLeadForms(
          sanitizeHtml(optimizeCustomPageImages(repairedHtml)),
          undefined,
          page.slug,
        ),
      ),
      whatsappContext,
    ),
  );
  const fallbackWhatsapp = hasWhatsapp
    ? null
    : withGoogleWhatsappReferral(CLINIC_WHATSAPP_URL, whatsappContext);
  const pageJsonLd = buildCustomPageJsonLd({
    page,
    routeSlug: slug,
    title: seo.title,
    description: seo.description,
    canonicalUrl,
    image: absoluteMediaUrl(campaignImage(canonicalSlug) ?? page.ogImage),
  });
  const semanticTitle = seo.title.split("|")[0]?.trim() || page.titleAr;
  const phoneDigits = LANDING_PAGE_PHONE_DISPLAY;
  const nonce = headerStore.get("x-nonce") ?? "";
  const leadReceipt = verifyLeadReceipt(query.lead_receipt);
  const verifiedLeadState =
    query.lead === "error"
      ? "error"
      : leadReceipt && leadReceipt.state === query.lead
        ? leadReceipt.state
        : undefined;

  return (
    <>
      {!needsFullSiteStyles(`/p/${slug}`) &&
      (!hasRouteStyles || fallbackWhatsapp) ? (
        <RouteStyles forceFullStyles />
      ) : null}
      <script
        type="application/ld+json"
        nonce={nonce}
        dangerouslySetInnerHTML={{ __html: JSON.stringify(pageJsonLd) }}
      />
      {showHeader && !isFocusedLanding ? (
        <SiteHeader phoneOverride={LANDING_PAGE_PHONE_DISPLAY} />
      ) : null}
      <main
        data-content-language="ar"
        data-has-english="false"
        lang="ar"
        dir="rtl"
        className={`rv-custom-page rv-custom-page--${pageLayout} ${
          isUploadedHtml ? "rv-custom-page--uploaded" : ""
        }`}
      >
        {verifiedLeadState ? (
          <div
            className={`rv-custom-page__lead-notice rv-custom-page__lead-notice--${verifiedLeadState} mx-auto mt-6 max-w-4xl rounded-2xl border px-5 py-3 text-center text-sm font-semibold ${
              verifiedLeadState === "success"
                ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                : verifiedLeadState === "duplicate"
                  ? "border-amber-200 bg-amber-50 text-amber-800"
                  : "border-red-200 bg-red-50 text-red-800"
            }`}
          >
            {verifiedLeadState === "success"
              ? "تم استلام طلبك بنجاح، وسيتواصل معك الفريق قريباً."
              : verifiedLeadState === "duplicate"
                ? "رقمك مسجل لدينا بالفعل، وسيتواصل معك الفريق في أقرب وقت."
                : "تعذر إرسال الطلب. يرجى مراجعة البيانات والمحاولة مرة أخرى."}
          </div>
        ) : null}
        {!hasCustomPageH1(repairedHtml) ? (
          <h1 className="rv-custom-page__semantic-title">{semanticTitle}</h1>
        ) : null}
        <article
          className={landingArticleClass({
            focused: isFocusedLanding,
            uploaded: isUploadedHtml,
          })}
          dir="auto"
          dangerouslySetInnerHTML={{ __html: safeHtml }}
        />
        {!isFocusedLanding || fallbackWhatsapp ? (
          <aside
            className="rv-custom-page__contact-cta"
            aria-label="التواصل والحجز"
          >
            <div>
              <p className="rv-custom-page__contact-kicker">
                تحتاج مساعدة قبل الحجز؟
              </p>
              <h2>تواصل مع فريق ريجوفيرا</h2>
              <p>
                {fallbackWhatsapp
                  ? "اتصل بنا أو تواصل عبر واتساب لتنسيق موعدك."
                  : "اتصل بنا مباشرة أو أرسل طلبك ليؤكد الفريق التفاصيل المناسبة."}
              </p>
            </div>
            <div className="rv-custom-page__contact-actions">
              {phoneDigits ? (
                <PhoneCallLink
                  href={`tel:${phoneDigits}`}
                  className="rv-custom-page__contact-call"
                >
                  اتصال مباشر
                </PhoneCallLink>
              ) : null}
              {fallbackWhatsapp ? (
                <a
                  href={fallbackWhatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-landing-whatsapp-cta="button"
                >
                  واتساب للمواعيد
                </a>
              ) : null}
              <a href="/contact" className="rv-custom-page__contact-book">
                احجز استشارة
              </a>
            </div>
          </aside>
        ) : null}
        <LandingSearchContent slug={page.slug} seoSlug={page.seoSlug ?? null} />
      </main>
      {showFooter && !isFocusedLanding ? (
        <SiteFooter
          phoneOverride={LANDING_PAGE_PHONE_DISPLAY}
          whatsappGoogleReferral
          whatsappContext={whatsappContext}
        />
      ) : null}
    </>
  );
}
