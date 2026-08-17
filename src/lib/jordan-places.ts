export type Bi = { en: string; ar: string };

export type PlaceKind = "hub" | "city" | "site" | "district" | "airport";

export type Place = {
  id: string;
  name: Bi;
  city: string;
  region: "north" | "central" | "south" | "valley";
  kind: PlaceKind;
  lat: number;
  lng: number;
  aliases: string[];
};

/**
 * Comprehensive Jordanian location database used by the transit engine,
 * the planner and the explore search. Covers governorate capitals, Amman
 * districts and terminals, and the main tourist sites.
 */
export const places: Place[] = [
  // ---- Amman terminals & districts
  { id: "amman-downtown", name: { en: "Amman — Downtown (Al-Balad)", ar: "عمّان — وسط البلد" }, city: "Amman", region: "central", kind: "district", lat: 31.9515, lng: 35.9339, aliases: ["balad", "downtown amman", "wast al balad", "وسط البلد", "المحطة"] },
  { id: "amman-abdali", name: { en: "Amman — Abdali Bus Complex", ar: "عمّان — مجمع العبدلي" }, city: "Amman", region: "central", kind: "hub", lat: 31.9662, lng: 35.9036, aliases: ["abdali", "العبدلي", "abdali boulevard"] },
  { id: "amman-tabarbour", name: { en: "Amman — Tabarbour Terminal (North)", ar: "عمّان — مجمع طبربور الشمالي" }, city: "Amman", region: "central", kind: "hub", lat: 32.0203, lng: 35.9425, aliases: ["tabarbour", "north terminal", "طبربور", "المجمع الشمالي"] },
  { id: "amman-south", name: { en: "Amman — Mujamma' Janoubi (South Terminal)", ar: "عمّان — المجمع الجنوبي" }, city: "Amman", region: "central", kind: "hub", lat: 31.8869, lng: 35.9106, aliases: ["south terminal", "wehdat", "mujamma janoubi", "المجمع الجنوبي", "الجنوبي"] },
  { id: "amman-7th", name: { en: "Amman — 7th Circle", ar: "عمّان — الدوار السابع" }, city: "Amman", region: "central", kind: "district", lat: 31.9498, lng: 35.8618, aliases: ["7th circle", "seventh circle", "الدوار السابع"] },
  { id: "amman-sweifieh", name: { en: "Amman — Sweifieh", ar: "عمّان — الصويفية" }, city: "Amman", region: "central", kind: "district", lat: 31.9418, lng: 35.8712, aliases: ["sweifieh", "swefieh", "الصويفية"] },
  { id: "amman-rainbow", name: { en: "Amman — Rainbow Street", ar: "عمّان — شارع الرينبو" }, city: "Amman", region: "central", kind: "site", lat: 31.9498, lng: 35.9306, aliases: ["rainbow street", "jabal amman", "الرينبو", "جبل عمان"] },
  { id: "amman-weibdeh", name: { en: "Amman — Jabal Al-Weibdeh", ar: "عمّان — جبل اللويبدة" }, city: "Amman", region: "central", kind: "district", lat: 31.9576, lng: 35.9165, aliases: ["weibdeh", "luweibdeh", "اللويبدة"] },
  { id: "amman-citadel", name: { en: "Amman Citadel", ar: "جبل القلعة" }, city: "Amman", region: "central", kind: "site", lat: 31.9548, lng: 35.9345, aliases: ["citadel", "jabal al qala", "قلعة عمان", "جبل القلعة"] },
  { id: "amman-theater", name: { en: "Roman Theater — Amman", ar: "المدرج الروماني" }, city: "Amman", region: "central", kind: "site", lat: 31.9515, lng: 35.9394, aliases: ["roman theater", "roman theatre", "المدرج"] },
  { id: "amman-university", name: { en: "Amman — University of Jordan", ar: "عمّان — الجامعة الأردنية" }, city: "Amman", region: "central", kind: "district", lat: 32.0136, lng: 35.8726, aliases: ["university of jordan", "jubeiha", "الجامعة الأردنية"] },
  { id: "amman-sweileh", name: { en: "Amman — Sweileh", ar: "عمّان — صويلح" }, city: "Amman", region: "central", kind: "district", lat: 32.0261, lng: 35.8355, aliases: ["sweileh", "صويلح"] },
  { id: "amman-mecca-st", name: { en: "Amman — Mecca Street", ar: "عمّان — شارع مكة" }, city: "Amman", region: "central", kind: "district", lat: 31.9683, lng: 35.8623, aliases: ["mecca street", "شارع مكة"] },
  { id: "amman-airport", name: { en: "Queen Alia International Airport", ar: "مطار الملكة علياء الدولي" }, city: "Amman", region: "central", kind: "airport", lat: 31.7226, lng: 35.9932, aliases: ["airport", "qaia", "amm", "queen alia", "المطار"] },
  { id: "amman-iraq-al-amir", name: { en: "Iraq Al-Amir", ar: "عراق الأمير" }, city: "Amman", region: "central", kind: "site", lat: 31.9128, lng: 35.7472, aliases: ["iraq al amir", "عراق الامير"] },

  // ---- North
  { id: "jerash", name: { en: "Jerash", ar: "جرش" }, city: "Jerash", region: "north", kind: "city", lat: 32.2808, lng: 35.8917, aliases: ["gerasa", "جرش"] },
  { id: "ajloun", name: { en: "Ajloun", ar: "عجلون" }, city: "Ajloun", region: "north", kind: "city", lat: 32.3326, lng: 35.7517, aliases: ["ajlun", "عجلون"] },
  { id: "ajloun-castle", name: { en: "Ajloun Castle", ar: "قلعة عجلون" }, city: "Ajloun", region: "north", kind: "site", lat: 32.3247, lng: 35.7275, aliases: ["ajloun castle", "qalat ar rabad", "قلعة عجلون"] },
  { id: "ajloun-forest", name: { en: "Ajloun Forest Reserve", ar: "محمية عجلون" }, city: "Ajloun", region: "north", kind: "site", lat: 32.3436, lng: 35.7797, aliases: ["ajloun forest", "محمية غابات عجلون"] },
  { id: "irbid", name: { en: "Irbid", ar: "إربد" }, city: "Irbid", region: "north", kind: "city", lat: 32.5556, lng: 35.85, aliases: ["irbid", "إربد"] },
  { id: "umm-qais", name: { en: "Umm Qais (Gadara)", ar: "أم قيس" }, city: "Irbid", region: "north", kind: "site", lat: 32.6531, lng: 35.6811, aliases: ["umm qais", "gadara", "أم قيس"] },
  { id: "salt", name: { en: "As-Salt", ar: "السلط" }, city: "Salt", region: "central", kind: "city", lat: 32.0392, lng: 35.7272, aliases: ["salt", "as salt", "السلط"] },
  { id: "zarqa", name: { en: "Zarqa", ar: "الزرقاء" }, city: "Zarqa", region: "central", kind: "city", lat: 32.0728, lng: 36.0876, aliases: ["zarqa", "الزرقاء"] },
  { id: "mafraq", name: { en: "Mafraq", ar: "المفرق" }, city: "Mafraq", region: "north", kind: "city", lat: 32.3434, lng: 36.208, aliases: ["mafraq", "المفرق"] },
  { id: "azraq", name: { en: "Azraq Wetland Reserve", ar: "محمية الأزرق" }, city: "Zarqa", region: "north", kind: "site", lat: 31.8333, lng: 36.8167, aliases: ["azraq", "الأزرق", "shaumari"] },
  { id: "umm-el-jimal", name: { en: "Umm el-Jimal", ar: "أم الجمال" }, city: "Mafraq", region: "north", kind: "site", lat: 32.3311, lng: 36.3706, aliases: ["umm el jimal", "أم الجمال"] },

  // ---- Central / valley
  { id: "madaba", name: { en: "Madaba", ar: "مأدبا" }, city: "Madaba", region: "central", kind: "city", lat: 31.716, lng: 35.793, aliases: ["madaba", "مأدبا"] },
  { id: "mount-nebo", name: { en: "Mount Nebo", ar: "جبل نيبو" }, city: "Madaba", region: "central", kind: "site", lat: 31.7683, lng: 35.7256, aliases: ["nebo", "جبل نيبو"] },
  { id: "bethany", name: { en: "Bethany Beyond the Jordan (Baptism Site)", ar: "المغطس" }, city: "Balqa", region: "valley", kind: "site", lat: 31.8372, lng: 35.5486, aliases: ["baptism site", "bethany", "المغطس"] },
  { id: "dead-sea", name: { en: "Dead Sea — Amman Beach", ar: "البحر الميت — شاطئ عمّان" }, city: "Dead Sea", region: "valley", kind: "site", lat: 31.559, lng: 35.4732, aliases: ["dead sea", "amman beach", "البحر الميت", "sweimeh", "السويمة"] },
  { id: "mujib", name: { en: "Wadi Mujib Siq Trail", ar: "وادي الموجب" }, city: "Dead Sea", region: "valley", kind: "site", lat: 31.4622, lng: 35.5789, aliases: ["mujib", "wadi mujib", "الموجب"] },
  { id: "hammamat-main", name: { en: "Hammamat Ma'in Hot Springs", ar: "حمامات ماعين" }, city: "Madaba", region: "valley", kind: "site", lat: 31.5972, lng: 35.5892, aliases: ["main hot springs", "hammamat", "حمامات ماعين"] },
  { id: "umm-ar-rasas", name: { en: "Umm ar-Rasas", ar: "أم الرصاص" }, city: "Madaba", region: "central", kind: "site", lat: 31.5017, lng: 35.9197, aliases: ["umm ar rasas", "أم الرصاص"] },

  // ---- South
  { id: "kerak", name: { en: "Al-Karak", ar: "الكرك" }, city: "Karak", region: "south", kind: "city", lat: 31.1808, lng: 35.7014, aliases: ["karak", "kerak", "kerak castle", "قلعة الكرك", "الكرك"] },
  { id: "tafila", name: { en: "Tafila", ar: "الطفيلة" }, city: "Tafila", region: "south", kind: "city", lat: 30.8375, lng: 35.6042, aliases: ["tafila", "الطفيلة"] },
  { id: "dana", name: { en: "Dana Biosphere Reserve", ar: "محمية ضانا" }, city: "Tafila", region: "south", kind: "site", lat: 30.6833, lng: 35.6083, aliases: ["dana", "ضانا"] },
  { id: "shobak", name: { en: "Shobak Castle", ar: "قلعة الشوبك" }, city: "Maan", region: "south", kind: "site", lat: 30.5317, lng: 35.5606, aliases: ["shobak", "shawbak", "الشوبك"] },
  { id: "petra", name: { en: "Petra (Wadi Musa)", ar: "البتراء (وادي موسى)" }, city: "Petra", region: "south", kind: "site", lat: 30.3285, lng: 35.4444, aliases: ["petra", "wadi musa", "treasury", "al khazneh", "البتراء", "وادي موسى", "الخزنة", "monastery", "الدير"] },
  { id: "little-petra", name: { en: "Little Petra (Siq al-Barid)", ar: "البتراء الصغيرة" }, city: "Petra", region: "south", kind: "site", lat: 30.3736, lng: 35.4497, aliases: ["little petra", "siq al barid", "البيضا"] },
  { id: "maan", name: { en: "Ma'an", ar: "معان" }, city: "Maan", region: "south", kind: "city", lat: 30.1962, lng: 35.7341, aliases: ["maan", "معان"] },
  { id: "wadi-rum", name: { en: "Wadi Rum Village", ar: "قرية وادي رم" }, city: "Wadi Rum", region: "south", kind: "site", lat: 29.5765, lng: 35.42, aliases: ["wadi rum", "rum", "وادي رم", "burdah", "البردة"] },
  { id: "aqaba", name: { en: "Aqaba", ar: "العقبة" }, city: "Aqaba", region: "south", kind: "city", lat: 29.532, lng: 35.0063, aliases: ["aqaba", "العقبة", "red sea", "south beach"] },
  { id: "aqaba-airport", name: { en: "King Hussein International Airport (Aqaba)", ar: "مطار الملك الحسين — العقبة" }, city: "Aqaba", region: "south", kind: "airport", lat: 29.6117, lng: 35.0181, aliases: ["aqaba airport", "ajy", "مطار العقبة"] },
];

const norm = (s: string) =>
  s
    .toLowerCase()
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/[ىي]/g, "ي")
    .replace(/[^a-z\u0600-\u06ff0-9 ]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

function score(place: Place, q: string): number {
  const hay = [place.id, place.name.en, place.name.ar, place.city, ...place.aliases].map(norm);
  if (hay.some((h) => h === q)) return 100;
  if (hay.some((h) => h.startsWith(q))) return 80;
  if (hay.some((h) => h.includes(q))) return 60;
  const tokens = q.split(" ").filter((tk) => tk.length > 2);
  if (tokens.length && tokens.every((tk) => hay.some((h) => h.includes(tk)))) return 45;
  if (tokens.some((tk) => hay.some((h) => h.includes(tk)))) return 25;
  return 0;
}

/** Autocomplete: rank the location database against a free-text query. */
export function searchPlaces(query: string, limit = 7): Place[] {
  const q = norm(query);
  if (!q) {
    return places.filter((p) => p.kind === "hub" || p.kind === "site").slice(0, limit);
  }
  return places
    .map((p) => ({ p, s: score(p, q) }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s || a.p.name.en.localeCompare(b.p.name.en))
    .slice(0, limit)
    .map((x) => x.p);
}

/** Best single match, or null when nothing in Jordan resembles the text. */
export function resolvePlace(query: string): Place | null {
  return searchPlaces(query, 1)[0] ?? null;
}

export function distanceKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const la1 = (a.lat * Math.PI) / 180;
  const la2 = (b.lat * Math.PI) / 180;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(la1) * Math.cos(la2) * Math.sin(dLng / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.sqrt(h)) * 10) / 10;
}

export function placeLabel(p: Place, lang: "en" | "ar"): string {
  return p.name[lang];
}
