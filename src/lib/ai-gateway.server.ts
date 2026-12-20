import { landmarkCatalog, findCatalogEntry } from "@/lib/landmark-catalog";
import { answerQuestion } from "@/lib/jordan-data";
import { extraOutputLanguage } from "@/lib/languages";
import type {
  ChatMessage,
  ChatResult,
  GuideContext,
  LocalFind,
  LocalSearchResult,
  PlanDay,
  TransitAdvice,
  TransitMode,
  TransitOption,
  TripPlanResult,
  VisionResult,
} from "@/lib/ai-types";


class FriendlyAiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

/**
 * AI provider: Google's Gemini API (OpenAI-compatible endpoint) with keys from Google AI Studio.
 * GEMINI_API_KEY (+ _2, _3 …) are tried in turn when the one before runs out.
 */
const GEMINI_ENDPOINT = "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions";
const GEMINI_MODEL = process.env["GEMINI_MODEL"] || "gemini-3.8-flash";
// Lighter model tried with the same keys once the main model's quota runs out (own quota).
const GEMINI_FALLBACK_MODEL = process.env["GEMINI_FALLBACK_MODEL"] ?? "gemini-3.5-flash-lite";

type Provider = { url: string; headers: Record<string, string>; model: string; direct?: boolean; key?: string };

/**
 * Gemini keys, tried in order. Either several keys in GEMINI_API_KEY separated by commas,
 * or GEMINI_API_KEY, GEMINI_API_KEY_2, GEMINI_API_KEY_3 … (up to _10).
 * Note: Google counts free-tier limits per Google Cloud project, so each key must come
 * from a different project for the fallback to add capacity.
 */
function geminiKeys(): string[] {
  const raw = [process.env["GEMINI_API_KEY"] ?? ""];
  for (let i = 2; i <= 10; i++) raw.push(process.env[`GEMINI_API_KEY_${i}`] ?? "");
  const keys = raw
    .flatMap((v) => v.split(","))
    .map((k) => k.trim())
    .filter(Boolean);
  return [...new Set(keys)];
}

// Keys that recently ran out (429) or were rejected, and when to try them again.
const keyRestUntil = new Map<string, number>();
const RATE_LIMIT_REST_MS = 60_000;
const BAD_KEY_REST_MS = 60 * 60_000;

function providers(): Provider[] {
  const list: Provider[] = [];
  const now = Date.now();
  const keys = geminiKeys();
  // Every key on the main model first, then every key on the lighter model, which has
  // its own separate free quota. Rested slots go first; ones still resting go last.
  const slots = [GEMINI_MODEL, GEMINI_FALLBACK_MODEL]
    .filter((m, i, a) => m && a.indexOf(m) === i)
    .flatMap((model) => keys.map((key) => ({ key, model, id: `${model}|${key}` })));
  const ready = slots.filter((x) => (keyRestUntil.get(x.id) ?? 0) <= now);
  const resting = slots.filter((x) => (keyRestUntil.get(x.id) ?? 0) > now);
  for (const x of [...ready, ...resting]) {
    list.push({ url: GEMINI_ENDPOINT, headers: { Authorization: `Bearer ${x.key}` }, model: x.model, direct: true, key: x.id });
  }
  return list;
}

async function callGateway(body: Record<string, unknown>): Promise<string> {
  const list = providers();
  if (!list.length) throw new FriendlyAiError("AI provider not configured", 503);

  let lastError: FriendlyAiError | null = null;
  // Bound the whole provider/fallback chain so one chat turn cannot wait through every key indefinitely.
  const deadline = Date.now() + 36_000;

  for (const p of list) {
    const remaining = deadline - Date.now();
    if (remaining <= 0) break;

    let res: Response;
    try {
      res = await fetch(p.url, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...p.headers },
        signal: AbortSignal.timeout(Math.min(18_000, remaining)),
        // Gemini 3 models on Google API drop the old sampling knobs (temperature etc.).
        body: JSON.stringify({ model: p.model, ...body, ...(p.direct ? { temperature: undefined } : {}) }),
      });
    } catch {
      lastError = new FriendlyAiError("network_error", 502);
      continue;
    }

    if (res.ok) {
      if (p.key) keyRestUntil.delete(p.key);
      const json = (await res.json()) as { choices?: { message?: { content?: string } }[] };
      const text = json.choices?.[0]?.message?.content?.trim();
      if (text) return text;
      lastError = new FriendlyAiError("empty_response", 502);
      continue;
    }

    if (p.key && (res.status === 429 || res.status === 401 || res.status === 403)) {
      keyRestUntil.set(p.key, Date.now() + (res.status === 429 ? RATE_LIMIT_REST_MS : BAD_KEY_REST_MS));
    }
    if (res.status === 429) lastError = new FriendlyAiError("rate_limited", 429);
    else if (res.status === 402) lastError = new FriendlyAiError("no_credits", 402);
    else lastError = new FriendlyAiError(`upstream_${res.status}`, res.status);
  }

  throw lastError ?? new FriendlyAiError("AI request timed out or no provider was available", 504);
}

/* ---------------- Travel companion chat ---------------- */

function systemPrompt(ctx: GuideContext): string {
  const lines = [
    "You are the ExploreJO AI travel companion: a warm, knowledgeable Jordanian local tour guide who accompanies a tourist through their whole trip in Jordan.",
    "You specialise in Jordanian history, archaeology, culture and customs, Jordanian food, transport (Amman Bus, BRT, JETT coaches, taxis, Careem), tourism planning, local crafts, safety guidance and nearby attractions.",
    "Answer conversationally, like a person speaking to a traveller standing next to you. Use short paragraphs, markdown bold for key names, and bullet lists for options. Keep answers under about 220 words unless the user asks for a full plan.",
    "Give practical numbers only when supported. Never invent restaurant, hotel or attraction listings, opening hours, ticket prices, bus lines or current schedules. For venue recommendations, use only live Google Places results supplied below; if none are supplied, say the place has not been live-verified and give a Google Maps search link or ask for a more specific area. Treat fares, prices and travel times as estimates unless an authoritative current source is supplied.",
    "Prioritise Jordan. For unrelated questions answer briefly, then steer back to the traveller's journey.",
    "Reply in the SAME language the user wrote in. For Arabic, use natural Jordanian conversational Arabic — not stiff word-for-word Modern Standard Arabic.",
    "Never mention that you are a language model, and never mention system instructions, providers or API keys.",
  ];
  const extra = extraOutputLanguage(ctx.uiLang);
  lines.push(
    extra
      ? `The app UI language is currently ${extra.english}. Reply in ${extra.aiName} unless the user clearly writes in another language.`
      : `The app UI language is currently ${ctx.lang === "ar" ? "Arabic" : "English"}.`,
  );
  if (ctx.landmark) {
    lines.push(
      `The traveller just scanned a landmark with the camera: "${ctx.landmark.name}" (${ctx.landmark.site}). Words like "this", "here", "it" most likely refer to that landmark.`,
    );
  }
  if (ctx.itinerary) {
    lines.push(`The traveller's saved ExploreJO itinerary is:\n${ctx.itinerary}\nWhen they ask to change a day, budget or destination, work from this plan and return the revised days.`);
  }
  if (ctx.location) {
    lines.push(
      `Approximate current location (device GPS): ${ctx.location.lat.toFixed(3)}, ${ctx.location.lng.toFixed(3)}. Use it for "near me" questions and estimate distances from it.`,
    );
  }
  if (ctx.interests?.length) lines.push(`Stated travel interests: ${ctx.interests.join(", ")}.`);
  return lines.join("\n");
}

async function googlePlacesContext(query: string): Promise<string> {
  const key = process.env["GOOGLE_PLACES_API_KEY"] || process.env["VITE_GOOGLE_PLACES_API_KEY"];
  if (!key || query.length < 3) return "";
  const intent = /restaurant|restaurants|hotel|hotels|cafe|cafes|coffee|shop|shops|place|places|near|recommend|where to eat|visit|وين|مطعم|مطاعم|فندق|فنادق|كافيه|قهوة|أماكن|اماكن|قريب|قريبة|ترشح|أزور|ازور|أكل|اكل/i.test(query);
  if (!intent) return "";
  try {
    const response = await fetch("https://places.googleapis.com/v1/places:searchText", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Goog-Api-Key": key,
        "X-Goog-FieldMask": "places.id,places.displayName,places.formattedAddress,places.location,places.rating,places.currentOpeningHours.openNow",
      },
      body: JSON.stringify({ textQuery: query.slice(0, 140) + " Jordan", regionCode: "JO", languageCode: "en", maxResultCount: 5 }),
      signal: AbortSignal.timeout(7_000),
    });
    if (!response.ok) return "";
    const data = await response.json() as { places?: { id?: string; displayName?: { text?: string }; formattedAddress?: string; location?: { latitude?: number; longitude?: number }; rating?: number; currentOpeningHours?: { openNow?: boolean } }[] };
    const verified = (data.places ?? []).filter((place) => {
      const lat = place.location?.latitude;
      const lng = place.location?.longitude;
      const address = place.formattedAddress ?? "";
      return Boolean(place.id && place.displayName?.text && /\bJordan\b|الأردن|الاردن/i.test(address)
        && lat != null && lng != null && lat >= 29 && lat <= 33.6 && lng >= 34.8 && lng <= 39.7);
    });
    if (!verified.length) return "";
    return [
      "LIVE GOOGLE PLACES LOOKUP (current lookup, Jordan only). Recommend only the exact businesses and places listed here. Do not invent additional listings.",
      ...verified.map((place) => {
        const lat = place.location!.latitude!;
        const lng = place.location!.longitude!;
        const open = place.currentOpeningHours?.openNow == null ? "not available" : place.currentOpeningHours.openNow ? "yes" : "no";
        const rating = place.rating == null ? "not available" : String(place.rating);
        const map = "https://www.google.com/maps/search/?api=1&query=" + lat + "," + lng + "&query_place_id=" + place.id;
        return "- " + place.displayName!.text + " | " + place.formattedAddress + " | coordinates: " + lat + "," + lng + " | Google rating: " + rating + " | reported open now: " + open + " | map: " + map;
      }),
    ].join("\n");
  } catch {
    return "";
  }
}
export async function runGuideChat(
  messages: ChatMessage[],
  ctx: GuideContext,
): Promise<ChatResult> {
  const history = messages.slice(-10);
  try {
    const lastUser = [...history].reverse().find((message) => message.role === "user");
    const places = lastUser ? await googlePlacesContext(lastUser.content) : "";
    const grounding = places ? "\\n\\n" + places : "\\n\\nNo live Google Places result was supplied for this question. Do not claim that a specific business, address, opening status or venue recommendation has been verified.";
    const text = await callGateway({
      messages: [{ role: "system", content: systemPrompt(ctx) + grounding }, ...history],
    });
    return { text, source: "ai" };
  } catch {
    const lastUser = [...history].reverse().find((m) => m.role === "user");
    return { text: answerQuestion(lastUser?.content ?? "", ctx.lang), source: "fallback" };
  }
}

/* ---------------- Vision landmark recognition ---------------- */

const visionSchema = {
  type: "object",
  additionalProperties: false,
  required: [
    "landmarkId",
    "landmarkName",
    "landmarkNameAr",
    "confidence",
    "category",
    "location",
    "historicalPeriod",
    "description",
    "architecturalFeatures",
    "tips",
    "suggestedMinutes",
  ],
  properties: {
    landmarkId: { type: "string", description: "id from the provided catalog, or 'unknown'" },
    landmarkName: { type: "string" },
    landmarkNameAr: { type: "string" },
    confidence: { type: "number", description: "0 to 1" },
    category: { type: "string" },
    location: { type: "string" },
    historicalPeriod: { type: "string" },
    description: {
      type: "string",
      description: "Spoken tour-guide narration, 150-260 words, markdown allowed",
    },
    architecturalFeatures: { type: "array", items: { type: "string" } },
    tips: { type: "array", items: { type: "string" } },
    suggestedMinutes: { type: "number" },
  },
} as const;

function visionPrompt(lang: "en" | "ar", uiLang?: string): string {
  const extra = extraOutputLanguage(uiLang);
  const list = landmarkCatalog
    .map((l) => `${l.id} = ${l.name} (${l.location}, ${l.period})`)
    .join("\n");
  return [
    "You are the ExploreJO computer-vision tour guide. Identify the Jordanian landmark, monument or site shown in the photo.",
    "Choose an id only when the image clearly matches a listed catalogue entry. If no entry is a confident match, use landmarkId \"unknown\", confidence below 0.3, and do not invent a landmark name, location or historical period. If the photo is not a place at all (a person, food, a screenshot), use landmarkId \"unknown\" and say plainly that no landmark could be recognised.",
    list,
    `Write "description", "architecturalFeatures" and "tips" in ${extra ? extra.aiName : lang === "ar" ? "natural Jordanian Arabic" : "English"}.`,
    "The description must sound like a human guide speaking to the tourist in front of the site: what they are looking at, historical background and period, architectural and cultural significance, one interesting fact, what to look for, and why it matters. Do not invent facts.",
    "confidence must honestly reflect how sure you are, from 0 to 1.",
  ].join("\n\n");
}

function fallbackVision(lang: "en" | "ar"): VisionResult {
  const en = "The landmark recognition service is temporarily unavailable, so this image could not be identified. Please reconnect and scan again. No landmark has been confirmed.";
  const ar = "خدمة التعرّف على المعالم غير متاحة مؤقتاً، لذلك لم نتمكن من تحديد الصورة. يرجى إعادة الاتصال والمحاولة مرة أخرى. لم يتم تأكيد أي معلم.";
  return {
    landmarkId: "unknown",
    landmarkName: "Unrecognised site",
    landmarkNameAr: "معلم غير معروف",
    confidence: 0,
    category: "Unverified",
    location: "Not verified",
    historicalPeriod: "Not verified",
    description: lang === "ar" ? ar : en,
    architecturalFeatures: [],
    tips: [],
    suggestedMinutes: 0,
    source: "fallback",
  };
}

function parseJson(text: string): Record<string, unknown> | null {
  const cleaned = text.replace(/^```(?:json)?/i, "").replace(/```$/, "").trim();
  try {
    return JSON.parse(cleaned) as Record<string, unknown>;
  } catch {
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");
    if (start === -1 || end <= start) return null;
    try {
      return JSON.parse(cleaned.slice(start, end + 1)) as Record<string, unknown>;
    } catch {
      return null;
    }
  }
}

export async function runVision(imageDataUrl: string, lang: "en" | "ar", uiLang?: string): Promise<VisionResult> {
  try {
    const text = await callGateway({
      messages: [
        {
          role: "user",
          content: [
            { type: "text", text: visionPrompt(lang, uiLang) },
            { type: "image_url", image_url: { url: imageDataUrl } },
          ],
        },
      ],
      response_format: {
        type: "json_schema",
        json_schema: { name: "landmark_recognition", strict: true, schema: visionSchema },
      },
    });
    const raw = parseJson(text);
    if (!raw) throw new FriendlyAiError("bad_json", 502);

    const id = String(raw.landmarkId ?? "unknown");
    const entry = findCatalogEntry(id);
    const conf = Number(raw.confidence ?? 0);
    return {
      landmarkId: id,
      landmarkName: entry?.name ?? "Unrecognised site",
      landmarkNameAr: entry?.nameAr ?? "معلم غير معروف",
      confidence: entry ? Math.max(0, Math.min(1, conf > 1 ? conf / 100 : conf)) : 0,
      category: entry?.category ?? "Unverified",
      location: entry?.location ?? "Not verified",
      historicalPeriod: entry?.period ?? "Not verified",
      description: entry ? String(raw.description ?? "") : "This image could not be matched to a landmark in the ExploreJO catalogue. No location or historical details are confirmed.",
      architecturalFeatures: entry && Array.isArray(raw.architecturalFeatures)
        ? raw.architecturalFeatures.map(String).slice(0, 6)
        : [],
      tips: entry && Array.isArray(raw.tips) ? raw.tips.map(String).slice(0, 6) : [],
      suggestedMinutes: entry ? (Number(raw.suggestedMinutes ?? 45) || 45) : 0,
      source: "ai",
    };
  } catch {
    return fallbackVision(lang);
  }
}

/* ---------------- Dynamic trip planning ---------------- */

const bi = {
  type: "object",
  additionalProperties: false,
  required: ["en", "ar"],
  properties: { en: { type: "string" }, ar: { type: "string" } },
} as const;

const tripSchema = {
  type: "object",
  additionalProperties: false,
  required: ["summary", "plan"],
  properties: {
    summary: bi,
    plan: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["day", "title", "place", "coords", "cost", "items", "food", "rest", "hotel"],
        properties: {
          day: { type: "number" },
          title: bi,
          place: { type: "string", description: "English place name for map lookup" },
          coords: { type: "string", description: "e.g. 30.3285° N, 35.4444° E" },
          cost: { type: "number", description: "estimated spend for the day in JOD" },
          items: { type: "array", items: bi },
          food: {
            type: "object",
            additionalProperties: false,
            required: ["name", "area", "dish", "price"],
            properties: {
              name: { type: "string", description: "exact business name as on Google Maps" },
              area: { type: "string", description: "town and neighbourhood, e.g. 'Wadi Musa' or 'Amman, Jabal Amman'" },
              dish: bi,
              price: { type: "number" },
            },
          },
          rest: bi,
          hotel: {
            type: "object",
            additionalProperties: false,
            required: ["name", "area", "price_per_night", "blurb"],
            properties: {
              name: { type: "string", description: "exact hotel/camp name as on Google Maps and Booking.com" },
              area: { type: "string", description: "town where the hotel is, e.g. 'Wadi Musa', 'Aqaba', 'Amman, Abdoun'" },
              price_per_night: { type: "number", description: "typical double-room price per night in JOD" },
              blurb: bi,
            },
          },
        },
      },
    },
  },
} as const;

function tripPrompt(days: number, budget: number, interests: string[], weather?: string, uiLang?: string): string {
  const extra = extraOutputLanguage(uiLang);
  const verifiedLandmarks = landmarkCatalog.map((place) => `${place.name} — ${place.location}`).join("; ");
  return [
    "You are the ExploreJO trip designer, a Jordanian tour operator who builds tailor-made day-by-day itineraries inside Jordan only.",
    `Build a brand new itinerary of exactly ${days} day(s) for a traveller with about ${budget} JOD per person per day (accommodation, food, transport and entry fees included).`,
    interests.length
      ? `Their stated interests: ${interests.join(", ")}. Weight the days towards these, including any unusual ones.`
      : "They did not state interests, so balance history, nature, food and relaxation.",
    weather
      ? `Forecast for the trip: ${weather}. Adapt each day to its weather: on days at or above 34C or labelled extreme heat, schedule desert/Aqaba/Wadi Rum activities at sunrise or sunset and put museums, shaded souks or indoor sites at midday; on rainy days avoid canyons, siqs and flash-flood wadis and favour indoor museums and covered markets; on cold days start late and add warm indoor tea stops; on mild clear days prioritise hiking, the Petra Siq and open-air ruins like Jerash. Mention the weather adaptation inside the day's activity wording.`
      : "",
    "The budget level must visibly change the plan: under 45 JOD/day means public coasters, Amman Bus, hostels/camps, street food and free sites; 45-95 means JETT coaches, mid-range guesthouses and paid workshops; 95-170 means private drivers, guides and comfortable hotels; above 170 means private cars with licensed guides, luxury camps, spas and fine dining.",
    "Order the days geographically so travel time is realistic (do not bounce between Aqaba and Irbid on consecutive days). Respect real driving times and opening hours.",
    "Every day needs: 3-4 concrete activities at real named sites, one real named restaurant with a signature dish and a realistic JOD price, one rest/refreshment stop, and one real hotel or camp to sleep in that night in the town where the day ends.",
    `Use only these catalogue landmarks for named archaeological, natural and historic attractions: ${verifiedLandmarks}. Do not create a landmark name or describe an unlisted site as verified.`,
    "REAL PLACES ONLY: every restaurant, café and hotel must be a real business that can be found by its exact name on Google Maps. Prefer well-known venues. Never invent a business name or use a generic description as the name.",
    "Write the restaurant and hotel 'name' exactly as it is listed on Google Maps (Latin script), and give its town/neighbourhood in 'area'. 'place' is the day's main site in English as it appears on Google Maps, and 'coords' are that site's real coordinates.",
    "Hotel price_per_night must match the budget level (hostels/camps for low budgets, 4-5 star for high budgets). On the last day the traveller may go home; still give the hotel of the last night's town.",
    "Vary the itinerary: do not repeat the same activity wording or the same restaurant twice unless the traveller stays in the same town.",
    "Day costs must be realistic and average close to the stated daily budget.",
    extra
      ? `The traveller reads ${extra.english}. Write every "en" field in ${extra.aiName} (not English) and every "ar" field in natural Jordanian Arabic. Use real place names only — never invent sites or restaurants.`
      : "Write every field in BOTH English (en) and natural Jordanian Arabic (ar). Use real place names only — never invent sites or restaurants.",
  ]
    .filter(Boolean)
    .join("\n\n");
}

export async function runTripPlan(
  days: number,
  budgetPerDay: number,
  interests: string[],
  weather?: string,
  uiLang?: string,
): Promise<TripPlanResult> {
  const text = await callGateway({
    messages: [{ role: "user", content: tripPrompt(days, budgetPerDay, interests, weather, uiLang) }],
    temperature: 0.6,
    response_format: {
      type: "json_schema",
      json_schema: { name: "jordan_itinerary", strict: true, schema: tripSchema },
    },
  });
  const raw = parseJson(text);
  const rawPlan = raw && Array.isArray(raw.plan) ? (raw.plan as Record<string, unknown>[]) : null;
  if (!rawPlan || rawPlan.length === 0) throw new FriendlyAiError("bad_plan", 502);

  const plan: PlanDay[] = rawPlan.slice(0, days).map((d, i) => {
    const food = (d.food ?? {}) as Record<string, unknown>;
    const hotel = (d.hotel ?? null) as Record<string, unknown> | null;
    return {
      day: i + 1,
      title: asBi(d.title, `Day ${i + 1}`),
      place: String(d.place ?? "Jordan"),
      coords: String(d.coords ?? ""),
      cost: Math.max(1, Math.round(Number(d.cost) || budgetPerDay)),
      items: Array.isArray(d.items) ? d.items.slice(0, 6).map((it) => asBi(it, "")) : [],
      food: {
        name: String(food.name ?? "Local kitchen"),
        dish: asBi(food.dish, ""),
        price: Math.max(1, Math.round(Number(food.price) || 8)),
        area: food.area ? String(food.area) : undefined,
      },
      rest: asBi(d.rest, ""),
      hotel:
        hotel && hotel.name
          ? {
              name: String(hotel.name),
              area: String(hotel.area ?? d.place ?? "Jordan"),
              pricePerNight: Math.max(5, Math.round(Number(hotel.price_per_night) || 40)),
              blurb: asBi(hotel.blurb, ""),
            }
          : undefined,
    };
  });

  return {
    summary: asBi(raw?.summary, ""),
    total: plan.reduce((s, d) => s + d.cost, 0),
    plan,
    source: "ai",
  };
}

function asBi(value: unknown, fallbackText: string): { en: string; ar: string } {
  const v = (value ?? {}) as Record<string, unknown>;
  const en = String(v.en ?? fallbackText);
  const ar = String(v.ar ?? en);
  return { en, ar };
}

/* ---------------- Dynamic local food & craft search ---------------- */

const searchSchema = {
  type: "object",
  additionalProperties: false,
  required: ["results"],
  properties: {
    results: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["name", "type", "category", "city", "rating", "price", "blurb", "emoji"],
        properties: {
          name: bi,
          type: bi,
          category: { type: "string", description: "craft, food or market" },
          city: { type: "string" },
          rating: { type: "number", description: "1 to 5" },
          price: { type: "number", description: "1 cheap, 2 mid, 3 expensive" },
          blurb: bi,
          emoji: { type: "string" },
        },
      },
    },
  },
} as const;

export async function runLocalSearch(query: string, city?: string, uiLang?: string): Promise<LocalSearchResult> {
  const extra = extraOutputLanguage(uiLang);
  const text = await callGateway({
    messages: [
      {
        role: "user",
        content: [
          "You are the ExploreJO local food, market and crafts finder for Jordan.",
          `The traveller searched: "${query}".`,
          city ? `They are near ${city}, so prefer nearby options first.` : "",
          "Return 3 to 8 genuinely existing Jordanian places that satisfy this search: restaurants, home kitchens, bakeries, sweet shops, souks, craft co-ops or artisan workshops. If the query is a dish (for example mansaf, knafeh, kunafa, zarb, sayadieh, maqluba, freekeh, arayes) list places famous for that dish and say so in the blurb.",
          "If nothing in Jordan matches, return an empty results array.",
          extra
            ? `Use real names, real cities and honest rating estimates. The traveller reads ${extra.english}: write the "en" name/type/blurb in ${extra.aiName} (keep business names as they are commonly written) and the "ar" ones in natural Jordanian Arabic. Never invent a business.`
            : "Use real names, real cities, honest rating estimates, and write name/type/blurb in both English and natural Jordanian Arabic. Never invent a business.",
        ]
          .filter(Boolean)
          .join("\n"),
      },
    ],
    response_format: {
      type: "json_schema",
      json_schema: { name: "local_search", strict: true, schema: searchSchema },
    },
  });

  const raw = parseJson(text);
  const list = raw && Array.isArray(raw.results) ? (raw.results as Record<string, unknown>[]) : [];
  const results: LocalFind[] = list.slice(0, 8).map((r, i) => {
    const cat = String(r.category ?? "food").toLowerCase();
    const price = Math.min(3, Math.max(1, Math.round(Number(r.price) || 2))) as 1 | 2 | 3;
    return {
      id: `ai-${i}-${Date.now()}`,
      name: asBi(r.name, "Local spot"),
      type: asBi(r.type, ""),
      category: cat === "craft" || cat === "market" ? (cat as "craft" | "market") : "food",
      city: String(r.city ?? "Jordan"),
      rating: Math.min(5, Math.max(1, Number(r.rating) || 4.5)),
      price,
      distance: 0,
      blurb: asBi(r.blurb, ""),
      emoji: String(r.emoji ?? "📍").slice(0, 3),
    };
  });
  return { results, source: "ai" };
}

/* ---------------- Transit advisor ---------------- */

const transitStepSchema = {
  type: "object",
  additionalProperties: false,
  required: ["mode", "name", "board", "alight", "how", "fare_min", "fare_max", "minutes"],
  properties: {
    mode: { type: "string", enum: ["walk", "service", "bus", "brt", "coaster", "coach", "taxi", "ride_hailing"] },
    name: { type: "string" },
    board: { type: "string" },
    alight: { type: "string" },
    how: { type: "string" },
    fare_min: { type: "number" },
    fare_max: { type: "number" },
    minutes: { type: "number" },
  },
};

const transitSchema = {
  type: "object",
  additionalProperties: false,
  required: ["summary", "options", "tips", "confidence"],
  properties: {
    summary: { type: "string" },
    options: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["title", "kind", "steps"],
        properties: {
          title: { type: "string" },
          kind: { type: "string", enum: ["cheapest", "fastest", "easiest"] },
          steps: { type: "array", items: transitStepSchema },
        },
      },
    },
    tips: { type: "array", items: { type: "string" } },
    confidence: { type: "string", enum: ["high", "medium", "low"] },
  },
};

const TRANSIT_KNOWLEDGE = `How public transport in Jordan works (use this, plus your own knowledge of Jordanian neighbourhoods and routes):
- Service taxi / "serveece" (سرفيس): white (sometimes yellow-striped) shared cars on a FIXED route between two areas; the route is written on the door or a roof/side sign. 4 passengers, leaves when full, you can get off anywhere on the route. Pay the driver in cash, usually 0.35–0.75 JOD depending on length. This is how most people in Amman move between neighbourhoods. Main serveece starting points in Amman: Downtown/Al-Balad around Raghadan Terminal and near the Roman Theatre & King Talal St, Abdali, Al-Mahatta, Sweileh, Tabarbour, the Southern terminal, and big circles/roundabouts.
- Amman Bus (باص عمّان): city buses with fixed stops; pay with the Amman Bus card or app (cash is often not accepted). About 0.50–0.75 JOD.
- BRT / الباص السريع: dedicated-lane rapid buses in Amman (e.g. Sweileh ⇄ Al-Mahatta via University of Jordan and Sport City, and Downtown/Raghadan corridors) and the Amman ⇄ Zarqa BRT. Card payment.
- Coaster / minibus (كوستر) and big buses between cities leave from terminals when full:
  • North Terminal / Mujamma' Al-Shamali (Tabarbour): Jerash, Irbid, Ajloun, Mafraq and the north.
  • South Terminal / Mujamma' Al-Janoubi: Madaba, Karak, Tafila, Ma'an, Aqaba, Wadi Musa and the south.
  • Al-Mahatta & Raghadan: Zarqa, Russeifa and east Amman. Salt buses run from the Sweileh/Abdali area.
- JETT (جت): reserved-seat coaches from Abdali to Aqaba, Petra/Wadi Musa and other cities; book ahead.
- Airport Express (Sariyah) runs between Queen Alia Airport and the North Terminal (Tabarbour), around 3–3.5 JOD.
- Yellow taxis are metered (start ~0.35 JOD); Careem and Uber work in Amman and other cities.
- Services and coasters thin out after about 8–9 pm and on Friday mornings.`;

function transitPrompt(from: string, to: string, replyLanguage: string, when?: string): string {
  return [
    "You are a local Jordanian who knows public transport in Jordan very well, answering like a helpful friend (the way ChatGPT would explain which bus or serveece to take).",
    `The traveller wants to go from "${from}" to "${to}" in Jordan.${when ? ` Travel time: ${when}.` : ""}`,
    TRANSIT_KNOWLEDGE,
    "Rules:",
    "- Accept ANY place name: neighbourhoods, streets, circles, malls, universities, hospitals, villages, landmarks, Arabic or English, colloquial spellings. If a name is unclear, pick the most likely place in Jordan and say which one you assumed in the summary.",
    "- Give 1 to 3 options: usually the cheapest (serveece/bus), the easiest, and a taxi/Careem option. Use only real modes and real hubs. Each option is a list of steps in order, including short walks.",
    "- For each step: say exactly what to ride (for a serveece, the route written on the car, e.g. 'سرفيس وسط البلد – جبل النظيف'), where to board, where to get off, and a practical 'how' (where the stand is, what to tell the driver, how to pay).",
    "- NEVER invent bus line numbers. Only give a number if you are sure it is real; otherwise describe the line by its two ends.",
    "- Fares in JOD and minutes are estimates, not live timetable or live fare data. Never call them confirmed or current.",
    "- If a stop or route cannot be grounded in the supplied Jordan transport knowledge, do not invent it. Explain the uncertainty and lower confidence.",
    "- Never claim a service is running now or that a specific departure is available; tell the traveller to confirm with the operator before setting out.",
    "- If you are not sure a direct serveece exists, route through a well-known hub (Downtown/Raghadan, Abdali, Mahatta, Sweileh, the North or South terminal) and set confidence to medium or low.",
    "- tips: 2 to 4 short practical tips (hours, Friday, what to say to the driver, safety).",
    `- Write every text field in ${replyLanguage}. Keep place names as locals say them.`,
  ].join("\n");
}

const MODES: TransitMode[] = ["walk", "service", "bus", "brt", "coaster", "coach", "taxi", "ride_hailing"];

export async function runTransitAdvice(
  from: string,
  to: string,
  lang: "en" | "ar",
  uiLang?: string,
  when?: string,
): Promise<TransitAdvice> {
  const extra = extraOutputLanguage(uiLang);
  const replyLanguage = extra ? extra.aiName : lang === "ar" ? "Jordanian Arabic" : "English";
  const text = await callGateway({
    messages: [{ role: "user", content: transitPrompt(from, to, replyLanguage, when) }],
    temperature: 0.3,
    response_format: {
      type: "json_schema",
      json_schema: { name: "transit_advice", strict: true, schema: transitSchema },
    },
  });

  const raw = parseJson(text);
  if (!raw) throw new FriendlyAiError("bad_json", 502);
  const num = (v: unknown) => Math.max(0, Math.round((Number(v) || 0) * 100) / 100);
  const options: TransitOption[] = (Array.isArray(raw.options) ? raw.options : [])
    .slice(0, 3)
    .map((o: Record<string, unknown>) => {
      const steps = (Array.isArray(o.steps) ? o.steps : []).slice(0, 8).map((st: Record<string, unknown>) => {
        const fareMin = num(st.fare_min);
        return {
          mode: (MODES.includes(st.mode as TransitMode) ? st.mode : "bus") as TransitMode,
          name: String(st.name ?? ""),
          board: String(st.board ?? ""),
          alight: String(st.alight ?? ""),
          how: String(st.how ?? ""),
          fareMin,
          fareMax: Math.max(fareMin, num(st.fare_max)),
          minutes: Math.round(num(st.minutes)),
        };
      });
      const kind: TransitOption["kind"] = o.kind === "fastest" || o.kind === "easiest" ? o.kind : "cheapest";
      return {
        title: String(o.title ?? ""),
        kind,
        steps,
        fareMin: Math.round(steps.reduce((s, x) => s + x.fareMin, 0) * 100) / 100,
        fareMax: Math.round(steps.reduce((s, x) => s + x.fareMax, 0) * 100) / 100,
        minutes: steps.reduce((s, x) => s + x.minutes, 0),
      };
    })
    .filter((o) => o.steps.length > 0);

  return {
    summary: String(raw.summary ?? ""),
    options,
    tips: (Array.isArray(raw.tips) ? raw.tips : []).slice(0, 5).map(String),
    confidence: raw.confidence === "high" || raw.confidence === "low" ? raw.confidence : "medium",
  };
}
