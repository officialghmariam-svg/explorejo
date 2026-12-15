/**
 * Global language registry for ExploreJO. Every entry drives the UI dictionary
 * lookup, the document direction, the AI response language and the speech
 * synthesis / dictation locale.
 */
export type LangCode =
  | "en"
  | "ar"
  | "es"
  | "fr"
  | "de"
  | "it"
  | "zh"
  | "ru"
  | "hi"
  | "ur"
  | "ms"
  | "id"
  | "sw"
  | "fa"
  | "fr-GN";

export type LanguageDef = {
  code: LangCode;
  /** Name shown in the switcher, in the language itself. */
  label: string;
  english: string;
  flag: string;
  dir: "ltr" | "rtl";
  /** Locale used for speech synthesis, dictation and date formatting. */
  locale: string;
  /** How the AI is told to write, including dialect guidance. */
  aiName: string;
  /** Dictionary bucket in the generated translations file. */
  dict: string;
};

export const LANGUAGES: LanguageDef[] = [
  { code: "en", label: "English", english: "English", flag: "🇬🇧", dir: "ltr", locale: "en-US", aiName: "English", dict: "en" },
  {
    code: "ar",
    label: "العربية (أردني)",
    english: "Arabic (Jordanian)",
    flag: "🇯🇴",
    dir: "rtl",
    locale: "ar-JO",
    aiName:
      "authentic spoken Jordanian Arabic dialect (اللهجة الأردنية) — warm and friendly, using everyday expressions such as \"هلا والله\"، \"نورت الأردن\"، \"شو حابب تزور؟\"، \"بتجنن\"، \"يا سيدي\" — never stiff Modern Standard Arabic",
    dict: "ar",
  },
  { code: "es", label: "Español", english: "Spanish", flag: "🇪🇸", dir: "ltr", locale: "es-ES", aiName: "Spanish", dict: "es" },
  { code: "fr", label: "Français", english: "French", flag: "🇫🇷", dir: "ltr", locale: "fr-FR", aiName: "French", dict: "fr" },
  { code: "de", label: "Deutsch", english: "German", flag: "🇩🇪", dir: "ltr", locale: "de-DE", aiName: "German", dict: "de" },
  { code: "it", label: "Italiano", english: "Italian", flag: "🇮🇹", dir: "ltr", locale: "it-IT", aiName: "Italian", dict: "it" },
  { code: "zh", label: "中文（简体）", english: "Chinese (Simplified)", flag: "🇨🇳", dir: "ltr", locale: "zh-CN", aiName: "Simplified Chinese", dict: "zh" },
  { code: "ru", label: "Русский", english: "Russian", flag: "🇷🇺", dir: "ltr", locale: "ru-RU", aiName: "Russian", dict: "ru" },
  { code: "hi", label: "हिन्दी", english: "Hindi", flag: "🇮🇳", dir: "ltr", locale: "hi-IN", aiName: "Hindi", dict: "hi" },
  { code: "ur", label: "اردو", english: "Urdu", flag: "🇵🇰", dir: "rtl", locale: "ur-PK", aiName: "Urdu", dict: "ur" },
  { code: "ms", label: "Bahasa Melayu", english: "Malay", flag: "🇲🇾", dir: "ltr", locale: "ms-MY", aiName: "Malay (Bahasa Melayu)", dict: "ms" },
  { code: "id", label: "Bahasa Indonesia", english: "Indonesian", flag: "🇮🇩", dir: "ltr", locale: "id-ID", aiName: "Indonesian (Bahasa Indonesia)", dict: "id" },
  { code: "sw", label: "Kiswahili", english: "Swahili", flag: "🇰🇪", dir: "ltr", locale: "sw-KE", aiName: "Swahili (Kiswahili)", dict: "sw" },
  { code: "fa", label: "فارسی", english: "Persian", flag: "🇮🇷", dir: "rtl", locale: "fa-IR", aiName: "Persian (Farsi)", dict: "fa" },
  {
    code: "fr-GN",
    label: "Français (Guinée)",
    english: "French (Guinea / West Africa)",
    flag: "🇬🇳",
    dir: "ltr",
    locale: "fr-FR",
    aiName: "French as spoken in Guinea and West Africa",
    dict: "fr",
  },
];

const byCode = new Map(LANGUAGES.map((l) => [l.code, l]));

export function langDef(code: LangCode): LanguageDef {
  return byCode.get(code) ?? LANGUAGES[0];
}

export function isLangCode(value: unknown): value is LangCode {
  return typeof value === "string" && byCode.has(value as LangCode);
}

/**
 * The active UI language, mirrored here by the app state so services (speech,
 * AI calls) can follow it without threading it through every call site.
 */
let activeUiLang: LangCode = "en";

export function setActiveUiLang(code: LangCode): void {
  activeUiLang = code;
}

export function getActiveUiLang(): LangCode {
  return activeUiLang;
}

/** Language the AI should write in, or null for the built-in English/Arabic pair. */
export function extraOutputLanguage(code: unknown): LanguageDef | null {
  if (!isLangCode(code) || code === "en" || code === "ar") return null;
  return langDef(code);
}
