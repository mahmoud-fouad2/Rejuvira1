import type { CustomPageRecord } from "@/lib/content-repository";
import { getSiteUrl } from "@/lib/seo";

type SeoOverride = {
  title: string;
  description: string;
  /** Added ahead of the CMS keywords; search engines largely ignore them. */
  keywords?: readonly string[];
};

const SEO_OVERRIDES: Record<string, SeoOverride> = {
  "body-contouring-riyadh": {
    title: "شفط الدهون والفيزر ونحت الجسم بالرياض | ريجوفيرا",
    description:
      "نحت الجسم وشفط الدهون والفيزر مع د. لؤي السالمي في ريجوفيرا بالرياض. استشاري جراحة التجميل والترميم، البورد الكندي وFRCSC، وزمالتان تخصصيتان بأمريكا.",
    keywords: [
      "شفط الدهون",
      "شفط الدهون بالفيزر",
      "الفيزر",
      "نحت الجسم",
      "نحت الجسم 360",
      "شفط دهون البطن",
      "شد البطن",
      "نحت الخصر",
      "شفط الدهون للرجال",
      "سعر شفط الدهون",
      "نحت الجسم قبل وبعد",
      "المشد بعد شفط الدهون",
      "شفط الدهون بالرياض",
    ],
  },
  "body-pro": {
    title: "دليل مناطق الجسم وخيارات التجميل | ريجوفيرا",
    description:
      "استكشف خيارات العناية والتجميل حسب منطقة الجسم، وتعرّف على الخطوة المناسبة لبدء تقييم طبي في مركز ريجوفيرا بالرياض.",
  },
  "breast-surgery-riyadh": {
    title: "شد وتصغير وتكبير الصدر في الرياض | ريجوفيرا",
    description:
      "شد الصدر وتصغيره وتكبيره وتغيير الحشوات في الرياض مع جرّاحي التجميل في ريجوفيرا. تقييم بخصوصية كاملة ثم خطة وتكلفة واضحة قبل القرار.",
    keywords: [
      "جراحات الصدر التجميلية",
      "تكبير الصدر",
      "شد الصدر",
      "تصغير الصدر",
      "تغيير حشوات الصدر",
      "شد الثدي بعد الرضاعة",
      "علاج التثدي للرجال",
      "تجميل الصدر بالرياض",
      "سعر عملية تكبير الصدر",
    ],
  },
  "derma-offers": {
    title: "عروض الجلدية والتجميل في الرياض | ريجوفيرا",
    description:
      "اطلع على عروض الجلدية والعناية بالبشرة المتاحة في ريجوفيرا بالرياض، وسجّل طلبك ليؤكد الفريق التفاصيل ومدى ملاءمة الخدمة.",
  },
  "dr-eman-alzahrani": {
    title: "د. إيمان الزهراني | صحة المرأة وقاع الحوض بالرياض",
    description:
      "تعرفي على خدمات د. إيمان الزهراني في صحة المرأة والمسالك البولية النسائية وترميم قاع الحوض، واحجزي تقييمك في ريجوفيرا.",
  },
  "dr-karima-jamjoom": {
    title: "د. كريمة جمجوم | النساء والولادة في ريجوفيرا",
    description:
      "تعرفي على خدمات د. كريمة جمجوم في النساء والولادة وصحة المرأة، وابدئي بحجز تقييم طبي في مركز ريجوفيرا بالرياض.",
  },
  "dr-saham-arfaj": {
    title: "حجز موعد مع د. سهام العرفج بالرياض | جراحة الترميم والوذمات",
    description:
      "احجزي استشارة مع د. سهام العرفج في ريجوفيرا بالرياض لتقييم الليبوديما أو شد الترهلات وجراحات الثدي. تعرفي على الزمالة الكورية ورسوم الاستشارة وطريقة الحجز.",
    keywords: [
      "د. سهام العرفج",
      "دكتورة جراحة تجميل بالرياض",
      "جراحة الوذمات",
      "شد الترهلات بعد نزول الوزن",
    ],
  },
  "dr-maher-alahdab": {
    title: "د. ماهر الأحدب | تجميل وتنسيق الأنف بالرياض",
    description:
      "احجز استشارة تجميل الأنف مع د. ماهر الأحدب بالرياض. ناقش شكل الأنف والتنفس، خيارات تعديل عملية سابقة، والتكلفة والتعافي بعد التقييم.",
  },
  "eid-offers": {
    title: "عروض ريجوفيرا التجميلية في الرياض | احجزي الآن",
    description:
      "اختاري من عروض ريجوفيرا للعناية بالبشرة والتجميل في الرياض، وأرسلي طلبك ليؤكد الفريق تفاصيل العرض وموعد الحجز.",
  },
  "exclusive-offers": {
    title: "عروض ريجوفيرا الحصرية في الرياض | سجلي اهتمامك",
    description:
      "سجلي اهتمامك بأحدث عروض ريجوفيرا في الرياض، وسيؤكد الفريق تفاصيل العرض والخدمة المناسبة قبل تثبيت الموعد.",
  },
  "facelift-riyadh": {
    title: "شد الوجه والرقبة بالرياض مع د. لؤي السالمي | حجز استشارة",
    description:
      "فيس لفت وشد الوجه العميق والميني فيس لفت في الرياض مع د. لؤي السالمي، استشاري جراحة التجميل والترميم. احجز تقييمك واعرف الخيار المناسب والتكلفة.",
    keywords: [
      "شد الوجه",
      "فيس لفت",
      "فيس ليفت",
      "شد الوجه العميق",
      "ميني فيس لفت",
      "شد الوجه والرقبة",
      "شد الرقبة وتحديد الفك",
      "شفط اللغلوغ",
      "شد الوجه للرجال",
      "تكلفة شد الوجه",
      "شد الوجه قبل وبعد",
      "شد الوجه بالرياض",
      "د. لؤي السالمي",
    ],
  },
  "lipedema-riyadh": {
    title: "علاج الليبوديما بالرياض | حجز استشارة الوذمة الشحمية",
    description:
      "احجزي استشارة لتقييم الوذمة الشحمية في الرياض. تعرفي على الفرق بين الليبوديما والوذمة اللمفية، وخيارات تخفيف الألم ومتى يناقش الطبيب شفط الدهون.",
  },
  "lp-face-neck-lift": {
    title: "شد الرقبة وتحديد الفك في الرياض | د. لؤي السالمي",
    description:
      "لغلوغ أو جلد متدلٍّ أو ضعف في خط الفك؟ استشارة شد الرقبة مع د. لؤي السالمي في ريجوفيرا الرياض: تقييم يفرّق بين الدهون والترهل، ثم الخيار والتكلفة.",
    keywords: [
      "شد الرقبة",
      "شد الرقبة في الرياض",
      "عملية شد الرقبة",
      "تحديد الفك",
      "شد الفك",
      "ترهل الرقبة",
      "شفط اللغلوغ",
      "شد الوجه والرقبة",
      "د. لؤي السالمي",
    ],
  },
  "najwa-batarfi": {
    title: "د. نجوى باطرفي | استشارة التجميل النسائي بالرياض",
    description:
      "احجزي استشارة مع د. نجوى باطرفي، استشارية التجميل النسائي بالرياض. ناقشي تغيرات بعد الولادة والخيارات المناسبة والتكلفة بعد التقييم.",
  },
  "plastic-surgery-riyadh": {
    title: "جراحة التجميل في الرياض | مركز ريجوفيرا",
    description:
      "تعرف على خدمات جراحة التجميل في الرياض وخطوات التقييم قبل الإجراء، واحجز استشارتك في مركز ريجوفيرا.",
  },
  "prof-bandar-alharthi": {
    title: "بروف. بندر الحارثي | جراحة الثدي والغدد بالرياض",
    description:
      "تعرف على خدمات بروف. بندر الحارثي في جراحة الثدي والغدد، واحجز موعد تقييم في مركز ريجوفيرا بالرياض.",
  },
  book: {
    title: "حجز استشارة تجميل في الرياض | مركز ريجوفيرا",
    description:
      "احجز استشارتك مع استشاريي جراحة التجميل والتجميل النسائي والجلدية في ريجوفيرا بالرياض. اكتب اسمك وجوالك، ويتواصل معك الفريق لتأكيد الموعد.",
    keywords: [
      "حجز استشارة تجميل",
      "عيادة تجميل بالرياض",
      "استشاري جراحة تجميل بالرياض",
      "مركز ريجوفيرا الطبي",
      "حجز موعد جراحة تجميل",
      "عيادة جلدية وتجميل",
      "التجميل النسائي بالرياض",
    ],
  },
  "rejuvera-booking": {
    title: "حجز استشارة تجميل في الرياض | مركز ريجوفيرا",
    description:
      "احجز استشارتك مع استشاريي جراحة التجميل والتجميل النسائي والجلدية في ريجوفيرا بالرياض. اكتب اسمك وجوالك، ويتواصل معك الفريق لتأكيد الموعد.",
    keywords: [
      "حجز استشارة تجميل",
      "عيادة تجميل بالرياض",
      "استشاري جراحة تجميل بالرياض",
      "مركز ريجوفيرا الطبي",
      "حجز موعد جراحة تجميل",
      "عيادة جلدية وتجميل",
      "التجميل النسائي بالرياض",
    ],
  },
  "rejuvera-social-media": {
    title: "روابط وحجز مركز ريجوفيرا الطبي | الرياض",
    description:
      "تواصل مع مركز ريجوفيرا عبر الروابط الرسمية، أو أرسل طلب حجز ليؤكد الفريق الموعد والخدمة المناسبة في الرياض.",
  },
  "tiktok-customer": {
    title: "ريجوفيرا بالرياض | أطباء التجميل والجلدية وصحة المرأة",
    description:
      "تعرّف على أطباء ريجوفيرا وتخصصاتهم في جراحة التجميل والجلدية وصحة المرأة، واستعرض الخدمات واحجز موعد استشارتك في الرياض.",
    keywords: [
      "استشارة تجميل",
      "عيادة تجميل بالرياض",
      "شد الوجه",
      "شفط الدهون",
      "نحت الجسم",
      "تكبير الأرداف",
      "شد البطن",
      "تجميل الأنف",
    ],
  },
  tk: {
    title: "ريجوفيرا بالرياض | أطباء التجميل والجلدية وصحة المرأة",
    description:
      "تعرّف على أطباء ريجوفيرا وتخصصاتهم في جراحة التجميل والجلدية وصحة المرأة، واستعرض الخدمات واحجز موعد استشارتك في الرياض.",
    keywords: [
      "استشارة تجميل",
      "عيادة تجميل بالرياض",
      "شد الوجه",
      "شفط الدهون",
      "نحت الجسم",
      "تكبير الأرداف",
      "شد البطن",
      "تجميل الأنف",
    ],
  },
};

const DOCTOR_NAMES: Record<string, string> = {
  "dr-saham-arfaj": "د. سهام العرفج",
  "dr-eman-alzahrani": "الدكتورة إيمان الزهراني",
  "dr-karima-jamjoom": "الدكتورة كريمة جمجوم",
  "dr-maher-alahdab": "الدكتور ماهر الأحدب",
  "najwa-batarfi": "الدكتورة نجوى باطرفي",
  "prof-bandar-alharthi": "البروفيسور بندر الحارثي",
};

function compact(value: string) {
  return value.replace(/\s+/g, " ").trim();
}

function truncateAtWord(value: string, maxLength: number) {
  const normalized = compact(value);
  if (normalized.length <= maxLength) return normalized;
  const contentLimit = Math.max(1, maxLength - 1);
  const clipped = normalized.slice(0, contentLimit + 1);
  const lastSpace = clipped.lastIndexOf(" ");
  return `${clipped.slice(0, lastSpace > contentLimit * 0.65 ? lastSpace : contentLimit).trim()}…`;
}

function normalizeTitle(value: string) {
  const title = compact(value)
    .replace(/(?:\s*\|\s*Rejuvera Center){2,}$/i, " | Rejuvera Center")
    .replace(/(?:\s*\|\s*مركز ريجوفيرا الطبي){2,}$/i, " | مركز ريجوفيرا الطبي");
  return truncateAtWord(title, 60);
}

function fallbackDescription(page: CustomPageRecord) {
  const candidate = compact(
    page.metaDescription || page.seoDescription || page.titleEn || "",
  );
  if (candidate.length >= 70 && !/^Landing page\s*:/i.test(candidate)) {
    return candidate;
  }
  return `تعرف على ${page.titleAr} في مركز ريجوفيرا بالرياض، وابدأ بخطوة واضحة لحجز التقييم ومناقشة الخيارات المناسبة.`;
}

export function resolveCustomPageSeo(
  page: CustomPageRecord,
  routeSlug = page.seoSlug || page.slug,
) {
  const override =
    SEO_OVERRIDES[routeSlug === "lipedema" ? "lipedema-riyadh" : routeSlug] ||
    SEO_OVERRIDES[page.slug];
  const rawTitle =
    override?.title || page.metaTitle || page.seoTitle || page.titleAr;
  const rawDescription = override?.description || fallbackDescription(page);

  return {
    title: normalizeTitle(rawTitle),
    description: truncateAtWord(rawDescription, 158),
    keywords: override?.keywords ?? [],
  };
}

export function hasCustomPageH1(html: string) {
  return /<h1\b/i.test(html);
}

export function buildCustomPageJsonLd(input: {
  page: CustomPageRecord;
  routeSlug?: string | undefined;
  title: string;
  description: string;
  canonicalUrl: string;
  image?: string | null | undefined;
}) {
  const siteUrl = getSiteUrl();
  const doctorName =
    DOCTOR_NAMES[input.routeSlug || ""] || DOCTOR_NAMES[input.page.slug];
  const pageId = `${input.canonicalUrl}#webpage`;
  const pageNode = {
    "@type": doctorName ? "ProfilePage" : "WebPage",
    "@id": pageId,
    url: input.canonicalUrl,
    name: input.title,
    headline: input.title,
    description: input.description,
    inLanguage: "ar-SA",
    isPartOf: { "@id": `${siteUrl}#website` },
    about: { "@id": `${siteUrl}#organization` },
    breadcrumb: { "@id": `${input.canonicalUrl}#breadcrumb` },
    ...(input.image ? { primaryImageOfPage: input.image } : {}),
    ...(doctorName
      ? {
          mainEntity: {
            "@type": "Physician",
            name: doctorName,
            url: input.canonicalUrl,
            worksFor: { "@id": `${siteUrl}#organization` },
          },
        }
      : {}),
  };

  return {
    "@context": "https://schema.org",
    "@graph": [
      pageNode,
      {
        "@type": "BreadcrumbList",
        "@id": `${input.canonicalUrl}#breadcrumb`,
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "ريجوفيرا",
            item: siteUrl,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: input.title,
            item: input.canonicalUrl,
          },
        ],
      },
    ],
  };
}
