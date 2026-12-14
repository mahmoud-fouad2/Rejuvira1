"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { auth } from "@/auth";
import { canAccessAdminRoute } from "@/lib/admin-permissions";
import { saveSettingsGroup } from "@/lib/content-repository";
import { homeWinter, winterEnd, winterMode } from "@/lib/home-winter";
import { normalizeIntegrationHtml } from "@/lib/integration-snippets";
import {
  normalizeGoogleTagConfig,
  normalizeGoogleTagValue,
} from "@/lib/google-tag";

export type ExtraSettingsState = {
  status: "idle" | "success" | "error";
  message: string;
};

export async function saveWinterAction(
  _prev: ExtraSettingsState,
  formData: FormData,
): Promise<ExtraSettingsState> {
  const role = (await auth())?.user?.role;
  if (!role || !canAccessAdminRoute("/admin/settings", role)) {
    return { status: "error", message: "غير مصرّح بهذه العملية." };
  }

  const mode = winterMode.safeParse(formData.get("winterMode"));
  const through = winterEnd.safeParse(formData.get("winterThrough") ?? "");
  if (!mode.success || !through.success) {
    return { status: "error", message: "تحقق من التأثير والتاريخ." };
  }
  const winter = homeWinter(mode.data, through.data);
  if (winter.mode !== mode.data) {
    return { status: "error", message: "اختر اليوم أو تاريخًا لاحقًا." };
  }

  const saved = await saveSettingsGroup("ops", {
    winterMode: winter.mode,
    winterThrough: winter.through,
  });
  if (saved.mode === "preview") {
    return { status: "error", message: "الحفظ يتطلب اتصالًا بقاعدة البيانات." };
  }
  revalidatePath("/");
  revalidatePath("/admin/settings");
  return {
    status: "success",
    message: winter.mode === "off" ? "تم إيقاف التأثير." : "تم حفظ التأثير.",
  };
}

const opsSchema = z.object({
  defaultTheme: z.enum(["light", "dark", "system"]).default("system"),
  // Unchecked checkboxes submit nothing, so formData.get() returns null.
  // Use nullish() (string | null | undefined) so turning a toggle OFF does not
  // fail validation and silently block the whole save.
  themeToggleEnabled: z.string().nullish(),
  recaptchaEnabled: z.string().nullish(),
  maintenanceMode: z.string().nullish(),
});

function formString(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function normalizeDefaultTheme(value: string) {
  if (value === "light" || value === "فاتح دائمًا" || value === "فاتح دائما") {
    return "light";
  }
  if (value === "dark" || value === "داكن دائمًا" || value === "داكن دائما") {
    return "dark";
  }
  return "system";
}

export async function saveOperationsAction(
  _prev: ExtraSettingsState,
  formData: FormData,
): Promise<ExtraSettingsState> {
  const parsed = opsSchema.safeParse({
    defaultTheme: normalizeDefaultTheme(formString(formData, "defaultTheme")),
    themeToggleEnabled: formData.get("themeToggleEnabled"),
    recaptchaEnabled: formData.get("recaptchaEnabled"),
    maintenanceMode: formData.get("maintenanceMode"),
  });
  if (!parsed.success) {
    return { status: "error", message: "البيانات غير صحيحة." };
  }
  await saveSettingsGroup("ops", {
    defaultTheme: parsed.data.defaultTheme,
    themeToggleEnabled:
      parsed.data.themeToggleEnabled === "on" ? "true" : "false",
    recaptchaEnabled: parsed.data.recaptchaEnabled === "on" ? "true" : "false",
    maintenanceMode: parsed.data.maintenanceMode === "on" ? "true" : "false",
  });
  revalidatePath("/", "layout");
  revalidatePath("/admin/settings");
  return { status: "success", message: "تم حفظ تفضيلات التشغيل." };
}

const integrationsSchema = z.object({
  // Checkboxes: unchecked => formData.get() is null. nullish() accepts null so
  // turning a toggle OFF (e.g. disabling Chatbase) does not fail the save.
  chatbaseEnabled: z.string().nullish(),
  chatbaseWidgetId: z.string().optional().or(z.literal("")),
  googleTagEnabled: z.string().nullish(),
  googleTagUrl: z.string().trim().optional().or(z.literal("")),
  customHeadCode: z.string().optional().or(z.literal("")),
  customBodyCode: z.string().optional().or(z.literal("")),
  formWebhookEnabled: z.string().nullish(),
  // Lenient on purpose: a stale/invalid webhook URL must not block saving
  // unrelated integration settings. Delivery is best-effort and guarded
  // (dispatchJsonWebhook try/catches), so an invalid value fails safely later.
  formWebhookUrl: z.string().trim().optional().or(z.literal("")),
  formWebhookSecret: z.string().optional().or(z.literal("")),
});

export async function saveIntegrationsAction(
  _prev: ExtraSettingsState,
  formData: FormData,
): Promise<ExtraSettingsState> {
  const parsed = integrationsSchema.safeParse({
    chatbaseEnabled: formData.get("chatbaseEnabled"),
    chatbaseWidgetId: formData.get("chatbaseWidgetId") ?? "",
    googleTagEnabled: formData.get("googleTagEnabled"),
    googleTagUrl: formData.get("googleTagUrl") ?? "",
    customHeadCode: formData.get("customHeadCode") ?? "",
    customBodyCode: formData.get("customBodyCode") ?? "",
    formWebhookEnabled: formData.get("formWebhookEnabled"),
    formWebhookUrl: formData.get("formWebhookUrl") ?? "",
    formWebhookSecret: formData.get("formWebhookSecret") ?? "",
  });
  if (!parsed.success) {
    return {
      status: "error",
      message: "تأكد من صحة رابط الويب هوك وبيانات التكامل.",
    };
  }
  const googleTagRaw = parsed.data.googleTagUrl ?? "";
  const googleTagEnabled = parsed.data.googleTagEnabled === "on";
  const googleTagConfig = normalizeGoogleTagConfig(googleTagRaw);
  if (googleTagRaw && !googleTagConfig) {
    return {
      status: "error",
      message:
        "Google Tag غير صحيح. استخدم G-XXXX أو GTM-XXXX أو رابط googletagmanager.com الصحيح.",
    };
  }
  await saveSettingsGroup("integrations", {
    chatbaseEnabled: parsed.data.chatbaseEnabled === "on" ? "true" : "false",
    chatbaseWidgetId: parsed.data.chatbaseWidgetId ?? "",
    googleTagEnabled: googleTagEnabled ? "true" : "false",
    googleTagUrl: normalizeGoogleTagValue(googleTagRaw),
    customHeadCode: normalizeIntegrationHtml(parsed.data.customHeadCode ?? ""),
    customBodyCode: normalizeIntegrationHtml(parsed.data.customBodyCode ?? ""),
    formWebhookEnabled:
      parsed.data.formWebhookEnabled === "on" ? "true" : "false",
    formWebhookUrl: parsed.data.formWebhookUrl ?? "",
    formWebhookSecret: parsed.data.formWebhookSecret ?? "",
  });
  revalidatePath("/", "layout");
  revalidatePath("/admin/settings");
  return { status: "success", message: "تم حفظ التكاملات والأكواد المؤقتة." };
}

const seoSchema = z.object({
  page: z.enum([
    "home",
    "services",
    "doctors",
    "devices",
    "gallery",
    "journal",
    "about",
    "contact",
  ]),
  titleAr: z.string().min(2),
  titleEn: z.string().min(2),
  descriptionAr: z.string().min(20),
  descriptionEn: z.string().min(20),
  keywordsAr: z.string().optional().or(z.literal("")),
  keywordsEn: z.string().optional().or(z.literal("")),
});

export async function saveSeoPageAction(
  _prev: ExtraSettingsState,
  formData: FormData,
): Promise<ExtraSettingsState> {
  const parsed = seoSchema.safeParse({
    page: formData.get("page"),
    titleAr: formData.get("titleAr"),
    titleEn: formData.get("titleEn"),
    descriptionAr: formData.get("descriptionAr"),
    descriptionEn: formData.get("descriptionEn"),
    keywordsAr: formData.get("keywordsAr") ?? "",
    keywordsEn: formData.get("keywordsEn") ?? "",
  });
  if (!parsed.success) {
    return { status: "error", message: "بيانات SEO غير مكتملة." };
  }
  const { page } = parsed.data;
  await saveSettingsGroup("seo", {
    [`${page}TitleAr`]: parsed.data.titleAr,
    [`${page}TitleEn`]: parsed.data.titleEn,
    [`${page}DescriptionAr`]: parsed.data.descriptionAr,
    [`${page}DescriptionEn`]: parsed.data.descriptionEn,
    [`${page}KeywordsAr`]: parsed.data.keywordsAr ?? "",
    [`${page}KeywordsEn`]: parsed.data.keywordsEn ?? "",
  });
  revalidatePath("/", "layout");
  revalidatePath(`/${page === "home" ? "" : page}`);
  return {
    status: "success",
    message: `تم حفظ SEO للصفحة (${page}).`,
  };
}

const contactExtraSchema = z.object({
  mapsEmbedUrl: z.string().url().or(z.literal("")),
  mapsShape: z.enum(["square", "rounded"]).default("rounded"),
  addressAr: z.string().min(3),
  addressEn: z.string().min(3),
});

export async function saveContactExtraAction(
  _prev: ExtraSettingsState,
  formData: FormData,
): Promise<ExtraSettingsState> {
  const parsed = contactExtraSchema.safeParse({
    mapsEmbedUrl: formData.get("mapsEmbedUrl") ?? "",
    mapsShape: formData.get("mapsShape") ?? "rounded",
    addressAr: formData.get("addressAr"),
    addressEn: formData.get("addressEn"),
  });
  if (!parsed.success) {
    return {
      status: "error",
      message: "تأكد من صحة رابط الخرائط والعنوان قبل الحفظ.",
    };
  }
  await saveSettingsGroup("contact", {
    mapsEmbedUrl: parsed.data.mapsEmbedUrl,
    mapsShape: parsed.data.mapsShape,
    addressAr: parsed.data.addressAr,
    addressEn: parsed.data.addressEn,
  });
  revalidatePath("/contact");
  revalidatePath("/");
  return { status: "success", message: "تم حفظ بيانات الخريطة والعنوان." };
}

const SOCIAL_KEYS = [
  "instagram",
  "twitter",
  "x",
  "snapchat",
  "tiktok",
  "youtube",
  "linkedin",
  "facebook",
  "whatsappBusiness",
  "threads",
] as const;

export async function saveSocialChannelsAction(
  _prev: ExtraSettingsState,
  formData: FormData,
): Promise<ExtraSettingsState> {
  const social: Record<string, string> = {};
  const visibility: Record<string, string> = {};
  for (const key of SOCIAL_KEYS) {
    social[key] = String(formData.get(`social_${key}`) ?? "");
    visibility[key] =
      formData.get(`visibility_${key}`) === "on" ? "true" : "false";
  }
  await Promise.all([
    saveSettingsGroup("social", social),
    saveSettingsGroup("socialVisibility", visibility),
  ]);
  revalidatePath("/", "layout");
  return { status: "success", message: "تم حفظ قنوات التواصل الاجتماعي." };
}
