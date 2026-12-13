import {
  consultationOptions,
  extractAnyLeadForm,
  formCard,
  landingLinks,
  pageShell,
  polishForm,
  stickyBar,
  topBar,
  serviceLinks,
  finalBand,
} from "./landing-blocks.ts";
import { SAHAM_ARFAJ } from "./landing-doctors.ts";
import { LIPEDEMA_COVER, sahamTopics } from "./specialist-content.ts";

const lipedemaChoices = [
  ["lipedema-treatment", "تقييم الوذمة الشحمية لأول مرة"],
  ["lipedema-legs", "ثقل أو ألم في الساقين"],
  ["lipedema-arms", "أعراض في الذراعين"],
  ["lipedema-liposuction", "استشارة عن شفط دهون الليبوديما"],
  ["general-inquiry", "أحتاج مساعدة في اختيار الاستشارة"],
] as const;

export function improveEdemaLanding(html: string, slug: string) {
  const saham = slug === "dr-saham-arfaj";
  if (!saham && slug !== "lipedema" && slug !== "lipedema-riyadh") return html;
  if (html.includes('data-edema-guide="1"')) return html;
  const original = extractAnyLeadForm(html);
  if (!original) return html;
  if (
    saham
      ? !/\bs-form\b/.test(original)
      : !original.includes("rv_landing_lead_form_lipedema_riyadh")
  )
    return html;
  if (!/<select\b[^>]*\bname=["']serviceSlug["']/i.test(original)) return html;
  const form = polishForm(
    consultationOptions(
      original,
      saham
        ? [
            ...sahamTopics,
            ["general-inquiry", "استشارة ترميمية أو استفسار مع د. سهام"],
          ]
        : lipedemaChoices,
      "اختاري موضوع الاستشارة",
    ),
    saham ? "طلب موعد مع د. سهام العرفج" : "طلب موعد لتقييم الليبوديما",
  )
    .replace(
      /<p\b[^>]*class=["'](?:guarantee-note|note)["'][^>]*>[^<]*<\/p>/gi,
      "",
    )
    .replace("بماذا تشعرين أو ما الخدمة الأقرب لاحتياجك؟", "موضوع الاستشارة")
    // Negative physical offsets on a legacy hidden field expand RTL pages by 10,000px.
    .replace(/left:\s*-10000px/gi, "left:0")
    .replace("الاسم الكريم", "الاسم الكامل");
  const { contacts, book, whatsapp } = landingLinks();
  const headline = saham ? "د. سهام العرفج" : "علاج الليبوديما في الرياض";
  const focus = saham
    ? "استشارية جراحة التجميل والترميم في الرياض"
    : "تقييم الوذمة الشحمية في الساقين والذراعين";
  const lead = saham
    ? "هل يزعجك ثقل الساقين؟ هل تفكّرين في شد الترهلات بعد نزول الوزن؟ احجزي مع د. سهام لمناقشة ما يضايقك والخيارات المناسبة لكِ."
    : "إذا كانت ساقاك تؤلمانك عند اللمس وتظهر الكدمات بسهولة، فقد تتساءلين عن السبب. في الاستشارة نراجع الأعراض ونفحص توزيع الأنسجة ونناقش ما قد يخفف الثقل والألم.";
  const media = saham
    ? `<div class="ed-visual ed-visual--doctor"><img src="${SAHAM_ARFAJ.photo}" alt="د. سهام العرفج" width="800" height="800" loading="eager" fetchpriority="high"><div><strong>${SAHAM_ARFAJ.summary}</strong><a href="${SAHAM_ARFAJ.profile}">الملف الطبي لد. سهام ←</a></div></div>`
    : `<div class="ed-visual"><img src="${LIPEDEMA_COVER}" width="800" height="800" alt="مواضع الوذمة الشحمية في الساقين" loading="eager" fetchpriority="high"><div><strong>ما الفرق بين الليبوديما والوذمة اللمفية؟</strong><a href="#edema-difference">تعرّفي على الفرق بينهما ↓</a></div></div>`;
  const hero = `<section class="fl-hero"><div class="fl-wrap fl-hero-grid"><div class="fl-intro"><p class="fl-eyebrow">عيادات ريجوفيرا · الرياض</p><h1>${headline}<span>${focus}</span></h1>${media}<p class="ed-lead">${lead}</p><div class="fl-actions">${contacts}</div></div><div id="${saham ? "saham-consultation" : "booking"}">${formCard("حجز استشارة في الرياض", saham ? "موعدك مع د. سهام" : "احجزي استشارة للوذمة الشحمية", "يتواصل معك فريق ريجوفيرا لتوضيح رسوم الكشف وتأكيد الموعد.", form)}</div></div></section>`;
  const topics = saham
    ? serviceLinks([
        {
          title: "تقييم الليبوديما",
          text: "لمن تلاحظ ألمًا أو ثقلًا متكررًا في الساقين أو الذراعين وتريد معرفة السبب.",
          href: "/p/lipedema-riyadh",
        },
        {
          title: "شد البطن بعد الحمل",
          text: "تقييم الجلد الزائد ومناقشة موضع الندبة ووقت العودة للعناية بالأطفال.",
          href: "/services/tummy-tuck",
        },
        {
          title: "شد الترهلات بعد نزول الوزن",
          text: "تحديد المنطقة الأكثر تأثيرًا على حركتك، وهل تحتاج الجراحة إلى أكثر من مرحلة.",
          href: "/services/sagging-skin-tightening-surgery",
        },
        {
          title: "شد الثدي أو تصغيره",
          text: "مقارنة رفع الثدي بتخفيف حجمه، وتأثير كل خيار على الشكل والإحساس.",
          href: "/services/breast-reduction",
        },
      ])
    : `<div class="ed-compare" id="edema-difference"><div><h3>الوذمة الشحمية (الليبوديما)</h3><p>يتوزع النسيج الدهني عادةً بشكل متقارب على الجانبين، وقد يصاحبه ألم أو كدمات. غالبًا لا تتأثر القدمان أو اليدان.</p></div><div><h3>الوذمة اللمفية</h3><p>يحدث التورم عند تعثّر تصريف السائل اللمفي. قد يظهر في طرف واحد ويشمل القدم أو اليد. يحتاج التفريق بين الحالتين إلى فحص طبي.</p></div></div><p class="ed-callout">قد تجتمع الحالتان. إذا كان لديكِ تشخيص سابق، خذي تقاريرك معكِ إلى <a href="/services/lipedema-treatment">موعد تقييم الوذمة الشحمية</a>.</p>`;
  const next = saham
    ? `<h2>ماذا تعني خبرة الترميم المجهري لكِ؟</h2><p>تتطلب جراحة الترميم المجهري العمل على أوعية دقيقة. يجمع تدريب د. سهام في كوريا بين هذا المجال وجراحة الوذمات. في زيارتك، يهمّها معرفة كيف تؤثر الأعراض على الحركة والعمل، وما العلاجات التي جرّبتِها، قبل بحث الحاجة إلى أي تدخل.</p>`
    : `<h2>هل تحتاج كل حالة ليبوديما إلى شفط الدهون؟</h2><p>قد تساعد الحركة المناسبة والعناية بالجلد والملابس الضاغطة التي يختارها مختص في تخفيف الأعراض. إذا استمر الألم وأثّر في نشاطك اليومي، يمكن مناقشة مدى ملاءمة الجراحة وفوائدها ومخاطرها والتعافي بعدها.</p><p><a href="${SAHAM_ARFAJ.profile}">د. سهام العرفج</a> ${SAHAM_ARFAJ.summary} إذا رغبتِ في موعد معها، يمكنكِ ذكر اسمها عند اتصال فريق الحجز.</p>`;
  return pageShell(
    `data-focused-landing="${saham ? "saham" : "lipedema"}" data-edema-guide="1"`,
    topBar("التواصل وحجز موعد") +
      hero +
      `<section class="fl-section"><div class="fl-wrap"><p class="fl-eyebrow">${saham ? "مجالات الاستشارة" : "فهم الأعراض"}</p><h2>${saham ? "متى تحجزين مع د. سهام العرفج؟" : "كيف نميّز بين الوذمة الشحمية واللمفية؟"}</h2>${topics}</div></section>` +
      `<section class="fl-section fl-soft"><div class="fl-wrap ed-reading">${next}${finalBand(saham ? "لديكِ سؤال قبل الحجز؟" : "متى بدأت الأعراض؟", saham ? "يمكنكِ الاستفسار عن رسوم الاستشارة والمواعيد المتاحة قبل تأكيد زيارتك." : "يفيد تدوين وقت ظهور الثقل وما يزيده، وأي تغيّر في المشي أو الوقوف.", book(saham ? "احجزي مع د. سهام" : "احجزي موعد التقييم"))}</div></section>` +
      stickyBar(whatsapp),
  );
}
