import {
  beforeAfterGallery,
  checkList,
  doctorProfile,
  extractAnyLeadForm,
  faqSection,
  finalBand,
  formCard,
  heroDoctor,
  journey,
  landingLinks,
  pageShell,
  polishForm,
  searchGuide,
  stickyBar,
  topBar,
  trustStrip,
} from "./landing-blocks.ts";

export const NECK_LIFT_MARKER = 'data-focused-landing="neck-lift"';

/**
 * The CMS page has no before/after section, so this page reuses two pairs the clinic
 * already publishes on https://rejuvera.sa/gallery ("قبل وبعد شد الرقبة" and
 * "شفط اللغلوغ"), all 800x800 webp. If the clinic removes them from the gallery,
 * remove them here too.
 */
const GALLERY_BASE =
  "https://pub-b17e8d423eac407cac34ee7a7904132f.r2.dev/gallery";
export const NECK_LIFT_GALLERY = [
  [
    `${GALLERY_BASE}/e4d8bf385500cc96-image-1781447769531.webp`,
    "قبل شد الرقبة",
  ],
  [
    `${GALLERY_BASE}/3326a71a218a41a1-image-1781447775684.webp`,
    "بعد شد الرقبة",
  ],
  [
    `${GALLERY_BASE}/efadde62b11587a2-image-1781447701916.webp`,
    "قبل شفط اللغلوغ",
  ],
  [
    `${GALLERY_BASE}/1dcfba1107db01a8-image-1781447707286.webp`,
    "بعد شفط اللغلوغ",
  ],
] as const;

const galleryImages = NECK_LIFT_GALLERY.map(
  ([src, alt]) =>
    `<img src="${src}" alt="${alt}" width="800" height="800" loading="lazy" decoding="async">`,
);

const optionCards = [
  [
    "01",
    "دهون تحت الذقن",
    "شفط اللغلوغ",
    "قد يناسب الامتلاء الناتج عن دهون موضعية تحت الذقن عندما تكون مرونة الجلد كافية.",
  ],
  [
    "02",
    "جلد متدلٍّ وحبال",
    "شد الرقبة",
    "يعالج الجلد الزائد، وقد يتضمن التعامل مع العضلات إذا ظهرت حبال عمودية في الرقبة.",
  ],
  [
    "03",
    "الخدان والفك والرقبة",
    "شد الوجه والرقبة",
    `عند امتداد الترهل إلى أسفل الخدين، قد يناقش الجرّاح شد المنطقتين معًا. <a href="/p/facelift-riyadh">تعرّف على الفيس لفت مع د. لؤي</a>.`,
  ],
] as const;

const chooseCards = [
  [
    "الدهون ومرونة الجلد",
    "منطقة تحت الذقن ممتلئة",
    "نتعرّف على كمية الدهون ومرونة الجلد لنحدد معك هل يكفيك شفط اللغلوغ أم يُدعَم بشد الجلد.",
  ],
  [
    "الجلد والأنسجة",
    "جلد متدلٍّ وحبال تظهر في الرقبة",
    "يقيّم الجرّاح مقدار الجلد الزائد وموقع الحبال عند حركة عضلات الرقبة.",
  ],
  [
    "الوجه مع الرقبة",
    "ترهّل عند جانبي الفك وأسفل الخدين",
    "يمكن مقارنة أثر شد الرقبة وحدها بما قد يضيفه شد أسفل الوجه.",
  ],
] as const;

const faqItems = [
  [
    "هل أحتاج شفط اللغلوغ أم شد الرقبة؟",
    `إذا كانت المشكلة دهونًا موضعية والجلد مرنًا، فقد يكون الشفط خيارًا. أما وجود جلد زائد أو حبال عضلية فيحتاج إلى تقييم مختلف.`,
  ],
  [
    "هل تدوم نتيجة شد الرقبة؟",
    `تستمر تغيّرات الجلد مع العمر، وتختلف النتيجة من شخص لآخر. يمكن للجرّاح توضيح حدود التحسن وكيفية متابعة النتيجة بعد العملية.`,
  ],
  [
    "هل يكفي الشد غير الجراحي بالأجهزة؟",
    `تختلف فائدة الأجهزة حسب درجة الترهل ونوع الأنسجة المتأثرة. يمكن مناقشة ما قد تحققه الخيارات غير الجراحية قبل اتخاذ القرار.`,
  ],
  [
    "أين تكون الندبات؟ وهل تظهر؟",
    "تُخطَّط الشقوق بحسب نوع الإجراء لتكون أقل ظهورًا قدر الإمكان، وتبهت مع الوقت. ويشرح لك د. لؤي موضعها في حالتك قبل أن تقرر.",
  ],
  [
    "متى أعود إلى عملي؟",
    "تظهر الكدمات والتورم عادةً في الأيام الأولى ثم يتراجعان تدريجيًا خلال أسابيع. يضع لك د. لؤي برنامج تعافٍ يناسب طبيعة عملك ونشاطك، وتكتمل ملامح النتيجة النهائية بعد أشهر.",
  ],
  [
    "هل شد الرقبة مناسب للرجال أيضًا؟",
    `يمكن تقييم الرقبة للرجال أيضًا. من التفاصيل المهمة عند التخطيط موضع شقوق الجراحة بالنسبة إلى اللحية وخط الشعر.`,
  ],
  [
    "هل يكفيني شد الرقبة أم أحتاج شد الوجه معه؟",
    `إذا امتد الترهل إلى جانبي الفك والخدين، فقد يكون من المفيد مناقشة المنطقتين معًا. <a href="/p/facelift-riyadh">تفاصيل شد الوجه والرقبة مع د. لؤي</a>.`,
  ],
  [
    "كم تكلفة شد الرقبة في الرياض؟",
    "تُحدَّد خطتك وتكلفتها بعد الجلسة الاستشارية، فتعرفها كاملة وبكل وضوح قبل أن تقرر. اترك بياناتك وسننسق لك موعدًا مع د. لؤي.",
  ],
] as const;

const searchGuideHtml = `<h2>الندبات والتعافي بعد عملية شد الرقبة</h2><p>قد تكون الشقوق حول الأذن أو تحت الذقن تبعًا لطريقة الجراحة. من الطبيعي أن يستغرق تراجع التورم وقتًا، وقد يحدث تغيّر في الإحساس. يشرح الجرّاح مخاطر النزيف والعدوى ومتى يمكنك العودة إلى العمل.</p><p>كم تكلفة شد الرقبة إذا احتجت إلى <a href="/services/double-chin-liposuction">شفط اللغلوغ</a> أيضًا؟ يحدّد الفحص ما إذا كنت تحتاج إلى الإجراءين، ويمكنك بعدها مراجعة بنود التكلفة مع فريق <a href="/services/neck-lift-surgery">جراحة الرقبة</a>.</p>`;

/** Presentation only. Keep the CMS form, hidden fields and native POST intact. */
export function improveNeckLiftLanding(html: string, slug: string): string {
  if (slug !== "lp-face-neck-lift" || html.includes(NECK_LIFT_MARKER))
    return html;
  const form = extractAnyLeadForm(html);
  if (!form) return html;

  const { whatsapp, contacts, book } = landingLinks();

  const hero = `<section class="fl-hero"><div class="fl-wrap fl-hero-grid"><div class="fl-intro"><p class="fl-eyebrow">شد الرقبة مع د. لؤي السالمي</p><h1>شد الرقبة وتحديد الفك في الرياض<span>هل تحتاج إلى شد الرقبة أم شفط اللغلوغ؟</span></h1><p class="fl-lead">إذا لاحظت امتلاءً تحت الذقن أو خطوطًا عمودية في الرقبة، يساعد الفحص على معرفة دور الجلد والدهون والعضلات في التغيّر الذي تراه.</p>${checkList(
    [
      "تقييم مع د. لؤي السالمي في ريجوفيرا",
      "مقارنة بين الشفط والشد الجراحي",
      "تقدير التكلفة وفترة التعافي بعد الفحص",
    ],
  )}${heroDoctor()}<div class="fl-actions">${contacts}</div><a class="fl-text-link" href="#neck-options">اكتشف الحل الأنسب لرقبتك ↓</a></div>${formCard(
    "جلسة استشارية خاصة",
    "موعد لتقييم الرقبة وخط الفك",
    "سيتواصل معك فريق الحجز لتوضيح رسوم الاستشارة وتنسيق الموعد مع د. لؤي.",
    polishForm(form, "احجز تقييم خط الفك والرقبة مع الاستشاري ←"),
  )}</div></section>`;

  const options = `<section class="fl-section" id="neck-options"><div class="fl-wrap"><p class="fl-eyebrow">الخيارات الجراحية</p><h2>الحل الذي يناسب رقبتك وخط فكك</h2><p class="fl-intro-text">يختلف اختيار الإجراء بحسب موضع الترهل ومرونة الجلد.</p><div class="fl-grid fl-options">${optionCards
    .map(
      ([number, tag, title, text]) =>
        `<div class="fl-card"><span class="fl-number">${number}</span><span class="fl-tag">${tag}</span><h3>${title}</h3><p>${text}</p></div>`,
    )
    .join(
      "",
    )}</div><p class="fl-mini-title">لمسات وخدمات متصلة</p><ul class="fl-chips"><li><a href="/services/double-chin-liposuction">شفط اللغلوغ</a></li><li><a href="/services/neck-lift-surgery">شد الرقبة</a></li><li><a href="/services/face-neck-lift">شد الوجه والرقبة</a></li><li>شد غير جراحي بالأجهزة</li></ul><p class="fl-note">ولمن يفضّل لمسة أخف، تتوفر في المركز تقنيات الشد غير الجراحي مثل الألثيرا وإمفيس لشدٍّ تدريجي للبشرة، بينما تمنح الجراحة نتيجة أوضح عند الترهل الواضح.</p></div></section>`;

  const choose = `<section class="fl-section fl-soft" id="neck-choose"><div class="fl-wrap"><p class="fl-eyebrow">من المرآة إلى الخطة</p><h2>ما الذي تتمنى تغييره في رقبتك؟</h2><p class="fl-intro-text">ابدأ مما تراه في المرآة، ونتولى معك الباقي. هكذا نترجم تطلعاتك إلى خطة:</p><div class="fl-grid fl-options">${chooseCards
    .map(
      ([approach, notice, text]) =>
        `<div class="fl-card"><span class="fl-tag">${approach}</span><h3>${notice}</h3><p>${text}</p></div>`,
    )
    .join(
      "",
    )}</div><div class="fl-actions fl-actions--center">${book("احجز تقييم خط الفك والرقبة مع الاستشاري")}</div></div></section>`;

  const cost = `<section class="fl-section" id="neck-cost"><div class="fl-wrap fl-cost"><div><p class="fl-eyebrow">وضوح يبدأ من أول لقاء</p><h2>كم سعر شد الرقبة في الرياض؟</h2><p>لكل رقبة خطتها: فشفط اللغلوغ يختلف عن شد الرقبة، وكلاهما يختلف عن شد الوجه والرقبة معًا. ولذلك تتحدد التكلفة بعد جلسة استشارية يتعرّف فيها د. لؤي على حالتك.</p><p>تعرف عندها تكلفة خطتك كاملة وما تشمله، فتقرر براحة وثقة.</p></div><div class="fl-card"><h3>ما الذي تتضمنه خطتك المخصصة؟</h3><ul><li>الإجراء الأنسب لك: شفط أو شد الرقبة أو شد الوجه والرقبة.</li><li>لمسات مكمّلة لتجديد الجلد عند الحاجة.</li><li>التخدير والمنشأة التي تُجرى فيها العملية.</li><li>المتابعة بعد العملية.</li></ul>${book("اعرف خطتك وتكلفتها مع د. لؤي")}</div></div></section>`;

  const faqAfter = `${finalBand(
    "جاهز لفك أوضح ورقبة أكثر انسيابية؟",
    "جلسة استشارية خاصة مع د. لؤي السالمي في ريجوفيرا، بكل اهتمام وسرية.",
    `${book("احجز تقييم خط الفك والرقبة مع الاستشاري")}${contacts}`,
  )}<p class="fl-note">تختلف النتائج من شخص لآخر، ويحدد د. لؤي الخطة الأنسب لك بعد الفحص. <a href="/doctors/loai-alsalmi">ملف د. لؤي السالمي</a></p>`;

  return pageShell(
    NECK_LIFT_MARKER,
    [
      topBar("روابط صفحة شد الرقبة"),
      hero,
      trustStrip("خبرة د. لؤي السالمي", [
        ["استشاري", "جراحة التجميل والترميم"],
        [
          "البورد الكندي",
          "وتدريب تخصصي في الجراحة المجهرية وجراحة اليد في الولايات المتحدة",
        ],
        ["زمالات أمريكية", "بنسلفانيا · تكساس ساوث وسترن"],
        ["25+ سنة", "خبرة طبية وجراحية"],
      ]),
      doctorProfile({
        id: "dr-loai",
        eyebrow: "تعرّف على جرّاحك",
        heading: "خبرة د. لؤي السالمي في جراحة التجميل",
        paragraphs: [
          "حصل د. لؤي على البورد الكندي والزمالة الأمريكية في جراحة اليد، وتدرّب في الجراحة المجهرية. تشمل خدمات د. لؤي في ريجوفيرا شد الرقبة وشفط اللغلوغ وشد الوجه والرقبة.",
          "يفحص د. لؤي الرقبة أثناء الراحة والحركة ويقيّم الجلد والعضلات والدهون تحت الذقن. يمكنك مناقشة ما يهمك في شكل الفك من الجانب، وموضع الجرح إذا احتجت إلى عملية.",
        ],
        principlesHeading: "في الموعد",
        principles: [
          "فحص الرقبة وخط الفك",
          "مراجعة البدائل والمخاطر",
          "تقدير مدة التعافي",
        ],
        cta: book("احجز تقييم خط الفك والرقبة مع الاستشاري"),
      }),
      options,
      choose,
      beforeAfterGallery({
        id: "neck-gallery",
        eyebrow: "لمحات من معرض المركز",
        heading: "قبل وبعد: أمثلة من معرض المركز",
        note: "صور توضيحية؛ تختلف النتائج من شخص لآخر.",
        images: galleryImages,
        captions: ["شد الرقبة", "شفط اللغلوغ"],
        fallback: "نعرض لك أمثلة تناسب حالتك خلال جلستك الاستشارية.",
        cta: book("احجز تقييم خط الفك والرقبة مع الاستشاري"),
      }),
      cost,
      journey("neck-steps", "من أول تواصل إلى قرارك", [
        ["شاركنا بياناتك", "اسمك وجوالك في أقل من دقيقة."],
        [
          "ينسّق معك فريقنا",
          "يرتّب لك الفريق موعدًا يناسبك مع د. لؤي ويجيب عن كل أسئلتك.",
        ],
        [
          "جلستك الاستشارية الخاصة",
          "ينصت إليك د. لؤي ويتعرّف على رقبتك وفكك، ثم يعرض عليك الخيارات والنتيجة المتوقعة والتعافي والتكلفة.",
        ],
        [
          "قرارك بكل هدوء",
          "تقرر في وقتك، وإن اخترت الإجراء نرافقك في كل خطوة بعده.",
        ],
      ]),
      faqSection({
        id: "neck-questions",
        eyebrow: "ما يشغل كل من يفكر في شد الرقبة",
        heading: "أسئلة عن شد الرقبة وتحديد الفك",
        items: faqItems,
        after: faqAfter,
      }),
      searchGuide("neck-search-guide", searchGuideHtml),
      stickyBar(whatsapp),
    ].join(""),
  );
}
