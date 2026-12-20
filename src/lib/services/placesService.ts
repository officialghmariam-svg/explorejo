/**
 * Google Places (New) integration.
 * All live lookups run through a TanStack Start server function. The server key
 * stays private; only verified Google listings and coordinates reach the UI.
 */
export type PlaceResult = {
  id: string;
  name: string;
  address: string;
  city: string;
  rating: number;
  reviewCount: number;
  priceLevel: 1 | 2 | 3;
  openNow: boolean | null;
  lat: number;
  lng: number;
  photoUrl: string | null;
  types: string[];
  mapsUrl: string;
  website?: string | null;
  phone?: string | null;
  source: "google" | "curated";
};

export type PlacesOutcome = { results: PlaceResult[]; source: "google" | "unconfigured" | "unavailable" };

import { lookupGooglePlaces } from "@/lib/places.functions";

const JORDAN_BOUNDS = { minLat: 29, maxLat: 33.6, minLng: 34.8, maxLng: 39.7 };

function isJordanListing(place: RawPlace): boolean {
  const lat = place.location?.latitude;
  const lng = place.location?.longitude;
  const address = place.formattedAddress ?? "";
  return Number.isFinite(lat) && Number.isFinite(lng)
    && lat! >= JORDAN_BOUNDS.minLat && lat! <= JORDAN_BOUNDS.maxLat
    && lng! >= JORDAN_BOUNDS.minLng && lng! <= JORDAN_BOUNDS.maxLng
    && /\\bJordan\\b|الأردن|الاردن/i.test(address)
    && Boolean(place.id && place.displayName?.text);
}

type RawPlace = {
  id?: string;
  displayName?: { text?: string };
  formattedAddress?: string;
  rating?: number;
  userRatingCount?: number;
  priceLevel?: string;
  currentOpeningHours?: { openNow?: boolean };
  location?: { latitude?: number; longitude?: number };
  types?: string[];
  websiteUri?: string;
  nationalPhoneNumber?: string;
};

function priceOf(level?: string): 1 | 2 | 3 {
  if (level === "PRICE_LEVEL_EXPENSIVE" || level === "PRICE_LEVEL_VERY_EXPENSIVE") return 3;
  if (level === "PRICE_LEVEL_MODERATE") return 2;
  return 1;
}

function cityOf(address: string): string {
  const parts = address.split(",").map((p) => p.trim()).filter(Boolean);
  const jordanIdx = parts.findIndex((p) => /jordan|الأردن/i.test(p));
  if (jordanIdx > 0) return parts[jordanIdx - 1].replace(/\d+/g, "").trim() || "Jordan";
  return parts[parts.length - 2] ?? "Jordan";
}

function mapPlace(raw: RawPlace): PlaceResult {
  const address = raw.formattedAddress ?? "Jordan";
  const name = raw.displayName?.text ?? "Unnamed place";
  return {
    id: raw.id ?? `g-${name}`,
    name,
    address,
    city: cityOf(address),
    rating: Number(raw.rating ?? 0),
    reviewCount: Number(raw.userRatingCount ?? 0),
    priceLevel: priceOf(raw.priceLevel),
    openNow: raw.currentOpeningHours?.openNow ?? null,
    lat: Number(raw.location?.latitude),
    lng: Number(raw.location?.longitude),
    photoUrl: null,
    types: raw.types ?? [],
    mapsUrl: raw.location?.latitude != null && raw.location?.longitude != null
      ? `https://www.google.com/maps/search/?api=1&query=${raw.location.latitude},${raw.location.longitude}`
      : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${name}, ${address}`)}`,
    website: raw.websiteUri ?? null,
    phone: raw.nationalPhoneNumber ?? null,
    source: "google",
  };
}

/** Google Places Text Search restricted to Jordan. Unverified fallback data is never returned as a live place. */
export async function searchPlaces(query: string, category?: string): Promise<PlacesOutcome> {
  if (query.trim().length < 2) return { results: [], source: "unavailable" };
  try {
    const response = await lookupGooglePlaces({
      data: { mode: "search", query: query.trim(), context: category },
    });
    if (!response.configured) return { results: [], source: "unconfigured" };
    const results = response.places
      .filter(isJordanListing)
      .map(mapPlace);
    return results.length
      ? { results, source: "google" }
      : { results: [], source: "unavailable" };
  } catch {
    return { results: [], source: "unavailable" };
  }
}

/** Resolves a free-text place name to real coordinates (used by the router). */
export async function geocodeJordan(
  query: string,
): Promise<{ name: string; lat: number; lng: number; city: string } | null> {
  if (query.trim().length < 3) return null;
  try {
    const response = await lookupGooglePlaces({
      data: { mode: "geocode", query: query.trim() },
    });
    if (!response.configured) return null;
    const hit = response.places.find(isJordanListing);
    if (!hit?.location?.latitude || !hit.location.longitude || !hit.formattedAddress) return null;
    return {
      name: hit.displayName?.text ?? query,
      lat: Number(hit.location.latitude),
      lng: Number(hit.location.longitude),
      city: cityOf(hit.formattedAddress),
    };
  } catch {
    return null;
  }
}

/* ------------------------------------------------------------------ *
 * Curated Jordan fallback — real venues, used when no key is present. *
 * ------------------------------------------------------------------ */

type MockVenue = Omit<PlaceResult, "mapsUrl" | "source"> & { keywords: string };

function mock(
  id: string,
  name: string,
  address: string,
  city: string,
  rating: number,
  reviewCount: number,
  priceLevel: 1 | 2 | 3,
  lat: number,
  lng: number,
  types: string[],
  keywords: string,
): MockVenue {
  return {
    id,
    name,
    address,
    city,
    rating,
    reviewCount,
    priceLevel,
    openNow: null,
    lat,
    lng,
    photoUrl: null,
    types,
    website: null,
    phone: null,
    keywords,
  };
}

const mockVenues: MockVenue[] = [
  mock("m-hashem", "Hashem Restaurant", "Prince Mohammed St, Downtown, Amman", "Amman", 4.4, 21400, 1, 31.9528, 35.9333, ["restaurant", "vegetarian"], "falafel hummus fatteh breakfast cheap downtown مطعم هاشم"),
  mock("m-habibah", "Habibah Sweets", "King Faisal St, Downtown, Amman", "Amman", 4.6, 15200, 1, 31.9518, 35.9339, ["dessert", "bakery"], "knafeh kunafa sweets حبيبة كنافة"),
  mock("m-sufra", "Sufra Restaurant", "28 Rainbow St, Jabal Amman", "Amman", 4.5, 6100, 2, 31.9494, 35.9296, ["restaurant", "jordanian"], "mansaf jordanian traditional garden rainbow السفرة منسف"),
  mock("m-fakhreldin", "Fakhr El-Din", "40 Taha Hussein St, Amman", "Amman", 4.5, 3900, 3, 31.9556, 35.9184, ["restaurant", "lebanese"], "fine dining mezze lebanese فخر الدين"),
  mock("m-rumi", "Rumi Cafe", "Jabal Al-Weibdeh, Amman", "Amman", 4.5, 2100, 2, 31.9573, 35.9161, ["cafe"], "coffee specialty cafe weibdeh رومي كافيه"),
  mock("m-shams", "Shams El Balad", "Jabal Amman, 1st Circle", "Amman", 4.5, 2600, 2, 31.9506, 35.9284, ["cafe", "breakfast"], "brunch farm to table breakfast شمس البلد"),
  mock("m-jafra", "Jafra Cafe", "King Faisal St, Downtown, Amman", "Amman", 4.3, 4200, 1, 31.9522, 35.9345, ["cafe", "shisha"], "argileh shisha live music jafra جفرا"),
  mock("m-wildjordan", "Wild Jordan Center Cafe", "Othman Bin Affan St, Jabal Amman", "Amman", 4.5, 2900, 2, 31.9532, 35.9276, ["cafe", "eco"], "view terrace rscn crafts nature وايلد جوردن"),
  mock("m-alquds", "Al-Quds Restaurant", "King Hussein St, Downtown, Amman", "Amman", 4.3, 5100, 1, 31.9509, 35.9312, ["restaurant"], "mansaf maqluba lunch القدس"),
  mock("m-reem", "Reem Al Bawadi", "Airport Rd, Amman", "Amman", 4.3, 8800, 2, 31.8794, 35.9251, ["restaurant", "grill"], "grill mixed family ريم البوادي"),
  mock("m-sultan", "Sultan Sweets", "Sweifieh, Amman", "Amman", 4.4, 3300, 1, 31.9421, 35.8709, ["dessert"], "baklava sweets سلطان"),
  mock("m-petra-kitchen", "Petra Kitchen", "Tourism St, Wadi Musa", "Wadi Musa", 4.6, 1400, 2, 30.3226, 35.4785, ["cooking class", "restaurant"], "cooking class petra dinner مطبخ البتراء"),
  mock("m-mybrother", "My Brother's Place", "Wadi Musa, Petra", "Wadi Musa", 4.4, 900, 1, 30.3234, 35.4802, ["restaurant"], "cheap eats petra mansaf"),
  mock("m-basin", "The Basin Restaurant", "Inside Petra Archaeological Park", "Petra", 4.0, 1600, 3, 30.3238, 35.4413, ["restaurant", "buffet"], "buffet inside petra lunch"),
  mock("m-cave", "Cave Bar", "Petra Guest House, Wadi Musa", "Wadi Musa", 4.3, 2100, 2, 30.3213, 35.4576, ["bar"], "nabataean tomb bar drinks petra"),
  mock("m-beit-sitti", "Beit Sitti", "Jabal Al-Weibdeh, Amman", "Amman", 4.9, 780, 2, 31.9581, 35.9152, ["cooking class"], "home cooking class family بيت ستي"),
  mock("m-iraq-alamir", "Iraq Al-Amir Women's Cooperative", "Iraq Al-Amir, Amman", "Amman", 4.7, 320, 1, 31.9128, 35.7472, ["craft", "shop"], "paper crafts pottery women cooperative عراق الأمير"),
  mock("m-madaba-mosaic", "Madaba Mosaic Art & Handicraft Center", "King Talal St, Madaba", "Madaba", 4.6, 410, 2, 31.7178, 35.7938, ["craft", "shop"], "mosaic workshop souvenir مأدبا فسيفساء"),
  mock("m-jara", "Souk Jara", "Fawzi Ma'louf St, Jabal Amman", "Amman", 4.5, 1900, 1, 31.9503, 35.9289, ["market"], "friday craft market summer سوق جارا"),
  mock("m-ayla", "Ayla Oasis Promenade", "Ayla, Aqaba", "Aqaba", 4.6, 3100, 2, 29.5581, 35.0104, ["waterfront", "restaurant"], "marina aqaba dining lagoon أيلا"),
  mock("m-alimam", "Ali Baba Restaurant", "Al-Hammamat Al-Tunisyya St, Aqaba", "Aqaba", 4.2, 2400, 2, 29.5288, 35.0059, ["restaurant", "seafood"], "sayadieh seafood aqaba علي بابا"),
  mock("m-royal-yacht", "Royal Yacht Club Restaurant", "Aqaba Marina", "Aqaba", 4.5, 1700, 3, 29.5227, 34.9992, ["restaurant", "seafood"], "seafood sunset aqaba marina"),
  mock("m-lella", "Lella Restaurant", "Jerash City Center", "Jerash", 4.2, 640, 1, 32.2795, 35.8946, ["restaurant"], "jerash lunch after ruins جرش"),
  mock("m-green-valley", "Green Valley Restaurant", "Ajloun-Jerash Rd, Ajloun", "Ajloun", 4.3, 520, 2, 32.3311, 35.7546, ["restaurant"], "ajloun castle view lunch عجلون"),
  mock("m-zarb", "Bedouin Zarb Dinner — Rum Stars Camp", "Wadi Rum Protected Area", "Wadi Rum", 4.8, 1100, 2, 29.5765, 35.4204, ["restaurant", "camp"], "zarb bedouin dinner underground wadi rum زرب"),
  mock("m-dana", "Dana Guest House Terrace", "Dana Village, Tafileh", "Dana", 4.6, 780, 2, 30.6784, 35.6104, ["restaurant", "view"], "sunset organic dana hiking ضانا"),
  mock("m-feynan", "Feynan Ecolodge Kitchen", "Dana Biosphere Reserve", "Feynan", 4.8, 460, 2, 30.6329, 35.4459, ["restaurant", "eco"], "candlelit vegetarian bedouin ecolodge"),
  mock("m-panorama", "Panorama Dead Sea Complex", "Dead Sea Panorama Rd", "Dead Sea", 4.4, 2200, 2, 31.5405, 35.5738, ["restaurant", "view"], "dead sea view sunset panorama البحر الميت"),
  mock("m-haret", "Haret Jdoudna", "Talal St, Madaba", "Madaba", 4.4, 4300, 2, 31.7166, 35.7955, ["restaurant"], "madaba mansaf courtyard حارة جدودنا"),
  mock("m-umm-qais-house", "Beit Al-Rumman — Umm Qais House", "Umm Qais, Irbid", "Umm Qais", 4.7, 380, 2, 32.6553, 35.6842, ["restaurant", "guesthouse"], "umm qais slow food galilee view"),
];

const norm = (s: string) =>
  s.toLowerCase().replace(/[أإآ]/g, "ا").replace(/[^a-z\u0600-\u06ff0-9 ]/g, " ").replace(/\s+/g, " ").trim();

function mockSearch(query: string, category?: string): PlaceResult[] {
  const q = norm(`${query} ${category ?? ""}`);
  const tokens = q.split(" ").filter((t) => t.length > 1);
  const scored = mockVenues.map((v) => {
    const hay = norm([v.name, v.address, v.city, v.keywords, v.types.join(" ")].join(" "));
    const score = tokens.reduce((s, tk) => s + (hay.includes(tk) ? 1 : 0), 0);
    return { v, score };
  });
  const hits = tokens.length ? scored.filter((s) => s.score > 0) : scored;
  const list = (hits.length ? hits : scored).sort((a, b) => b.score - a.score || b.v.rating - a.v.rating);
  return list.slice(0, 16).map(({ v }) => ({
    ...v,
    mapsUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${v.name}, ${v.address}`)}`,
    source: "curated" as const,
  }));
}

/** Default browse list (no query) — top curated Jordan venues. */
export function featuredPlaces(): PlaceResult[] {
  return mockSearch("");
}

/* ------------------------------------------------------------------ *
 * Checking that an AI-suggested business really exists                *
 * ------------------------------------------------------------------ */

export type VerifiedPlace = { id: string; name: string; address: string; rating: number; lat: number; lng: number; mapsUrl: string };

const verifyCache = new Map<string, Promise<VerifiedPlace | null>>();

/**
 * Looks a named place up on Google Places. Returns only a Jordan listing with
 * real coordinates and a Maps link, or null when nothing matches.
 * Returns undefined when no Places key is configured, so callers can skip the check.
 */
function matchWords(value: string): string[] {
  return value.toLowerCase()
    .normalize("NFKD")
    .replace(/[\\u0300-\\u036f]/g, "")
    .replace(/[أإآ]/g, "ا")
    .split(/[^a-z؀-ۿ0-9]+/)
    .filter((word) => word.length > 2 && !["the", "restaurant", "hotel", "cafe", "coffee", "shop"].includes(word));
}

/**
 * Resolves an AI-suggested venue against a real Google listing in Jordan.
 * A generic one-word overlap is not enough to claim a match.
 */
export function verifyPlace(name: string, area: string): Promise<VerifiedPlace | null> {
  const cacheKey = `${name.trim().toLowerCase()}|${area.trim().toLowerCase()}`;
  const cached = verifyCache.get(cacheKey);
  if (cached) return cached;
  const job = (async () => {
    const response = await lookupGooglePlaces({
      data: { mode: "verify", query: name.trim(), context: area.trim() },
    });
    if (!response.configured) throw new Error("google_places_not_configured");

    const wanted = matchWords(name);
    if (!wanted.length) return null;
    const areaWords = matchWords(area).filter((word) => word !== "jordan");
    const candidates = response.places
      .filter(isJordanListing)
      .map((candidate) => {
        const actual = matchWords(candidate.displayName?.text ?? "");
        const overlap = wanted.filter((word) => actual.includes(word)).length;
        const ratio = overlap / wanted.length;
        const address = matchWords(candidate.formattedAddress ?? "");
        const areaMatches = !areaWords.length || areaWords.some((word) => address.includes(word));
        return { candidate, overlap, ratio, areaMatches };
      })
      .filter((item) => item.areaMatches && item.ratio >= (wanted.length === 1 ? 1 : 0.6))
      .sort((a, b) => b.ratio - a.ratio || b.overlap - a.overlap);

    const hit = candidates[0]?.candidate;
    if (!hit?.id || hit.location?.latitude == null || hit.location.longitude == null) return null;
    const realName = hit.displayName?.text ?? name;
    const lat = Number(hit.location.latitude);
    const lng = Number(hit.location.longitude);
    return {
      id: hit.id,
      name: realName,
      address: hit.formattedAddress ?? area,
      rating: hit.rating ?? 0,
      lat,
      lng,
      mapsUrl: `https://www.google.com/maps/search/?api=1&query=${lat},${lng}&query_place_id=${hit.id}`,
    };
  })();
  verifyCache.set(cacheKey, job);
  void job.catch(() => verifyCache.delete(cacheKey));
  return job;
}
