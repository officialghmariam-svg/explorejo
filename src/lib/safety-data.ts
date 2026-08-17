/**
 * Safety & Emergency data layer for ExploreJO.
 *
 * Everything here is a plain, typed data structure so real integrations
 * (embassy directory, medical/places API, weather & civil-defence alerts)
 * can replace the local sources later without touching the UI.
 *
 * Rule followed throughout: we never invent facilities, embassies or live
 * government alerts. Only officially published national hotlines are shipped
 * as verified data; everything else is an empty, integration-ready registry.
 */

export type Bi = { en: string; ar: string };

export type EmergencyContact = {
  id: string;
  name: Bi;
  phone: string;
  /** Digits used for the tel: link. */
  dial: string;
  description: Bi;
  category: "emergency" | "police" | "tourism";
  availableOffline: boolean;
  icon: "siren" | "shield" | "headset";
};

export type Embassy = {
  country: Bi;
  countryCode: string;
  embassyName: Bi;
  emergencyPhone: string | null;
  address: Bi | null;
  latitude: number | null;
  longitude: number | null;
  website: string | null;
  /** True only when the record comes from an official, connected source. */
  verified: boolean;
};

export type MedicalFacility = {
  id: string;
  name: Bi;
  type: "hospital" | "medical-center" | "clinic" | "pharmacy" | "emergency";
  phone: string | null;
  address: Bi | null;
  latitude: number | null;
  longitude: number | null;
  /** ISO-ish language tags, e.g. ["ar", "en"]. */
  languages: string[];
  emergencyAvailable: boolean;
  openStatus: "open" | "closed" | "unknown";
  distanceKm: number | null;
};

export type SafetyAlert = {
  id: string;
  title: Bi;
  description: Bi;
  severity: "info" | "advisory" | "warning" | "danger";
  affectedArea: Bi;
  timestamp: number | null;
  source: Bi;
  /** false = general safety information, true = live feed from an API. */
  isLive: boolean;
};

/* ------------------------------------------------------------------ *
 * Verified national hotlines (published by Jordanian authorities).
 * ------------------------------------------------------------------ */

export const emergencyContacts: EmergencyContact[] = [
  {
    id: "911",
    name: { en: "Unified Emergency Operations Center", ar: "مركز العمليات الموحد للطوارئ" },
    phone: "911",
    dial: "911",
    description: {
      en: "Civil Defense, Ambulance and Public Security.",
      ar: "الدفاع المدني والإسعاف والأمن العام.",
    },
    category: "emergency",
    availableOffline: true,
    icon: "siren",
  },
  {
    id: "tourist-police",
    name: { en: "Tourist Police — Direct Line", ar: "الشرطة السياحية — الخط المباشر" },
    phone: "+962 6 500 0080",
    dial: "+96265000080",
    description: {
      en: "For inquiries, complaints and field assistance.",
      ar: "للاستفسارات والشكاوى والمساعدة الميدانية.",
    },
    category: "police",
    availableOffline: true,
    icon: "shield",
  },
  {
    id: "mota",
    name: { en: "Ministry of Tourism — Hotline", ar: "وزارة السياحة — الخط الساخن" },
    phone: "080022200",
    dial: "080022200",
    description: {
      en: "Free from inside Jordan for reports and feedback.",
      ar: "مجاني من داخل الأردن للبلاغات والملاحظات.",
    },
    category: "tourism",
    availableOffline: true,
    icon: "headset",
  },
];

/* ------------------------------------------------------------------ *
 * Embassy directory — intentionally empty until an official source is
 * connected. Countries are listed so the picker works today and each
 * selection falls back to an honest "not connected yet" state.
 * ------------------------------------------------------------------ */

export const embassyCountries: { code: string; name: Bi }[] = [
  { code: "US", name: { en: "United States", ar: "الولايات المتحدة" } },
  { code: "GB", name: { en: "United Kingdom", ar: "المملكة المتحدة" } },
  { code: "DE", name: { en: "Germany", ar: "ألمانيا" } },
  { code: "FR", name: { en: "France", ar: "فرنسا" } },
  { code: "IT", name: { en: "Italy", ar: "إيطاليا" } },
  { code: "ES", name: { en: "Spain", ar: "إسبانيا" } },
  { code: "NL", name: { en: "Netherlands", ar: "هولندا" } },
  { code: "CA", name: { en: "Canada", ar: "كندا" } },
  { code: "AU", name: { en: "Australia", ar: "أستراليا" } },
  { code: "JP", name: { en: "Japan", ar: "اليابان" } },
  { code: "KR", name: { en: "South Korea", ar: "كوريا الجنوبية" } },
  { code: "CN", name: { en: "China", ar: "الصين" } },
  { code: "IN", name: { en: "India", ar: "الهند" } },
  { code: "TR", name: { en: "Türkiye", ar: "تركيا" } },
  { code: "EG", name: { en: "Egypt", ar: "مصر" } },
  { code: "SA", name: { en: "Saudi Arabia", ar: "السعودية" } },
  { code: "AE", name: { en: "United Arab Emirates", ar: "الإمارات" } },
];

/** Populated by a future official embassy directory integration. */
export const embassyRegistry: Record<string, Embassy> = {};

export function findEmbassy(code: string): Embassy | null {
  return embassyRegistry[code] ?? null;
}

/* ------------------------------------------------------------------ *
 * Medical directory — filled by a places/health API integration.
 * ------------------------------------------------------------------ */

export const medicalFacilities: MedicalFacility[] = [];

export const medicalTypes: { value: MedicalFacility["type"] | "all"; label: Bi }[] = [
  { value: "all", label: { en: "All", ar: "الكل" } },
  { value: "hospital", label: { en: "Hospitals", ar: "المستشفيات" } },
  { value: "medical-center", label: { en: "Medical centers", ar: "المراكز الطبية" } },
  { value: "clinic", label: { en: "Clinics", ar: "العيادات" } },
  { value: "pharmacy", label: { en: "Pharmacies", ar: "الصيدليات" } },
  { value: "emergency", label: { en: "Emergency", ar: "الطوارئ" } },
];

/* ------------------------------------------------------------------ *
 * Safety alerts — general safety information only (isLive: false).
 * A weather / civil-defence API can push live entries with isLive: true.
 * ------------------------------------------------------------------ */

export const generalSafetyInfo: SafetyAlert[] = [
  {
    id: "flash-flood",
    title: { en: "Flash flood risk in valleys", ar: "خطر السيول في الأودية" },
    description: {
      en: "During rain, valleys and water channels can flood suddenly. Avoid entering valleys or water channels and follow official safety instructions.",
      ar: "أثناء الأمطار قد تفيض الأودية والمجاري المائية فجأة. تجنّب دخول الأودية أو المجاري المائية واتبع تعليمات السلامة الرسمية.",
    },
    severity: "warning",
    affectedArea: { en: "Petra, Wadi Mujib, desert valleys", ar: "البتراء، وادي الموجب، الأودية الصحراوية" },
    timestamp: null,
    source: { en: "General safety information", ar: "معلومات سلامة عامة" },
    isLive: false,
  },
  {
    id: "sandstorm",
    title: { en: "Sandstorms & low visibility", ar: "العواصف الرملية وضعف الرؤية" },
    description: {
      en: "Sandstorms reduce visibility on desert highways. Delay desert trips, keep windows closed and carry eye protection.",
      ar: "تقلل العواصف الرملية الرؤية على الطرق الصحراوية. أجّل رحلات الصحراء وأبقِ النوافذ مغلقة واحمِ عينيك.",
    },
    severity: "advisory",
    affectedArea: { en: "Wadi Rum, Desert Highway", ar: "وادي رم، الطريق الصحراوي" },
    timestamp: null,
    source: { en: "General safety information", ar: "معلومات سلامة عامة" },
    isLive: false,
  },
  {
    id: "heat",
    title: { en: "Extreme heat & dehydration", ar: "الحرّ الشديد والجفاف" },
    description: {
      en: "Summer temperatures can exceed 40°C. Explore early or late, use shade, and drink water regularly.",
      ar: "قد تتجاوز حرارة الصيف ٤٠ درجة. تجوّل باكراً أو مساءً، استظل، واشرب الماء باستمرار.",
    },
    severity: "advisory",
    affectedArea: { en: "Aqaba, Wadi Rum, Dead Sea", ar: "العقبة، وادي رم، البحر الميت" },
    timestamp: null,
    source: { en: "General safety information", ar: "معلومات سلامة عامة" },
    isLive: false,
  },
  {
    id: "roads",
    title: { en: "Mountain roads & night driving", ar: "الطرق الجبلية والقيادة ليلاً" },
    description: {
      en: "Mountain roads can be steep, narrow and poorly lit. Drive slowly, watch for livestock and avoid unfamiliar routes after dark.",
      ar: "قد تكون الطرق الجبلية حادة وضيقة وقليلة الإنارة. قُد ببطء وانتبه للمواشي وتجنّب الطرق غير المألوفة ليلاً.",
    },
    severity: "info",
    affectedArea: { en: "King's Highway, Ajloun, Dana", ar: "طريق الملوك، عجلون، ضانا" },
    timestamp: null,
    source: { en: "General safety information", ar: "معلومات سلامة عامة" },
    isLive: false,
  },
];

/** Live alerts arrive here once a weather/civil-defence API is connected. */
export const liveAlerts: SafetyAlert[] = [];

/* ------------------------------------------------------------------ *
 * Adventure safety guidance.
 * ------------------------------------------------------------------ */

export type AdventureGuide = {
  id: string;
  title: Bi;
  icon: "hiking" | "canyon" | "mountain" | "desert";
  tips: Bi[];
};

export const adventureGuides: AdventureGuide[] = [
  {
    id: "hiking",
    title: { en: "Hiking", ar: "المشي الجبلي" },
    icon: "hiking",
    tips: [
      { en: "Follow marked trails.", ar: "التزم بالمسارات المعلَّمة." },
      { en: "Avoid dangerous routes.", ar: "تجنّب المسارات الخطرة." },
      { en: "Carry sufficient water.", ar: "احمل كمية كافية من الماء." },
      { en: "Check weather conditions.", ar: "تحقق من حالة الطقس." },
    ],
  },
  {
    id: "canyoning",
    title: { en: "Canyoning / Valleys", ar: "الأودية والانزلاق المائي" },
    icon: "canyon",
    tips: [
      {
        en: "Avoid entering valleys during potential flash-flood conditions.",
        ar: "تجنّب دخول الأودية عند احتمال حدوث سيول.",
      },
      { en: "Follow official warnings.", ar: "اتبع التحذيرات الرسمية." },
      { en: "Do not enter dangerous water channels.", ar: "لا تدخل المجاري المائية الخطرة." },
    ],
  },
  {
    id: "mountain",
    title: { en: "Mountain Activities", ar: "الأنشطة الجبلية" },
    icon: "mountain",
    tips: [
      { en: "Check weather conditions.", ar: "تحقق من حالة الطقس." },
      { en: "Avoid isolated routes when possible.", ar: "تجنّب الطرق المنعزلة قدر الإمكان." },
      { en: "Use appropriate equipment.", ar: "استخدم المعدات المناسبة." },
      { en: "Consider a qualified guide for difficult routes.", ar: "استعن بمرشد مؤهل للمسارات الصعبة." },
    ],
  },
  {
    id: "desert",
    title: { en: "Desert Adventures", ar: "مغامرات الصحراء" },
    icon: "desert",
    tips: [
      { en: "Carry enough water.", ar: "احمل ماءً كافياً." },
      { en: "Avoid traveling alone in remote areas.", ar: "تجنّب السفر منفرداً في المناطق النائية." },
      { en: "Inform someone about your route.", ar: "أخبر شخصاً بمسار رحلتك." },
      { en: "Follow local safety guidance.", ar: "اتبع إرشادات السلامة المحلية." },
    ],
  },
];

export const adventureDisclaimer: Bi = {
  en: "For high-risk activities, follow guidance from authorized tourism authorities or qualified guides. This is general advice, not official regulation.",
  ar: "للأنشطة عالية الخطورة، اتبع إرشادات الجهات السياحية المرخّصة أو المرشدين المؤهلين. هذه نصائح عامة وليست تعليمات رسمية.",
};

export const offlineInstructions: Bi[] = [
  {
    en: "Call 911 first — it works from any mobile network in Jordan, even without credit or internet.",
    ar: "اتصل بـ 911 أولاً — يعمل من أي شبكة في الأردن حتى بدون رصيد أو إنترنت.",
  },
  {
    en: "Say your location clearly: nearest town, site name or road number.",
    ar: "اذكر موقعك بوضوح: أقرب بلدة أو اسم الموقع أو رقم الطريق.",
  },
  {
    en: "Stay where you are if you are lost and can be seen from a trail or road.",
    ar: "ابقَ مكانك إذا تهت وكنت مرئياً من مسار أو طريق.",
  },
  {
    en: "Keep your phone battery for emergency calls — switch off data and dim the screen.",
    ar: "وفّر بطارية هاتفك لمكالمات الطوارئ — أغلق البيانات وخفّف إضاءة الشاشة.",
  },
];
