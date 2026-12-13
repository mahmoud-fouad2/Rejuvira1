/** Doctor facts shown on the focused landing pages.
 * Keep this list to claims with a public source (named per entry) so the doctor
 * can document every line; remove an entry rather than soften it if unconfirmed. */
export type LandingCredential = { title: string; detail: string };

const loaiCredentials: readonly LandingCredential[] = [
  {
    // KFMC physician directory, doc=1386: FRCSC, McGill and Canadian board exam.
    title: "البورد الكندي في جراحة التجميل · FRCSC",
    detail: "تدريب تخصصي في جامعة ماكجيل، كندا",
  },
  {
    // Penn Medicine, Microvascular Reconstructive Surgery fellows page (listed 2012).
    title: "زمالة الجراحة الترميمية المجهرية",
    detail: "جامعة بنسلفانيا ومركز فوكس تشيس للسرطان، الولايات المتحدة",
  },
  {
    // UT Southwestern Hand Surgery Fellowship alumni table (2011, listed at KFMC Riyadh).
    title: "زمالة جراحة اليد",
    detail: "مركز جامعة تكساس ساوث وسترن الطبي (UT Southwestern)، دالاس",
  },
  {
    // UT Southwestern alumni listing (King Fahad Medical City, Riyadh); the
    // clinic's doctor page lists him as consultant at Rejuvera today.
    title: "خبرة قيادية في جراحة التجميل والترميم",
    detail:
      "تشمل مسيرته رئاسة قسم جراحة التجميل والترميم بمدينة الملك فهد الطبية",
  },
  {
    // IAM Plast official 2026 speaker biography (conference is still upcoming).
    title: "حضور علمي دولي",
    detail: "ضمن قائمة متحدثي مؤتمر IAM Plast دبي 2026",
  },
];

export const LOAI_ALSALMI = {
  name: "د. لؤي السالمي",
  title: "استشاري جراحة التجميل والترميم",
  // Portrait supplied by the clinic (2026-10-28); the jacket carries his own name.
  // /media/doctors/loai-alsalmi.webp stays for the rest of the site.
  photo: "/media/doctors/loai-alsalmi-portrait.webp",
  profile: "/doctors/loai-alsalmi",
  experience: "تأهيل كندي وزمالتان تخصصيتان في الولايات المتحدة",
  languages: "العربية والإنجليزية",
  credentials: loaiCredentials,
};

// Colleagues shown on the booking page: names, titles and focus exactly as the
// clinic publishes them on their own landing pages; no further claims added.
export const MAHER_ALAHDAB = {
  name: "د. ماهر الأحدب",
  title: "استشاري جراحة التجميل والترميم",
  photo: "/media/doctors/maher-alahdab.webp",
  profile: "/doctors/maher-alahdab",
  page: "/p/dr-maher-alahdab",
  focus: "تجميل وتنسيق الأنف",
};

export const NATALI_DOMLOJ = {
  name: "د. ناتالي دوملوج",
  title: "استشارية الجلدية والتجميل",
  photo: "/media/doctors/natali-domloj.webp",
  profile: "/doctors/natali-domloj",
  page: "/p/dr-natali-domloj",
  focus: "نضارة البشرة والهيدرافيشيال والفراكشنال ليزر",
};

export const NAJWA_BATARFI = {
  name: "د. نجوى باطرفي",
  title: "استشارية التجميل النسائي",
  photo: "/media/doctors/najwa-batarfi.webp",
  profile: "/doctors/najwa-batarfi",
  page: "/p/najwa-batarfi",
  focus: "رعاية متخصصة في التجميل النسائي بتقييم واضح ومباشر",
};

export const SAHAM_FELLOWSHIP =
  "الزمالة الكورية في جراحة الترميم المجهري وجراحة الوذمات";
export const SAHAM_ARFAJ = {
  name: "د. سهام العرفج",
  title: "استشارية جراحة التجميل والترميم",
  photo: "/media/doctors/saham-arfaj.webp",
  profile: "/doctors/saham-arfaj",
  // Text and figure as published on the CMS body-contouring page.
  experience: "15+ سنة خبرة",
  summary: `حاصلة على ${SAHAM_FELLOWSHIP}.`,
};
