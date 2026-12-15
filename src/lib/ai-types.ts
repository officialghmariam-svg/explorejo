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
  food: { name: string; dish: Bi; price: number };
  rest: Bi;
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
