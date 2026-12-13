import test from "node:test";
import assert from "node:assert/strict";
import { improveFocusedLanding } from "./focused-landing.ts";
import {
  specialistFor,
  relatedDoctorSlugs,
  specialistServices,
  sahamTopics,
  LIPEDEMA_COVER,
} from "./specialist-content.ts";
import { sanitizeHtml } from "./sanitize-html.ts";
import { SAHAM_FELLOWSHIP } from "./landing-doctors.ts";
import { assertLandingCopyRules } from "./landing-copy-rules.ts";
import { landingSearchProfile } from "./landing-search-content.ts";

function source(saham: boolean) {
  return `<div>شد الوجه<img src="/media/curated/clinic-interior.jpeg"><form ${saham ? 'class="s-form"' : 'class="form" id="rv_landing_lead_form_lipedema_riyadh"'} action="/api/leads" method="post"><input name="fullName" required><input name="phone" required><input type="hidden" name="utm_source" value="sample"><div style="position:absolute!important;left:-10000px!important"><label><input name="rv_hp_field"></label></div><select name="serviceSlug" required><option value="rhinoplasty">تجميل الأنف</option></select><button type="submit">حجز</button><a href="/privacy">سياسة الخصوصية</a></form></div>`;
}
for (const slug of ["dr-saham-arfaj", "lipedema", "lipedema-riyadh"]) {
  test(
    slug +
      " keeps one native, attributed form and removes unrelated media and treatments",
    () => {
      const saham = slug === "dr-saham-arfaj";
      const html = improveFocusedLanding(source(saham), slug);
      assert.equal(improveFocusedLanding(html, slug), html);
      const clean = sanitizeHtml(html);
      assert.equal(clean.match(/<form\b/g)?.length, 1);
      assert.equal(clean.match(/<h1>/g)?.length, 1);
      assert.match(clean, /action="\/api\/leads" method="post"/);
      assert.match(clean, /name="utm_source" value="sample"/);
      assert.match(clean, /name="rv_hp_field"/);
      assert.doesNotMatch(clean, /-10000px/);
      assert.match(clean, /name="serviceSlug" required/);
      assert.match(clean, /href="\/privacy"/);
      assert.match(clean, /value="lipedema-treatment"/);
      assert.ok(clean.includes(SAHAM_FELLOWSHIP));
      assert.doesNotMatch(
        clean +
          JSON.stringify(
            landingSearchProfile(
              slug,
              "lipedema" === slug ? "lipedema-riyadh" : slug,
            ),
          ),
        /شد الوجه|جراحة الوجه|تجميل الأنف|الجفون|شد الرقبة|rhinoplasty|clinic-interior|clinic-treatment-room|neck-lift|loai-alsalmi|<script/,
      );
      if (saham)
        for (const [key] of sahamTopics)
          assert.ok(clean.includes(`value="${key}"`));
      else {
        assert.ok(clean.includes(LIPEDEMA_COVER));
        assert.doesNotMatch(
          clean,
          /tummy-tuck|vaser|breast|\/gallery\/|\/media\/doctors\//,
        );
      }
      assertLandingCopyRules(clean);
      assert.equal(improveFocusedLanding(source(!saham), slug), source(!saham));
      assert.equal(
        improveFocusedLanding(source(saham) + source(saham), slug),
        source(saham) + source(saham),
      );
    },
  );
}
test("consultation menus select published service records by specialist and preserve the generic default", () => {
  const entries = [
    "dermatology-consultation",
    "lipedema-treatment",
    "face-neck-lift",
    "neck-lift-surgery",
    "tummy-tuck",
  ].map((slug) => ({ slug }));
  assert.deepEqual(
    specialistServices("saham-arfaj", entries)?.map((s) => s.slug),
    ["lipedema-treatment", "tummy-tuck"],
  );
  assert.deepEqual(
    specialistServices("loai-alsalmi", entries)?.map((s) => s.slug),
    ["face-neck-lift", "neck-lift-surgery", "lipedema-treatment"],
  );
  assert.equal(specialistServices("another", entries), undefined);
  assert.equal(specialistFor("constructor"), undefined);
});

test("reciprocal service links retain colleagues and never link Saham to face treatments", () => {
  const doctorSlugs = ["loai-alsalmi", "saham-arfaj"];
  for (const slug of [
    "face-neck-lift",
    "neck-lift-surgery",
    "rhinoplasty-nose-reshaping",
  ])
    assert.deepEqual(
      [...relatedDoctorSlugs({ slug, doctorSlugs })],
      ["loai-alsalmi"],
    );
  assert.ok(
    relatedDoctorSlugs({ slug: "lipedema-treatment", doctorSlugs: [] }).has(
      "saham-arfaj",
    ),
  );
  assert.deepEqual(
    [...relatedDoctorSlugs({ slug: "tummy-tuck", doctorSlugs })],
    doctorSlugs,
  );
});
