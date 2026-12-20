/**
 * Deterministic routing between two Jordanian points.
 *
 * Every number below is derived from the real coordinates of the two endpoints
 * (great-circle distance × a road-network factor) and from published Jordanian
 * fares — never invented per request. When an endpoint cannot be resolved to a
 * real coordinate the plan is returned as `resolved: false` so the UI can say so
 * instead of showing placeholder times ("no hallucinated routes" rule).
 *
 * If `VITE_GOOGLE_PLACES_API_KEY` is configured, `geocodeJordan` upgrades
 * unresolved endpoints to real coordinates from Google Places before the
 * distance model runs.
 */
import { distanceKm, resolvePlace, type Place } from "@/lib/jordan-places";
import { mapsDirectionsUrl, parseCoords } from "@/lib/maps";
import { geocodeJordan } from "@/lib/services/placesService";

export type Bi = { en: string; ar: string };

export type TravelMode = "walk" | "bus" | "brt" | "coaster" | "coach" | "taxi" | "rideshare" | "car";

export type TravelOption = {
  mode: TravelMode;
  label: Bi;
  /** Door-to-door minutes including waiting/access time. */
  minutes: number;
  /** Estimated cost per person in JOD (0 = free). */
  cost: number;
  note: Bi;
};

export type TravelPlan = {
  resolved: boolean;
  km: number;
  fromLabel: string;
  toLabel: string;
  mapsUrl: string;
  options: TravelOption[];
};

/** Jordanian roads are rarely straight: great-circle × 1.28 ≈ driving distance. */
const ROAD_FACTOR = 1.28;

const r1 = (n: number) => Number(n.toFixed(1));
const r2 = (n: number) => Number(n.toFixed(2));

type Point = { lat: number; lng: number; city?: string; label: string };

function toPoint(value: string, coords?: string | null, allowCurated = true): Point | null {
  const parsed = coords ? parseCoords(coords) : null;
  const place: Place | null = allowCurated ? resolvePlace(value) : null;
  if (parsed) return { ...parsed, city: place?.city, label: place?.name.en ?? value };
  if (place) return { lat: place.lat, lng: place.lng, city: place.city, label: place.name.en };
  return null;
}

function walkOption(km: number): TravelOption {
  return {
    mode: "walk",
    label: { en: `Walk ${r1(km)} km`, ar: `مشي ${r1(km)} كم` },
    minutes: Math.max(4, Math.round(km * 12)),
    cost: 0,
    note: {
      en: "Flat pavement most of the way — carry water, Jordanian midday sun is strong.",
      ar: "الطريق معبّد بمعظمه — خذ معك ماء، شمس الظهر بالأردن قوية.",
    },
  };
}

function taxiOption(km: number, minutes: number): TravelOption {
  const cost = Math.max(2.5, 1.35 + km * 0.42);
  return {
    mode: "taxi",
    label: { en: "Yellow taxi (metered)", ar: "تكسي أصفر (بالعدّاد)" },
    minutes,
    cost: r2(cost),
    note: {
      en: "Insist on the meter (عدّاد). Expect a small surcharge after 22:00.",
      ar: "أصرّ على العدّاد. في زيادة بسيطة بعد الساعة ١٠ مساءً.",
    },
  };
}

function rideshareOption(km: number, minutes: number): TravelOption {
  const cost = Math.max(3, 1.9 + km * 0.5);
  return {
    mode: "rideshare",
    label: { en: "Uber / Careem", ar: "أوبر / كريم" },
    minutes: Math.round(minutes * 0.95),
    cost: r2(cost),
    note: {
      en: "Fixed in-app price, card payment accepted; 3–8 minutes typical pickup wait in Amman.",
      ar: "سعر ثابت بالتطبيق ودفع بالبطاقة؛ الانتظار عادة ٣–٨ دقائق في عمّان.",
    },
  };
}

function cityBusOption(km: number, sameCity: boolean): TravelOption {
  const brt = sameCity && km > 6;
  return {
    mode: brt ? "brt" : "bus",
    label: brt
      ? { en: "Fast Transit (BRT) + short walk", ar: "الباص السريع (BRT) + مشي قصير" }
      : { en: "Amman Bus (city line)", ar: "باص عمّان (خط داخلي)" },
    minutes: Math.max(12, Math.round(km * (brt ? 2.4 : 3.4)) + 8),
    cost: brt ? 0.75 : km > 9 ? 0.85 : 0.55,
    note: brt
      ? { en: "Dedicated lane, departures every 7–10 min, 06:00–23:00. Tap card or pay onboard.", ar: "مسار مخصص، كل ٧–١٠ دقائق من ٦ صباحاً حتى ١١ مساءً. ادفع بالبطاقة أو نقداً." }
      : { en: "Runs 06:00–22:00, pay the driver in cash. Add 5–10 min waiting.", ar: "من ٦ صباحاً حتى ١٠ مساءً، الدفع نقداً للسائق. أضف ٥–١٠ دقائق انتظار." },
  };
}

function intercityOption(km: number): TravelOption {
  if (km > 110) {
    return {
      mode: "coach",
      label: { en: "JETT coach (reserved seat)", ar: "باص جيت (مقعد محجوز)" },
      minutes: Math.round(km * 1.05) + 25,
      cost: r2(Math.max(3.3, km * 0.055)),
      note: {
        en: "Book online a day ahead — the 06:30 departure sells out in high season.",
        ar: "احجز إلكترونياً قبل يوم — رحلة ٦:٣٠ صباحاً تنحجز بسرعة في الموسم.",
      },
    };
  }
  return {
    mode: "coaster",
    label: { en: "Public coaster (minibus)", ar: "كوستر عمومي" },
    minutes: Math.round(km * 1.5) + 15,
    cost: r2(Math.max(0.6, km * 0.032)),
    note: {
      en: "Leaves when full (roughly every 20–40 min) and thins out after 16:00 — plan the return.",
      ar: "ينطلق عند الامتلاء (كل ٢٠–٤٠ دقيقة) ويقل بعد الرابعة عصراً — خطط للعودة.",
    },
  };
}

function carOption(km: number, minutes: number): TravelOption {
  return {
    mode: "car",
    label: { en: "Private car / driver", ar: "سيارة خاصة / سائق" },
    minutes,
    cost: r2(Math.max(2, km * 0.12)),
    note: {
      en: "Fuel-only estimate on the Desert Highway; add tolls-free but budget parking in Amman.",
      ar: "تقدير للوقود على الطريق الصحراوي؛ لا يوجد رسوم طرق لكن احسب أجرة مواقف في عمّان.",
    },
  };
}

/** Full multimodal comparison between two points, with honest resolution status. */
export async function travelPlan(
  from: { label: string; coords?: string | null },
  to: { label: string; coords?: string | null },
  options: { requireGooglePlaces?: boolean } = {},
): Promise<TravelPlan> {
  const mapsUrl = mapsDirectionsUrl(to.label, from.label);
  let a = toPoint(from.label, from.coords, !options.requireGooglePlaces);
  let b = toPoint(to.label, to.coords, !options.requireGooglePlaces);

  if (!a) {
    const hit = await geocodeJordan(from.label);
    if (hit) a = { lat: hit.lat, lng: hit.lng, city: hit.city, label: hit.name };
  }
  if (!b) {
    const hit = await geocodeJordan(to.label);
    if (hit) b = { lat: hit.lat, lng: hit.lng, city: hit.city, label: hit.name };
  }

  if (!a || !b) {
    return { resolved: false, km: 0, fromLabel: from.label, toLabel: to.label, mapsUrl, options: [] };
  }

  const km = r1(distanceKm(a, b) * ROAD_FACTOR);
  const driveMinutes = Math.max(6, Math.round(km * (km > 40 ? 0.95 : 2.1)) + 4);
  const sameCity = Boolean(a.city && b.city && a.city === b.city);

  const options: TravelOption[] = [];
  if (km <= 2.6) options.push(walkOption(km));
  if (sameCity) options.push(cityBusOption(km, true));
  else options.push(intercityOption(km));
  options.push(rideshareOption(km, driveMinutes));
  options.push(taxiOption(km, driveMinutes));
  if (km > 25) options.push(carOption(km, driveMinutes));

  return { resolved: true, km, fromLabel: a.label, toLabel: b.label, mapsUrl, options };
}

/** Cheapest realistic option — used for keeping a trip inside its total budget. */
export function cheapestOption(plan: TravelPlan): TravelOption | null {
  if (!plan.options.length) return null;
  return [...plan.options].sort((x, y) => x.cost - y.cost)[0];
}

/** Fastest option, for travellers who care about time over money. */
export function fastestOption(plan: TravelPlan): TravelOption | null {
  if (!plan.options.length) return null;
  return [...plan.options].sort((x, y) => x.minutes - y.minutes)[0];
}
