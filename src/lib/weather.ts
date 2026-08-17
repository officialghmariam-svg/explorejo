import type { Bi } from "@/lib/ai-types";

export type WeatherCode = "sunny" | "hot" | "clear" | "cloudy" | "rain" | "cold" | "windy";

export type DayWeather = {
  date: string; // yyyy-mm-dd
  code: WeatherCode;
  emoji: string;
  tempC: number;
  label: Bi;
  advice: Bi;
  /** Short machine-readable hint used to bias the AI planner. */
  hint: string;
};

const labels: Record<WeatherCode, Bi> = {
  sunny: { en: "Sunny", ar: "مشمس" },
  hot: { en: "Extreme heat", ar: "حرارة شديدة" },
  clear: { en: "Clear & mild", ar: "صافٍ ومعتدل" },
  cloudy: { en: "Partly cloudy", ar: "غائم جزئياً" },
  rain: { en: "Rain showers", ar: "أمطار متفرقة" },
  cold: { en: "Cold", ar: "بارد" },
  windy: { en: "Windy", ar: "عاصف" },
};

const emojis: Record<WeatherCode, string> = {
  sunny: "☀️",
  hot: "🥵",
  clear: "🌤️",
  cloudy: "⛅",
  rain: "🌧️",
  cold: "🧥",
  windy: "💨",
};

/** Rough climate zones so Wadi Rum/Aqaba run hot and Ajloun/Jerash run cool. */
function zoneFor(place: string, coords: string): "desert" | "rift" | "highland" | "north" {
  const p = place.toLowerCase();
  if (/rum|aqaba|azraq|desert|ma'?an|maan|disi/.test(p)) return "desert";
  if (/dead sea|bahr|baptism|maghtas|jordan valley|ghor|karak|kerak|mujib/.test(p)) return "rift";
  if (/ajloun|jerash|irbid|umm qais|salt|dibeen|north/.test(p)) return "north";
  const lat = Number(coords.match(/-?\d+(\.\d+)?/)?.[0] ?? 31.9);
  if (lat >= 32.3) return "north";
  if (lat <= 30.2) return "desert";
  return "highland";
}

const baseByMonth = [12, 14, 18, 23, 28, 32, 34, 34, 31, 26, 19, 13];
const zoneOffset = { desert: 6, rift: 8, highland: 0, north: -3 } as const;

function hash(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

export function toISODate(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function addDays(d: Date, n: number): Date {
  const c = new Date(d.getTime());
  c.setDate(c.getDate() + n);
  return c;
}

export function formatDate(iso: string, lang: "en" | "ar"): string {
  const d = new Date(`${iso}T09:00:00`);
  return d.toLocaleDateString(lang === "ar" ? "ar-JO" : "en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

const advice: Record<WeatherCode, Bi> = {
  hot: {
    en: "Extreme heat — go out at sunrise or sunset, keep midday for museums and shaded sites.",
    ar: "حرارة شديدة — تحرّك عند الشروق أو الغروب واجعل الظهيرة للمتاحف والمواقع المظللة.",
  },
  sunny: {
    en: "Sunny — great for ruins and desert drives, carry 3 litres of water and a hat.",
    ar: "مشمس — مناسب للآثار ورحلات الصحراء، خذ ٣ لترات ماء وقبعة.",
  },
  clear: {
    en: "Clear and mild — perfect for the Petra Siq, hikes and long outdoor days.",
    ar: "صافٍ ومعتدل — مثالي لسيق البتراء والمشي والأيام الطويلة في الهواء الطلق.",
  },
  cloudy: {
    en: "Partly cloudy — comfortable walking weather with soft light for photos.",
    ar: "غائم جزئياً — جو مريح للمشي وإضاءة جميلة للتصوير.",
  },
  rain: {
    en: "Rain expected — avoid canyons and flash-flood wadis, favour indoor museums and covered souks.",
    ar: "أمطار متوقعة — تجنّب السيقان والأودية وخطر السيول، وفضّل المتاحف والأسواق المسقوفة.",
  },
  cold: {
    en: "Cold day — layer up, plan late starts and warm indoor stops with tea.",
    ar: "يوم بارد — البس طبقات، وابدأ متأخراً مع محطات داخلية دافئة والشاي.",
  },
  windy: {
    en: "Windy — desert dust is likely, secure hats and keep camel or balloon rides flexible.",
    ar: "عاصف — غبار محتمل في الصحراء، ثبّت قبعتك وأبقِ رحلات الجمال أو المنطاد مرنة.",
  },
};

export function forecast(place: string, coords: string, date: Date): DayWeather {
  const iso = toISODate(date);
  const zone = zoneFor(place, coords);
  const seed = hash(`${iso}|${zone}`);
  const month = date.getMonth();
  const temp = Math.round((baseByMonth[month] ?? 24) + zoneOffset[zone] + ((seed % 7) - 3));

  let code: WeatherCode;
  const roll = seed % 100;
  if (temp >= 36) code = "hot";
  else if (temp <= 12) code = "cold";
  else if (roll < 12 && month >= 10) code = "rain";
  else if (roll < 20 && zone === "desert") code = "windy";
  else if (roll < 45) code = "cloudy";
  else if (temp >= 30) code = "sunny";
  else code = "clear";

  return {
    date: iso,
    code,
    emoji: emojis[code],
    tempC: temp,
    label: labels[code],
    advice: advice[code],
    hint: `${iso}: ${zone} zone, ${labels[code].en}, ${temp}C`,
  };
}

/** Region-agnostic forecast used before destinations are known (planner input step). */
export function outlook(startDate: Date, days: number): DayWeather[] {
  return Array.from({ length: days }, (_, i) => forecast("Jordan", "31.9° N", addDays(startDate, i)));
}

export function weatherBrief(list: DayWeather[]): string {
  return list.map((w, i) => `Day ${i + 1} (${w.date}): ${w.label.en}, ~${w.tempC}°C`).join("; ");
}
