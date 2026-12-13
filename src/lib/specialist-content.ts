import {
  LOAI_ALSALMI,
  SAHAM_ARFAJ,
  SAHAM_FELLOWSHIP,
} from "./landing-doctors.ts";

export const LIPEDEMA_COVER =
  "https://pub-b17e8d423eac407cac34ee7a7904132f.r2.dev/services/d9ce2d92a1879bb0-image-1781447198908.webp";

export const sahamTopics = [
  ["lipedema-treatment", "تقييم الوذمة الشحمية (الليبوديما)"],
  ["tummy-tuck", "شد البطن"],
  ["sagging-skin-tightening-surgery", "شد الترهلات بعد نزول الوزن"],
  ["full-body-lift", "شد الجسم"],
  ["thigh-lift", "شد الفخذين"],
  ["breast-lift", "شد الثدي"],
  ["breast-reduction", "تصغير الثدي"],
  ["breast-augmentation-reshaping", "تكبير الثدي وتنسيقه"],
  ["breast-implant-replacement", "تغيير حشوات الثدي"],
] as const;

// Keep the consultation choices and the public service cards in the same order.
const specialists = {
  "saham-arfaj": {
    ...SAHAM_ARFAJ,
    page: "/p/dr-saham-arfaj",
    headline: "د. سهام العرفج | جراحة التجميل والترميم والوذمات بالرياض",
    summary:
      SAHAM_ARFAJ.summary +
      " تستقبل في ريجوفيرا بالرياض حالات الوذمات واستشارات جراحات الثدي وشد الترهلات بعد نزول الوزن.",
    heading: "من تقييم الوذمة إلى التخطيط للجراحة الترميمية",
    bio: "إذا كان ثقل الساقين يزعجك في المشي، أو لاحظتِ تغيّرًا في مقاس الذراعين، تبدأ الاستشارة بوصف ما تغيّر ومتى بدأ. تراجع د. سهام تاريخك الطبي وتفحص المنطقة لتحدّد ما يحتاج إلى تقييم إضافي. وفي استشارات شد الجسم وجراحات الثدي، توضّح لكِ مواضع الندبات المتوقعة وكيف قد يؤثر التعافي على عملك وحركتك.",
    education: [SAHAM_FELLOWSHIP],
    topics: sahamTopics,
    guide: [
      [
        "حجز موعد لتقييم الوذمات",
        "يمكنك اختيار استشارة عامة مع د. سهام إذا كنتِ لا تعرفين نوع الوذمة. يفيد إحضار تقارير الفحوصات السابقة، مع ذكر أي علاج جرّبتِه وما لاحظتِه بعده.",
      ],
      [
        "تكلفة شد الترهلات وجراحات الثدي",
        "يعتمد التقدير على المنطقة ونطاق الجراحة وإمكانية تقسيمها على مراحل. عند تنسيق الموعد يمكنك معرفة رسوم الكشف، وبعد التقييم يمكنك مراجعة بنود التخدير والمتابعة مع الفريق.",
      ],
    ],
  },
  "loai-alsalmi": {
    ...LOAI_ALSALMI,
    page: "/p/facelift-riyadh",
    headline: "د. لؤي السالمي | شد الوجه والرقبة وجراحة التجميل بالرياض",
    summary:
      "استشاري جراحة التجميل والترميم، حاصل على البورد الكندي في جراحة التجميل. احجز استشارة في ريجوفيرا بالرياض لتقييم ترهل الوجه والرقبة وخط الفك.",
    heading: "كيف يحدّد د. لؤي نطاق شد الوجه والرقبة؟",
    bio: "قد يكون أكثر ما يلفت نظرك هو تغيّر خط الفك في الصور الجانبية، بينما تلاحظ في المرآة ترهّلًا أسفل الخد. يقيّم د. لؤي الجلد والأنسجة أسفل الوجه والرقبة معًا، ثم يشرح ما قد يتغيّر بكل خيار، وأين تكون الشقوق، وما المخاطر التي تهمك بحسب تاريخك الصحي.",
    education: LOAI_ALSALMI.credentials
      .slice(0, 3)
      .map((c) => c.title + " · " + c.detail),
    topics: [
      ["face-neck-lift", "شد الوجه والرقبة"],
      ["neck-lift-surgery", "شد الرقبة وتحديد الفك"],
      ["double-chin-liposuction", "شفط اللغلوغ"],
      ["eyelid-lift-eye-rejuvenation", "جراحة الجفون"],
      ["lipedema-treatment", "تقييم الوذمة الشحمية"],
    ],
    guide: [
      [
        "استشارة شد الوجه في الرياض",
        "إذا كان سؤالك عن الشد العميق أو الميني فيس لفت، يوضّح لك د. لؤي الفرق في نطاق الجراحة وموضع الندبة. يفيد ذكر أي حقن أو خيوط أو عمليات سابقة وتاريخها.",
      ],
      [
        "ما الذي يدخل في تكلفة شد الوجه؟",
        "يختلف تقدير شد أسفل الوجه وحده عن الشد المصحوب بجراحة الرقبة. قبل اختيار موعد العملية، من المفيد معرفة ما يشمله عرض السعر من تخدير ورسوم منشأة وزيارات متابعة.",
      ],
    ],
  },
} as const;

export function specialistFor(slug: string) {
  return Object.hasOwn(specialists, slug)
    ? specialists[slug as keyof typeof specialists]
    : undefined;
}

export function specialistServices<T extends { slug: string }>(
  slug: string,
  services: readonly T[],
) {
  return specialistFor(slug)?.topics.flatMap(([key]) =>
    services.filter((s) => s.slug === key),
  );
}

const serviceAppointments = {
  "lipedema-treatment": {
    page: "/p/lipedema-riyadh",
    title: "علاج الليبوديما في الرياض | تقييم الوذمة الشحمية في ريجوفيرا",
    excerpt:
      "قد يصاحب الوذمة الشحمية ألم عند لمس الساقين أو سهولة ظهور الكدمات. احجزي موعدًا لتقييم الأعراض ومناقشة خيارات تخفيف الألم وتحسين الحركة.",
    description:
      "تبدأ الزيارة بمراجعة تاريخ الأعراض وفحص توزيع الأنسجة وأماكن الألم. قد يتشابه مظهر الليبوديما مع حالات أخرى تستدعي رعاية مختلفة. بحسب التقييم، يمكن بحث الحركة المناسبة والعلاج بالضغط بإشراف مختص، ومتى تستحق الخيارات الجراحية مناقشة أوسع. تختلف التكلفة باختلاف الخطة وعدد الجلسات أو المراحل.",
  },
  "face-neck-lift": {
    page: "/p/facelift-riyadh",
    title: "عملية شد الوجه والرقبة في الرياض | الخيارات والتكلفة | ريجوفيرا",
    excerpt:
      "هل يكفي شد أسفل الوجه أم تحتاج الرقبة إلى شد أيضًا؟ في الاستشارة يقيّم د. لؤي السالمي ترهل الخدين وخط الفك والجلد تحت الذقن، ويشرح حدود كل خيار.",
    description:
      "تختلف عملية شد الوجه بحسب موضع الترهل والأنسجة التي تحتاج إلى إعادة توزيع. يشمل التخطيط موضع الشقوق حول الأذن وخط الشعر، واحتمال الحاجة إلى شق تحت الذقن عند معالجة الرقبة. يشرح الجرّاح أثر التدخل على ملامحك، ومخاطر النزيف والندبات وتغيّر الإحساس، والوقت المتوقع للعودة إلى العمل. تتضح التكلفة بعد تحديد نطاق العملية والتخدير والمتابعة.",
  },
  "neck-lift-surgery": {
    page: "/p/lp-face-neck-lift",
    title: "شد الرقبة وتحديد الفك في الرياض | حجز موعد في ريجوفيرا",
    excerpt:
      "امتلاء أسفل الذقن وترهّل جلد الرقبة قد يظهران معًا. احجز تقييمًا مع د. لؤي السالمي لمعرفة متى يناسبك شد الرقبة وما الذي يمكن أن يتغيّر في خط الفك.",
    description:
      "يفحص الجرّاح مرونة الجلد والدهون تحت الذقن وعضلات الرقبة، ويبيّن الفرق بين شفط اللغلوغ وشد الرقبة وكيف يؤثر كل منهما على المظهر الجانبي. تتناول الاستشارة موضع الندبات واحتمال التورم أو تغيّر الإحساس وفترة التوقف عن العمل. يعتمد تقدير التكلفة على نطاق التدخل وما إذا كان يشمل أسفل الوجه.",
  },
} as const;

export function appointmentFor(slug: string) {
  return Object.hasOwn(serviceAppointments, slug)
    ? serviceAppointments[slug as keyof typeof serviceAppointments]
    : undefined;
}

// Suppress unrelated historic service links without assigning new procedures.
// Edema assessment is the additional clinic-confirmed consultation.
export function relatedDoctorSlugs(service: {
  slug: string;
  doctorSlugs: readonly string[];
}) {
  const slugs = new Set(service.doctorSlugs);
  if (service.slug === "lipedema-treatment") slugs.add("saham-arfaj");
  else if (!sahamTopics.some(([key]) => key === service.slug))
    slugs.delete("saham-arfaj");
  return slugs;
}
