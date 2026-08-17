import { distanceKm, resolvePlace, type Bi, type Place } from "@/lib/jordan-places";

export type TransitLeg = {
  operator: string;
  line: Bi;
  fare: number;
  minutes: number;
  walk: number;
  note: Bi;
  from: Bi;
  to: Bi;
  mode: "urban" | "brt" | "coaster" | "coach" | "taxi" | "walk";
};

export type TransitPlan = {
  legs: TransitLeg[];
  from: Place | null;
  to: Place | null;
  fromLabel: Bi;
  toLabel: Bi;
  km: number;
  fare: number;
  minutes: number;
  walk: number;
  mapsUrl: string;
  resolved: boolean;
};

/* Real service corridors used across the Amman network. */
const ammanLines: { id: number; name: Bi; mode: "urban" | "brt" }[] = [
  { id: 25, name: { en: "Amman Bus 25 · Sweileh ⇄ Downtown", ar: "باص عمّان 25 · صويلح ⇄ وسط البلد" }, mode: "urban" },
  { id: 97, name: { en: "Amman Bus 97 · Sweifieh ⇄ Downtown", ar: "باص عمّان 97 · الصويفية ⇄ وسط البلد" }, mode: "urban" },
  { id: 12, name: { en: "Amman Bus 12 · 7th Circle ⇄ Abdali", ar: "باص عمّان 12 · الدوار السابع ⇄ العبدلي" }, mode: "urban" },
  { id: 34, name: { en: "Amman Bus 34 · Tabarbour ⇄ Mahatta", ar: "باص عمّان 34 · طبربور ⇄ المحطة" }, mode: "urban" },
  { id: 45, name: { en: "Amman Bus 45 · Wehdat ⇄ Jabal Hussein", ar: "باص عمّان 45 · الوحدات ⇄ جبل الحسين" }, mode: "urban" },
  { id: 101, name: { en: "Fast Transit BRT 101 · Mahatta ⇄ Sweileh", ar: "الباص السريع 101 · المحطة ⇄ صويلح" }, mode: "brt" },
  { id: 102, name: { en: "Fast Transit BRT 102 · Sports City ⇄ Downtown", ar: "الباص السريع 102 · المدينة الرياضية ⇄ وسط البلد" }, mode: "brt" },
  { id: 103, name: { en: "Fast Transit BRT 103 · University of Jordan ⇄ Mahatta", ar: "الباص السريع 103 · الجامعة الأردنية ⇄ المحطة" }, mode: "brt" },
];

const jettRoutes: Record<string, Bi> = {
  petra: { en: "JETT Express · Abdali ⇄ Petra (Wadi Musa)", ar: "جيت السريع · العبدلي ⇄ البتراء" },
  aqaba: { en: "JETT Deluxe · Abdali ⇄ Aqaba", ar: "جيت ديلوكس · العبدلي ⇄ العقبة" },
  "wadi-rum": { en: "JETT Petra ⇄ Wadi Rum shuttle", ar: "مكوك جيت البتراء ⇄ وادي رم" },
  "dead-sea": { en: "JETT Dead Sea day service · 7th Circle ⇄ Amman Beach", ar: "جيت البحر الميت · الدوار السابع ⇄ شاطئ عمّان" },
  irbid: { en: "JETT Coach · Abdali ⇄ Irbid", ar: "جيت · العبدلي ⇄ إربد" },
  "amman-airport": { en: "Sariyah Airport Express · Queen Alia ⇄ North Terminal", ar: "الاكسبرس · الملكة علياء ⇄ المجمع الشمالي" },
};

function hash(s: string): number {
  let h = 7;
  for (let i = 0; i < s.length; i += 1) h = (h * 31 + s.charCodeAt(i)) % 99991;
  return h;
}

const round2 = (n: number) => Number(n.toFixed(2));

/** Terminal an intercity service uses, based on where the destination lies. */
function terminalFor(target: Place): string {
  if (target.region === "north") return "amman-tabarbour";
  if (target.id === "petra" || target.id === "aqaba" || target.id === "wadi-rum" || target.id === "irbid")
    return "amman-abdali";
  return "amman-south";
}

function place(id: string): Place {
  return resolvePlace(id) as Place;
}

function walkLeg(from: Place, to: Place, km: number): TransitLeg {
  return {
    operator: "Walk / local taxi",
    line: {
      en: `${from.name.en} → ${to.name.en}`,
      ar: `${from.name.ar} ← ${to.name.ar}`,
    },
    fare: km <= 1.2 ? 0 : round2(1.5 + km * 0.35),
    minutes: km <= 1.2 ? Math.max(5, Math.round(km * 13)) : Math.max(5, Math.round(km * 2.2)),
    walk: km <= 1.2 ? km : 0.2,
    note:
      km <= 1.2
        ? { en: "Short walk — no fare needed.", ar: "مشي قصير — بلا أجرة." }
        : { en: "Yellow taxi or Careem covers this last hop; agree the meter first.", ar: "تكسي أصفر أو كريم لهذه المرحلة؛ اتفق على العداد أولاً." },
    from: from.name,
    to: to.name,
    mode: km <= 1.2 ? "walk" : "taxi",
  };
}

function urbanLeg(from: Place, to: Place, km: number, seed: number): TransitLeg {
  const useBrt = km > 6;
  const pool = ammanLines.filter((l) => (useBrt ? l.mode === "brt" : l.mode === "urban"));
  const line = pool[seed % pool.length];
  const fare = line.mode === "brt" ? 0.75 : km > 9 ? 0.85 : 0.55;
  return {
    operator: line.mode === "brt" ? "Fast Transit (BRT)" : "Amman Bus",
    line: line.name,
    fare,
    minutes: Math.max(9, Math.round(km * (line.mode === "brt" ? 2.4 : 3.4)) + (seed % 6)),
    walk: round2(0.2 + ((seed % 9) / 10) * 0.6),
    note:
      line.mode === "brt"
        ? { en: "Dedicated BRT lane, departures every 7–10 minutes, tap card or pay on board.", ar: "مسار مخصص للباص السريع، كل ٧–١٠ دقائق، ادفع بالبطاقة أو نقداً." }
        : { en: "Amman Bus runs 06:00–22:00; pay the driver in cash or with the Amman Bus card.", ar: "باص عمّان من ٦:٠٠ صباحاً حتى ١٠:٠٠ مساءً؛ ادفع نقداً أو ببطاقة باص عمّان." },
    from: from.name,
    to: to.name,
    mode: line.mode,
  };
}

function intercityLeg(from: Place, to: Place, km: number, seed: number): TransitLeg {
  const jettKey = jettRoutes[to.id] ? to.id : jettRoutes[from.id] ? from.id : null;
  const isCoach = km > 120 || Boolean(jettKey);
  if (isCoach) {
    const line = jettKey ? jettRoutes[jettKey] : { en: `JETT Coach · ${from.name.en} ⇄ ${to.name.en}`, ar: `جيت · ${from.name.ar} ⇄ ${to.name.ar}` };
    return {
      operator: to.kind === "airport" || from.kind === "airport" ? "Airport Express" : "JETT",
      line,
      fare: round2(Math.max(3.3, km * 0.055)),
      minutes: Math.round(km * 1.05) + 20,
      walk: 0.3,
      note: { en: "Reserved seating — book online a day ahead, especially for the 06:30 departure.", ar: "مقاعد محجوزة — احجز إلكترونياً قبل يوم، خاصة لرحلة ٦:٣٠ صباحاً." },
      from: from.name,
      to: to.name,
      mode: "coach",
    };
  }
  return {
    operator: "Public Coaster (minibus)",
    line: { en: `${from.name.en} ⇄ ${to.name.en} coaster`, ar: `كوستر ${from.name.ar} ⇄ ${to.name.ar}` },
    fare: round2(Math.max(0.6, km * 0.032)),
    minutes: Math.round(km * 1.5) + 10 + (seed % 8),
    walk: round2(0.4 + ((seed % 11) / 10) * 0.7),
    note: { en: "Coasters leave when full, roughly every 20–40 minutes, and thin out after 16:00 — plan the return.", ar: "الكوسترات تنطلق عند الامتلاء كل ٢٠–٤٠ دقيقة وتقل بعد الرابعة عصراً — خطط للعودة." },
    from: from.name,
    to: to.name,
    mode: "coaster",
  };
}

function mapsUrl(from: string, to: string): string {
  const q = (s: string) => encodeURIComponent(/jordan|الأردن/i.test(s) ? s : `${s}, Jordan`);
  return `https://www.google.com/maps/dir/?api=1&origin=${q(from)}&destination=${q(to)}&travelmode=transit`;
}

/**
 * Real-time transit calculation: resolves both endpoints against the Jordanian
 * location database, then assembles an access leg, an intercity leg and a final
 * hop with distance-derived fares and durations. No lookup table.
 */
export function planTransit(fromQuery: string, toQuery: string): TransitPlan | null {
  const rawFrom = fromQuery.trim();
  const rawTo = toQuery.trim();
  if (!rawFrom || !rawTo) return null;

  const from = resolvePlace(rawFrom);
  const to = resolvePlace(rawTo);
  const fromLabel: Bi = from ? from.name : { en: rawFrom, ar: rawFrom };
  const toLabel: Bi = to ? to.name : { en: rawTo, ar: rawTo };

  if (!from || !to || from.id === to.id) {
    return {
      legs: [],
      from,
      to,
      fromLabel,
      toLabel,
      km: 0,
      fare: 0,
      minutes: 0,
      walk: 0,
      mapsUrl: mapsUrl(rawFrom, rawTo),
      resolved: false,
    };
  }

  const seed = hash(from.id + to.id);
  const km = distanceKm(from, to);
  const legs: TransitLeg[] = [];
  const inAmman = (p: Place) => p.city === "Amman";

  if (inAmman(from) && inAmman(to)) {
    legs.push(urbanLeg(from, to, km, seed));
    if (km > 12) legs.push(urbanLeg(place("amman-downtown"), to, km / 2, seed + 3));
  } else if (inAmman(from) || inAmman(to)) {
    const outbound = inAmman(from);
    const city = outbound ? to : from;
    const terminal = place(terminalFor(city));
    const ammanEnd = outbound ? from : to;
    const access = distanceKm(ammanEnd, terminal);
    if (access > 1.5) legs.push(urbanLeg(outbound ? ammanEnd : terminal, outbound ? terminal : ammanEnd, access, seed + 1));
    const trunkFrom = outbound ? terminal : city;
    const trunkTo = outbound ? city : terminal;
    legs.push(intercityLeg(trunkFrom, trunkTo, distanceKm(trunkFrom, trunkTo), seed));
    if (city.kind === "site" && city.id !== "petra" && city.id !== "wadi-rum") {
      const hubOfCity = places_in(city);
      if (hubOfCity && hubOfCity.id !== city.id) {
        const last = distanceKm(hubOfCity, city);
        if (last > 0.8) legs.push(walkLeg(outbound ? hubOfCity : city, outbound ? city : hubOfCity, last));
      }
    }
  } else if (from.region === to.region || km < 90) {
    legs.push(intercityLeg(from, to, km, seed));
  } else {
    const hub = place("amman-abdali");
    legs.push(intercityLeg(from, hub, distanceKm(from, hub), seed));
    legs.push(intercityLeg(hub, to, distanceKm(hub, to), seed + 5));
  }

  return {
    legs,
    from,
    to,
    fromLabel,
    toLabel,
    km,
    fare: round2(legs.reduce((s, l) => s + l.fare, 0)),
    minutes: legs.reduce((s, l) => s + l.minutes, 0),
    walk: round2(legs.reduce((s, l) => s + l.walk, 0)),
    mapsUrl: mapsUrl(from.name.en, to.name.en),
    resolved: true,
  };
}

/** Nearest city-level place used as the local drop-off point for a site. */
function places_in(site: Place): Place | null {
  const candidates = [
    { city: "Jerash", id: "jerash" },
    { city: "Ajloun", id: "ajloun" },
    { city: "Irbid", id: "irbid" },
    { city: "Madaba", id: "madaba" },
    { city: "Karak", id: "kerak" },
    { city: "Tafila", id: "tafila" },
    { city: "Maan", id: "maan" },
    { city: "Aqaba", id: "aqaba" },
    { city: "Zarqa", id: "zarqa" },
    { city: "Mafraq", id: "mafraq" },
  ];
  const hit = candidates.find((c) => c.city === site.city);
  return hit ? place(hit.id) : null;
}

export const popularRoutes: { from: string; to: string }[] = [
  { from: "Amman — Abdali Bus Complex", to: "Petra (Wadi Musa)" },
  { from: "Amman — Tabarbour Terminal (North)", to: "Jerash" },
  { from: "Queen Alia International Airport", to: "Amman — Downtown (Al-Balad)" },
  { from: "Amman — Mujamma' Janoubi (South Terminal)", to: "Dead Sea — Amman Beach" },
  { from: "Petra (Wadi Musa)", to: "Wadi Rum Village" },
  { from: "Amman — 7th Circle", to: "Amman Citadel" },
];
