import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import type { Route } from "next";
import { notFound } from "next/navigation";

import { PhoneCallLink } from "@/components/contact/PhoneCallLink";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { BookingModal } from "@/components/layout/BookingModal";
import { StickyMobileCta } from "@/components/public/StickyMobileCta";
import { getCspNonce } from "@/lib/csp-nonce";
import { clinicWhatsappHref } from "@/lib/clinic-contact";
import { getPublicSiteKey } from "@/lib/recaptcha";
import { doctorProfileSections } from "@/lib/doctor-profile-content";
import { bookingServiceOptions } from "@/lib/public-client-content";
import {
  getDevices,
  getDoctorBySlug,
  getRuntimeSettings,
  getServices,
} from "@/lib/content-repository";
import { specialistFor, specialistServices } from "@/lib/specialist-content";
import "./specialist.css";
import { ContentStatus } from "@/lib/prisma-enums";
import { auth } from "@/auth";
import { canAccessAdminRoute } from "@/lib/admin-permissions";
import { getSiteUrl } from "@/lib/seo";
import { publicServiceSlug } from "@/lib/public-service-slug";
import {
  hasEnglishDoctorContent,
  localizedSeoValues,
} from "@/lib/seo-localization";

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ lang?: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const doctor = await getDoctorBySlug(slug);

  if (!doctor) notFound();

  if (doctor.status !== ContentStatus.PUBLISHED) {
    const session = await auth();
    if (
      !session?.user?.id ||
      !canAccessAdminRoute("/admin/doctors", session.user.role)
    ) {
      notFound();
    }
  }

  const canonicalUrl = `${getSiteUrl()}/doctors/${doctor.slug}`;
  const specialist = specialistFor(doctor.slug);
  const titleAr =
    specialist?.headline ?? `${doctor.name} | ${doctor.specialty}`;
  const titleEn = `${doctor.nameEn ?? doctor.name} | ${doctor.specialtyEn ?? doctor.specialty}`;
  const descriptionAr = specialist?.summary ?? doctor.summary;
  const descriptionEn = doctor.summaryEn ?? descriptionAr;
  const localized = localizedSeoValues({
    language: (await searchParams).lang === "en" ? "en" : "ar",
    titleAr,
    titleEn,
    descriptionAr,
    descriptionEn,
    url: canonicalUrl,
    hasEnglish: hasEnglishDoctorContent(doctor),
  });
  const { title, description } = localized;

  return {
    title: { absolute: title },
    description,
    keywords: [
      doctor.name,
      doctor.nameEn ?? "",
      doctor.specialty,
      doctor.specialtyEn ?? "",
      doctor.title,
      "ريجوفيرا",
      "Rejuvera",
      "طبيب تجميل الرياض",
      "Aesthetic doctor Riyadh",
      ...(specialist?.topics.map(([, label]) => label) ?? []),
    ],
    openGraph: {
      title,
      description,
      url: localized.canonical,
      type: "website",
      locale: localized.locale,
      ...(localized.alternateLocale
        ? { alternateLocale: localized.alternateLocale }
        : {}),
      images: [specialist?.photo ?? doctor.coverImageUrl],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [specialist?.photo ?? doctor.coverImageUrl],
    },
    alternates: {
      canonical: localized.canonical,
      languages: localized.languages,
    },
    robots: {
      index: doctor.status === ContentStatus.PUBLISHED,
      follow: true,
    },
  };
}

function PhoneGlyph() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="16"
      height="16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      aria-hidden
    >
      <path
        d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.86.3 1.7.51 2.52a2 2 0 0 1-.45 2.11L8.09 10.91a16 16 0 0 0 6 6l1.56-1.08a2 2 0 0 1 2.11-.45c.82.21 1.66.39 2.52.51A2 2 0 0 1 22 16.92z"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function WhatsAppGlyph() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="16"
      height="16"
      fill="currentColor"
      aria-hidden
    >
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.435 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </svg>
  );
}

function StarGlyph() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="14"
      height="14"
      fill="currentColor"
      aria-hidden
    >
      <path d="m12 2 3 6.91 7.1.62-5.4 4.72 1.66 7.05L12 17.77 5.64 21.3 7.3 14.25 1.9 9.53 9 8.91Z" />
    </svg>
  );
}

export default async function DoctorDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ lang?: string }>;
}) {
  const { slug } = await params;
  const [doctor, services, devices, runtimeSettings, nonce] = await Promise.all(
    [
      getDoctorBySlug(slug),
      getServices(),
      getDevices(),
      getRuntimeSettings(),
      getCspNonce(),
    ],
  );

  if (!doctor) {
    notFound();
  }

  if (doctor.status !== ContentStatus.PUBLISHED) {
    const session = await auth();
    if (
      !session?.user?.id ||
      !canAccessAdminRoute("/admin/doctors", session.user.role)
    ) {
      notFound();
    }
  }

  const doctorServiceSlugSet = new Set(doctor.serviceSlugs);
  const specialist = specialistFor(doctor.slug);
  const published = services.filter(
    (item) => item.status === ContentStatus.PUBLISHED,
  );
  const selected = specialistServices(doctor.slug, published);
  const bookingOptions = bookingServiceOptions(selected ?? published);
  const relatedServices =
    selected ??
    services.filter(
      (service) =>
        service.status === ContentStatus.PUBLISHED &&
        (doctorServiceSlugSet.has(service.slug) ||
          service.doctorSlugs.includes(doctor.slug)),
    );
  const relatedDeviceSlugs = new Set(
    relatedServices.flatMap((service) => service.deviceSlugs),
  );
  const relatedDevices = specialist
    ? []
    : devices.filter(
        (device) =>
          device.status === ContentStatus.PUBLISHED &&
          relatedDeviceSlugs.has(device.slug),
      );

  const waHref = clinicWhatsappHref(
    runtimeSettings.contact.whatsapp || runtimeSettings.contact.phone,
    `أرغب في حجز استشارة مع ${doctor.name}`,
  );
  const telHref = `tel:${runtimeSettings.contact.phone.replace(/\D/g, "")}`;
  const english =
    hasEnglishDoctorContent(doctor) && (await searchParams).lang === "en";
  const doctorUrl = `${getSiteUrl()}/doctors/${doctor.slug}${english ? "?lang=en" : ""}`;
  const doctorJsonLd = {
    "@context": "https://schema.org",
    "@type": "Physician",
    "@id": `${doctorUrl}#physician`,
    name: english ? doctor.nameEn : doctor.name,
    description: english
      ? (doctor.summaryEn ?? doctor.bioEn)
      : (specialist?.summary ?? doctor.summary),
    image: specialist?.photo ?? doctor.photoUrl,
    medicalSpecialty: doctor.specialty,
    url: doctorUrl,
    availableLanguage: [...doctor.languages],
    telephone: runtimeSettings.contact.phone,
    email: runtimeSettings.contact.email,
    areaServed: {
      "@type": "City",
      name: "Riyadh",
    },
    knowsAbout: relatedServices.map((service) =>
      english ? (service.nameEn ?? service.name) : service.name,
    ),
    inLanguage: english ? "en" : "ar",
    worksFor: {
      "@id": `${getSiteUrl()}#organization`,
    },
  };
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: `${getSiteUrl()}/`,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Doctors",
        item: `${getSiteUrl()}/doctors`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: doctor.name,
        item: doctorUrl,
      },
    ],
  };

  const sections =
    specialist && !english
      ? [
          {
            id: "education",
            label: "المؤهلات والتدريب",
            items: specialist.education,
          },
        ]
      : doctorProfileSections(doctor, english);

  return (
    <div className="min-h-screen">
      <script
        id={`doctor-structured-data-${doctor.slug}`}
        type="application/ld+json"
        nonce={nonce}
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(doctorJsonLd),
        }}
      />
      <script
        id={`doctor-breadcrumb-data-${doctor.slug}`}
        type="application/ld+json"
        nonce={nonce}
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbJsonLd),
        }}
      />
      <SiteHeader
        booking={
          specialist
            ? {
                services: bookingOptions,
                source: `Doctor profile booking: ${doctor.name}`,
              }
            : undefined
        }
      />
      <main
        lang={english ? "en" : "ar"}
        dir={english ? "ltr" : "rtl"}
        data-content-language={english ? "en" : "ar"}
        data-has-english={hasEnglishDoctorContent(doctor)}
        data-specialist={specialist ? doctor.slug : undefined}
        className="rv-doctor-profile mx-auto flex w-full max-w-[var(--max-width)] flex-col gap-12 px-6 pt-14 pb-32 lg:gap-16 lg:px-10"
      >
        {/* ── HERO BAND ──────────────────────────────────── */}
        <section className="rv-doctor-hero">
          <div className="rv-doctor-hero-photo">
            <Image
              src={specialist?.photo ?? doctor.photoUrl}
              alt={doctor.name}
              fill
              sizes="(max-width: 1024px) 100vw, 36rem"
              priority
              className="object-cover object-top"
            />
            {doctor.featured && doctor.slug === "loai-alsalmi" ? (
              <span className="rv-doctor-hero-badge">
                <StarGlyph />
                {!english && <span className="lang-ar">طبيب مميز</span>}
                {english && <span className="lang-en">Featured</span>}
              </span>
            ) : null}
          </div>
          <div className="rv-doctor-hero-body">
            <p className="rv-doctor-hero-eyebrow">
              {!english && <span className="lang-ar">الملف الطبي</span>}
              {english && <span className="lang-en">Medical Profile</span>}
            </p>
            <h1 className="rv-doctor-hero-name">
              {!english && <span className="lang-ar">{doctor.name}</span>}
              {english && (
                <span className="lang-en">{doctor.nameEn ?? doctor.name}</span>
              )}
            </h1>
            <p className="rv-doctor-hero-title">
              {!english && <span className="lang-ar">{doctor.title}</span>}
              {english && (
                <span className="lang-en">
                  {doctor.titleEn ?? doctor.title}
                </span>
              )}
            </p>
            <div className="rv-doctor-hero-meta">
              <span className="rv-doctor-hero-pill is-specialty">
                {!english && (
                  <span className="lang-ar">{doctor.specialty}</span>
                )}
                {english && (
                  <span className="lang-en">
                    {doctor.specialtyEn ?? doctor.specialty}
                  </span>
                )}
              </span>
              <span className="rv-doctor-hero-pill is-exp">
                {doctor.yearsExperience}+{" "}
                {!english && <span className="lang-ar">سنة خبرة</span>}
                {english && <span className="lang-en">years experience</span>}
              </span>
              {doctor.languages.length > 0 ? (
                <span className="rv-doctor-hero-pill is-langs">
                  {doctor.languages.join(" · ")}
                </span>
              ) : null}
            </div>
            <p className="rv-doctor-hero-summary">
              {!english && (
                <span className="lang-ar">
                  {specialist?.summary ?? doctor.summary}
                </span>
              )}
              {english && (
                <span className="lang-en">
                  {doctor.summaryEn ?? doctor.summary}
                </span>
              )}
            </p>
            <div className="rv-doctor-hero-cta">
              <BookingModal
                services={bookingOptions}
                recaptchaSiteKey={getPublicSiteKey()}
                buttonClassName="rv-doctor-cta-primary"
                labelAr="احجزي استشارة"
                labelEn="Book a consultation"
                source={`Doctor profile booking: ${doctor.name}`}
              />
              {waHref ? (
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rv-doctor-cta-whatsapp"
                >
                  <WhatsAppGlyph />
                  {!english && <span className="lang-ar">واتساب مباشر</span>}
                  {english && <span className="lang-en">WhatsApp now</span>}
                </a>
              ) : null}
              <PhoneCallLink href={telHref} className="rv-doctor-cta-call">
                <PhoneGlyph />
                <span dir="ltr">{runtimeSettings.contact.phone}</span>
              </PhoneCallLink>
            </div>
          </div>
        </section>

        {/* ── ABOUT / BIO ────────────────────────────────── */}
        <section className="rv-doctor-block" aria-labelledby="rv-doctor-bio">
          <header className="rv-doctor-block-head">
            <p className="rv-doctor-block-eyebrow">
              {!english && (
                <span className="lang-ar">
                  {specialist ? "داخل العيادة" : "نبذة عن الطبيب"}
                </span>
              )}
              {english && <span className="lang-en">About</span>}
            </p>
            <h2 id="rv-doctor-bio">
              {!english && (
                <span className="lang-ar">
                  {specialist?.heading ??
                    "منهج عملي يبدأ من تشخيص واضح وخطة مناسبة."}
                </span>
              )}
              {english && (
                <span className="lang-en">
                  A clinical approach rooted in a clear diagnosis and a fitting
                  plan.
                </span>
              )}
            </h2>
          </header>
          <div className="rv-doctor-block-body">
            <p className="rv-doctor-bio-text">
              {!english && (
                <span className="lang-ar">{specialist?.bio ?? doctor.bio}</span>
              )}
              {english && (
                <span
                  className="lang-en"
                  lang={doctor.bioEn ? "en" : "ar"}
                  dir={doctor.bioEn ? "ltr" : "rtl"}
                >
                  {doctor.bioEn ?? doctor.bio}
                </span>
              )}
            </p>
          </div>
        </section>

        {/* ── STACKED SECTIONS ───────────────────────────── */}
        {sections.map((section) =>
          section.items.length > 0 ? (
            <section
              key={section.id}
              className="rv-doctor-block"
              aria-labelledby={`rv-doctor-${section.id}`}
            >
              <header className="rv-doctor-block-head">
                {!specialist && (
                  <p className="rv-doctor-block-eyebrow">{section.label}</p>
                )}
                <h2 id={`rv-doctor-${section.id}`}>{section.label}</h2>
              </header>
              <ul className="rv-doctor-list">
                {section.items.map((item) => (
                  <li key={item}>
                    <span className="rv-doctor-list-marker" aria-hidden />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>
          ) : null,
        )}

        {/* ── RELATED SERVICES ───────────────────────────── */}
        {relatedServices.length > 0 ? (
          <section
            className="rv-doctor-block"
            aria-labelledby="rv-doctor-services"
          >
            <header className="rv-doctor-block-head">
              <p className="rv-doctor-block-eyebrow">
                {!english && <span className="lang-ar">الخدمات المرتبطة</span>}
                {english && <span className="lang-en">Related services</span>}
              </p>
              <h2 id="rv-doctor-services">
                {!english && (
                  <span className="lang-ar">
                    {specialist
                      ? `استشارات مع ${doctor.name} في الرياض`
                      : "خدمات يقدمها هذا الطبيب ضمن الخطة العلاجية."}
                  </span>
                )}
                {english && (
                  <span className="lang-en">
                    Services this physician supports within the treatment plan.
                  </span>
                )}
              </h2>
            </header>
            <div className="rv-doctor-cards-grid">
              {relatedServices.map((service) => (
                <Link
                  key={service.id}
                  href={`/services/${publicServiceSlug(service.slug)}` as Route}
                  className="rv-doctor-relcard"
                >
                  <span className="rv-doctor-relcard-image">
                    <Image
                      src={service.coverImageUrl}
                      alt={service.name}
                      fill
                      sizes="(max-width: 768px) 100vw, 28vw"
                      className="object-cover"
                      loading="lazy"
                    />
                  </span>
                  <div className="rv-doctor-relcard-body">
                    <small>{service.category}</small>
                    <strong>{service.name}</strong>
                    <p>{service.excerpt}</p>
                    <span className="rv-doctor-relcard-cta">
                      {!english && (
                        <span className="lang-ar">تفاصيل الخدمة</span>
                      )}
                      {english && (
                        <span className="lang-en">Service details</span>
                      )}
                      <span aria-hidden> ←</span>
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        ) : null}

        {/* ── RELATED DEVICES ────────────────────────────── */}
        {relatedDevices.length > 0 ? (
          <section
            className="rv-doctor-block"
            aria-labelledby="rv-doctor-devices"
          >
            <header className="rv-doctor-block-head">
              <p className="rv-doctor-block-eyebrow">
                {!english && <span className="lang-ar">أجهزة مستخدمة</span>}
                {english && <span className="lang-en">Devices used</span>}
              </p>
              <h2 id="rv-doctor-devices">
                {!english && (
                  <span className="lang-ar">
                    التقنيات المرتبطة بمسار العلاج لدى هذا الطبيب.
                  </span>
                )}
                {english && (
                  <span className="lang-en">
                    Technologies used along this physician&apos;s treatment
                    plans.
                  </span>
                )}
              </h2>
            </header>
            <div className="rv-doctor-cards-grid">
              {relatedDevices.map((device) => (
                <article
                  key={device.id}
                  className="rv-doctor-relcard is-device"
                >
                  <span className="rv-doctor-relcard-image">
                    <Image
                      src={device.imageUrl}
                      alt={device.name}
                      fill
                      sizes="(max-width: 768px) 100vw, 28vw"
                      className="object-cover"
                      loading="lazy"
                    />
                  </span>
                  <div className="rv-doctor-relcard-body">
                    <small>{device.certifications[0] || "تقنية معتمدة"}</small>
                    <strong>{device.name}</strong>
                    <p>{device.excerpt}</p>
                  </div>
                </article>
              ))}
            </div>
          </section>
        ) : null}

        {/* ── CLOSING CTA ───────────────────────────────── */}
        {specialist && !english && (
          <section className="rv-specialist-guide">
            <h2>قبل موعدك مع {doctor.name}</h2>
            <div>
              {specialist.guide.map(([title, copy]) => (
                <div key={title}>
                  <h3>{title}</h3>
                  <p>{copy}</p>
                </div>
              ))}
            </div>
            <Link href={specialist.page as Route}>
              تفاصيل الاستشارة وطلب موعد مع {doctor.name} ←
            </Link>
          </section>
        )}
        <section className="rv-doctor-close">
          <div>
            <h2>
              {!english && (
                <span className="lang-ar">
                  {specialist ? "حجز موعد مع" : "احجزي وقتًا مناسبًا مع"}{" "}
                  {doctor.name}
                </span>
              )}
              {english && (
                <span className="lang-en">Book a time with {doctor.name}</span>
              )}
            </h2>
            <p>
              {!english && (
                <span className="lang-ar">
                  {specialist
                    ? "يتواصل معك فريق ريجوفيرا لتوضيح رسوم الاستشارة وتنسيق الموعد في الرياض."
                    : "سيستقبل فريق المركز طلبك بسرّية مهنية ثم يحدد معك أقرب موعد عملي وفق الأولويات الطبية لحالتك."}
                </span>
              )}
              {english && (
                <span className="lang-en">
                  Our team reviews your request and helps schedule a suitable
                  consultation based on your needs.
                </span>
              )}
            </p>
          </div>
          <div className="rv-doctor-close-cta">
            <BookingModal
              services={bookingOptions}
              recaptchaSiteKey={getPublicSiteKey()}
              buttonClassName="rv-doctor-cta-primary"
              labelAr="احجزي الاستشارة"
              labelEn="Request booking"
              source={`Doctor profile closing booking: ${doctor.name}`}
            />
            {waHref ? (
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="rv-doctor-cta-whatsapp"
              >
                <WhatsAppGlyph />
                {!english && <span className="lang-ar">واتساب</span>}
                {english && <span className="lang-en">WhatsApp</span>}
              </a>
            ) : null}
          </div>
        </section>
      </main>
      <StickyMobileCta
        titleAr={doctor.name}
        titleEn={doctor.nameEn ?? doctor.name}
        whatsappNumber={
          runtimeSettings.contact.whatsapp || runtimeSettings.contact.phone
        }
        bookingHref={
          specialist ? `${specialist.page}#consultation-form` : "/contact"
        }
        whatsappMessage={`مرحباً ريجوفيرا، أود حجز استشارة طبية مع ${doctor.name}.`}
      />
      <SiteFooter />
    </div>
  );
}
