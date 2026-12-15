export type Lang = "en" | "ar";

export type ChatRole = "user" | "assistant";

export type ChatMessage = { role: ChatRole; content: string };

/** Everything the AI travel companion knows about the user's current journey. */
export type GuideContext = {
  lang: Lang;
  /** Full UI language code (one of the 15 supported languages). */
  uiLang?: string;
  landmark?: { id: string; name: string; site: string } | null;
  itinerary?: string | null;
  location?: { lat: number; lng: number } | null;
  interests?: string[];
};

export type ChatResult = { text: string; source: "ai" | "fallback" };

export type VisionResult = {
  landmarkId: string;
  landmarkName: string;
  landmarkNameAr: string;
  confidence: number;
  category: string;
  location: string;
  historicalPeriod: string;
  description: string;
  architecturalFeatures: string[];
  tips: string[];
  suggestedMinutes: number;
  source: "ai" | "fallback";
};

export type Bi = { en: string; ar: string };

export type PlanDay = {
  day: number;
  title: Bi;
  place: string;
  coords: string;
  cost: number;
  items: Bi[];
  /** `area` = town or neighbourhood, used to find the exact place on the map. */
  food: { name: string; dish: Bi; price: number; area?: string };
  rest: Bi;
  /** Where to sleep that night (AI plans only). */
  hotel?: { name: string; area: string; pricePerNight: number; blurb: Bi };
};

export type TripPlanResult = {
  summary: Bi;
  total: number;
  plan: PlanDay[];
  source: "ai" | "fallback";
};

export type LocalFind = {
  id: string;
  name: Bi;
  type: Bi;
  category: "craft" | "food" | "market";
  city: string;
  rating: number;
  price: 1 | 2 | 3;
  distance: number;
  blurb: Bi;
  emoji: string;
};

export type LocalSearchResult = { results: LocalFind[]; source: "ai" | "fallback" };

/* ---------------- Transit advisor ---------------- */
export type TransitMode = "walk" | "service" | "bus" | "brt" | "coaster" | "coach" | "taxi" | "ride_hailing";

export type TransitStep = {
  mode: TransitMode;
  /** What to ride, e.g. "سرفيس وسط البلد – جبل النظيف" or "Amman Bus to Abdali". */
  name: string;
  board: string;
  alight: string;
  /** Practical how-to: where exactly to stand, what the sign says, how to pay. */
  how: string;
  fareMin: number;
  fareMax: number;
  minutes: number;
};

export type TransitOption = {
  title: string;
  kind: "cheapest" | "fastest" | "easiest";
  fareMin: number;
  fareMax: number;
  minutes: number;
  steps: TransitStep[];
};

export type TransitAdvice = {
  /** Short, direct answer like a local would give. */
  summary: string;
  options: TransitOption[];
  tips: string[];
  confidence: "high" | "medium" | "low";
};
