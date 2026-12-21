import { cloudAdd, cloudRemove, cloudRows, reviewsInCloud } from "@/lib/review-store";
import { latestReviews } from "@/lib/reviews";

/**
 * Traveler Feedback & Reviews store (ADDITIVE — separate from src/lib/reviews.ts).
 *
 * Prototype persistence uses localStorage behind a small repository API so the
 * same call sites can later point at a real backend without any UI rewrite.
 * Nothing here touches the existing `explorejo-reviews-v1` storage key.
 */

export type Rating = 1 | 2 | 3 | 4 | 5;

export type GeneralFeedback = {
  id: string;
  rating: Rating;
  visitedPlaces: string[];
  travelInterests: string[];
  helpedWith: string[];
  mostUsefulFeature: string | null;
  review: string;
  improvementSuggestion: string;
  recommendationScore: number | null;
  country: string | null;
  isAnonymous: boolean;
  createdAt: number;
  isDemo?: boolean;
  userId?: string;
};

export type PlaceReview = {
  id: string;
  placeId: string;
  placeName: string;
  rating: Rating;
  review: string;
  travelCategory: string | null;
  visitDate: string | null;
  country: string | null;
  isAnonymous: boolean;
  author?: string | null;
  createdAt: number;
  isDemo?: boolean;
  userId?: string;
};

const GENERAL_KEY = "explorejo-traveler-feedback-v1";
const PLACE_KEY = "explorejo-place-reviews-v1";

function read<T>(key: string): T[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

function write<T>(key: string, list: T[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(list.slice(0, 500)));
  } catch {
    /* storage unavailable — feedback simply is not persisted */
  }
}

function uid(prefix: string) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

/* ------------------------------------------------------------------ *
 * Demo data — ALWAYS flagged with isDemo so the UI can label it.
 * These are illustrative placeholders, never presented as real reviews.
 * ------------------------------------------------------------------ */
export const demoGeneralFeedback: GeneralFeedback[] = [
  { id: "demo-ar-1", rating: 5, visitedPlaces: ["البتراء", "وادي رم"], travelInterests: ["history", "adventure"], helpedWith: ["planning", "itinerary"], mostUsefulFeature: "planner", review: "رتّبنا رحلتنا للأردن بسهولة، والبرنامج اقترح علينا أماكن حلوة ووفر علينا وقت التخطيط. تجربة بتجنّن!", improvementSuggestion: "", recommendationScore: 10, country: "الأردن", isAnonymous: true, createdAt: Date.now() - 1000 * 60 * 60 * 26, isDemo: true },
  { id: "demo-ar-2", rating: 5, visitedPlaces: ["جرش"], travelInterests: ["history"], helpedWith: ["landmarks", "camera"], mostUsefulFeature: "vision", review: "ميزة المسح الذكي حلوة كثير. وجّهت الكاميرا على المعلم وعرفت قصته ومعلوماته بدون ما أدوّر بمواقع ثانية.", improvementSuggestion: "", recommendationScore: 9, country: "السعودية", isAnonymous: false, createdAt: Date.now() - 1000 * 60 * 60 * 48, isDemo: true },
  { id: "demo-ar-3", rating: 5, visitedPlaces: ["عمّان", "مادبا"], travelInterests: ["food", "city"], helpedWith: ["places", "time"], mostUsefulFeature: "qa", review: "أكثر إشي عجبني إني قدرت أسأل باللهجة العربية وأفهم كيف أوصل للأماكن. الواجهة واضحة وسهلة.", improvementSuggestion: "", recommendationScore: 10, country: "مصر", isAnonymous: true, createdAt: Date.now() - 1000 * 60 * 60 * 72, isDemo: true },
  { id: "demo-ar-4", rating: 4, visitedPlaces: ["عجلون", "البحر الميت"], travelInterests: ["nature", "relax"], helpedWith: ["planning", "safety"], mostUsefulFeature: "safety", review: "المعلومات عن الأماكن والسلامة ساعدتني أجهّز للطلعة. بحب لو يضل في تحديث مستمر للمعلومات.", improvementSuggestion: "", recommendationScore: 9, country: "الأردن", isAnonymous: true, createdAt: Date.now() - 1000 * 60 * 60 * 96, isDemo: true },
  { id: "demo-en-1", rating: 5, visitedPlaces: ["Petra", "Dead Sea"], travelInterests: ["history", "relax"], helpedWith: ["planning", "itinerary"], mostUsefulFeature: "planner", review: "The trip planner made it much easier to organize our days and understand how far each destination was.", improvementSuggestion: "", recommendationScore: 10, country: "United Kingdom", isAnonymous: true, createdAt: Date.now() - 1000 * 60 * 60 * 120, isDemo: true },
  { id: "demo-en-2", rating: 5, visitedPlaces: ["Amman", "Jerash"], travelInterests: ["food", "history"], helpedWith: ["landmarks", "ai"], mostUsefulFeature: "qa", review: "I liked having practical Jordan travel help in one place, especially the local tips and transport guidance.", improvementSuggestion: "", recommendationScore: 9, country: "United States", isAnonymous: false, createdAt: Date.now() - 1000 * 60 * 60 * 144, isDemo: true },
  { id: "demo-es-1", rating: 5, visitedPlaces: ["Petra", "Wadi Rum"], travelInterests: ["adventure", "nature"], helpedWith: ["planning", "places"], mostUsefulFeature: "planner", review: "ExploreJO nos ayudó a organizar el viaje y descubrir lugares increíbles de Jordania. ¡Una experiencia fantástica!", improvementSuggestion: "", recommendationScore: 10, country: "España", isAnonymous: true, createdAt: Date.now() - 1000 * 60 * 60 * 168, isDemo: true },
];

/* ------------------------------- general ------------------------------ */

export function listGeneralFeedback(): GeneralFeedback[] {
  const list = reviewsInCloud ? [...cloudRows<GeneralFeedback>("feedback")] : read<GeneralFeedback>(GENERAL_KEY);
  return list.sort((a, b) => b.createdAt - a.createdAt);
}

/** Throws LoginRequiredError when feedback is in the cloud and nobody is signed in. */
export async function addGeneralFeedback(
  input: Omit<GeneralFeedback, "id" | "createdAt" | "userId">,
): Promise<GeneralFeedback> {
  if (reviewsInCloud) return cloudAdd("feedback", input);
  const entry: GeneralFeedback = { ...input, id: uid("fb"), createdAt: Date.now() };
  write(GENERAL_KEY, [entry, ...read<GeneralFeedback>(GENERAL_KEY)]);
  return entry;
}

/** All real reviews with written text — general feedback, place reviews and venue reviews — as story cards. */
export function realStories(): GeneralFeedback[] {
  const general = listGeneralFeedback().filter((f) => f.review.trim());
  const places: GeneralFeedback[] = allPlaceReviews()
    .filter((r) => r.review.trim())
    .map((r) => ({
      id: r.id,
      rating: r.rating,
      visitedPlaces: [r.placeName],
      travelInterests: [],
      helpedWith: [],
      mostUsefulFeature: null,
      review: r.review,
      improvementSuggestion: "",
      recommendationScore: null,
      country: r.country,
      isAnonymous: r.isAnonymous,
      createdAt: r.createdAt,
    }));
  const venues: GeneralFeedback[] = latestReviews(500)
    .filter((r) => r.text.trim())
    .map((r) => ({
      id: r.id,
      rating: r.stars,
      visitedPlaces: [r.venueName],
      travelInterests: [],
      helpedWith: [],
      mostUsefulFeature: null,
      review: r.text,
      improvementSuggestion: "",
      recommendationScore: null,
      country: null,
      isAnonymous: false,
      createdAt: r.at,
    }));
  return [...general, ...places, ...venues].sort((a, b) => b.createdAt - a.createdAt).slice(0, 30);
}

/** Real submissions first; demo entries only pad an empty prototype. */
export function storiesForCarousel(): GeneralFeedback[] {
  const real = realStories();
  return real.length ? real : demoGeneralFeedback;
}

export function featuredStory(): GeneralFeedback | null {
  const real = realStories();
  const long = real.filter((f) => f.review.trim().length > 40 && f.rating >= 4);
  const pool = long.length ? long : real.length ? real : demoGeneralFeedback;
  if (!pool.length) return null;
  return [...pool].sort((a, b) => b.rating - a.rating || b.review.length - a.review.length)[0];
}

/* ------------------------------- places ------------------------------- */

function allPlaceReviews(): PlaceReview[] {
  return reviewsInCloud ? [...cloudRows<PlaceReview>("placeReviews")] : read<PlaceReview>(PLACE_KEY);
}

export function listPlaceReviews(placeId: string): PlaceReview[] {
  return allPlaceReviews()
    .filter((r) => r.placeId === placeId)
    .sort((a, b) => b.createdAt - a.createdAt);
}

/** Throws LoginRequiredError when reviews are in the cloud and nobody is signed in. */
export async function addPlaceReview(
  input: Omit<PlaceReview, "id" | "createdAt" | "userId">,
): Promise<PlaceReview> {
  if (reviewsInCloud) return cloudAdd("placeReviews", input);
  const entry: PlaceReview = { ...input, id: uid("pr"), createdAt: Date.now() };
  write(PLACE_KEY, [entry, ...read<PlaceReview>(PLACE_KEY)]);
  return entry;
}

export async function removePlaceReview(id: string): Promise<void> {
  if (reviewsInCloud) return cloudRemove("placeReviews", id);
  write(
    PLACE_KEY,
    read<PlaceReview>(PLACE_KEY).filter((r) => r.id !== id),
  );
}

/** How many reviews/feedback entries this user has written (cloud: by uid; local: all on this device). */
export function myReviewCount(userId: string | undefined): number {
  if (!reviewsInCloud) return latestReviews(1).length + listGeneralFeedback().length + allPlaceReviews().length;
  if (!userId) return 0;
  const mine = (r: { userId?: string }) => r.userId === userId;
  return (
    latestReviews(500).filter(mine).length +
    listGeneralFeedback().filter(mine).length +
    allPlaceReviews().filter(mine).length
  );
}

export function averageRating(list: { rating: number }[]): number {
  if (!list.length) return 0;
  return list.reduce((sum, r) => sum + r.rating, 0) / list.length;
}

export function ratingDistribution(list: { rating: number }[]): Record<Rating, number> {
  const dist: Record<Rating, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  for (const r of list) {
    const key = Math.min(5, Math.max(1, Math.round(r.rating))) as Rating;
    dist[key] += 1;
  }
  return dist;
}

export type SortMode = "recent" | "highest" | "lowest";

export function sortReviews<T extends { rating: number; createdAt: number }>(
  list: T[],
  mode: SortMode,
): T[] {
  const copy = [...list];
  if (mode === "highest") return copy.sort((a, b) => b.rating - a.rating || b.createdAt - a.createdAt);
  if (mode === "lowest") return copy.sort((a, b) => a.rating - b.rating || b.createdAt - a.createdAt);
  return copy.sort((a, b) => b.createdAt - a.createdAt);
}

/* --------------------------- option catalogues ------------------------- */

type Bi = { en: string; ar: string };
export type Option = { id: string; icon: string; label: Bi };

export const travelInterests: Option[] = [
  { id: "history", icon: "🏛️", label: { en: "History & Heritage", ar: "التاريخ والتراث" } },
  { id: "adventure", icon: "🏜️", label: { en: "Adventure", ar: "المغامرة" } },
  { id: "nature", icon: "🌿", label: { en: "Nature", ar: "الطبيعة" } },
  { id: "food", icon: "🍽️", label: { en: "Food & Culture", ar: "الطعام والثقافة" } },
  { id: "city", icon: "🏙️", label: { en: "City Exploration", ar: "استكشاف المدن" } },
  { id: "local", icon: "🛍️", label: { en: "Local Experiences", ar: "التجارب المحلية" } },
  { id: "relax", icon: "🏖️", label: { en: "Relaxation", ar: "الاسترخاء" } },
];

export const jordanDestinations: Option[] = [
  { id: "Petra", icon: "🏛️", label: { en: "Petra", ar: "البتراء" } },
  { id: "Wadi Rum", icon: "🏜️", label: { en: "Wadi Rum", ar: "وادي رم" } },
  { id: "Jerash", icon: "🏺", label: { en: "Jerash", ar: "جرش" } },
  { id: "Dead Sea", icon: "🌊", label: { en: "Dead Sea", ar: "البحر الميت" } },
  { id: "Aqaba", icon: "🐠", label: { en: "Aqaba", ar: "العقبة" } },
  { id: "Wadi Mujib", icon: "💦", label: { en: "Wadi Mujib", ar: "وادي الموجب" } },
  { id: "Amman", icon: "🏙️", label: { en: "Amman", ar: "عمّان" } },
  { id: "Ajloun", icon: "🌲", label: { en: "Ajloun", ar: "عجلون" } },
  { id: "Madaba", icon: "🎨", label: { en: "Madaba", ar: "مادبا" } },
];

export const helpedWithOptions: Option[] = [
  { id: "planning", icon: "🗺️", label: { en: "Planning my trip", ar: "التخطيط لرحلتي" } },
  { id: "itinerary", icon: "📅", label: { en: "Creating my itinerary", ar: "إنشاء برنامج رحلتي" } },
  { id: "places", icon: "📍", label: { en: "Finding places", ar: "إيجاد الأماكن" } },
  { id: "landmarks", icon: "🏛️", label: { en: "Understanding landmarks", ar: "فهم المعالم" } },
  { id: "ai", icon: "🤖", label: { en: "Asking the AI assistant", ar: "سؤال المساعد الذكي" } },
  { id: "camera", icon: "📸", label: { en: "Recognizing landmarks with the camera", ar: "التعرف على المعالم بالكاميرا" } },
  { id: "food", icon: "🍽️", label: { en: "Discovering food & local experiences", ar: "اكتشاف الطعام والتجارب المحلية" } },
  { id: "safety", icon: "🛡️", label: { en: "Safety information", ar: "معلومات السلامة" } },
  { id: "language", icon: "🌐", label: { en: "Multilingual assistance", ar: "المساعدة متعددة اللغات" } },
  { id: "budget", icon: "💰", label: { en: "Managing my travel budget", ar: "إدارة ميزانية السفر" } },
  { id: "time", icon: "⏱️", label: { en: "Saving time", ar: "توفير الوقت" } },
  { id: "other", icon: "✨", label: { en: "Other", ar: "أخرى" } },
];

export const featureOptions: Option[] = [
  { id: "planner", icon: "📅", label: { en: "AI Trip Planner", ar: "مخطط الرحلات الذكي" } },
  { id: "vision", icon: "📸", label: { en: "Smart Vision Scanning", ar: "المسح البصري الذكي" } },
  { id: "qa", icon: "🤖", label: { en: "AI Travel Guide / Smart Q&A", ar: "المرشد الذكي والأسئلة" } },
  { id: "recos", icon: "✨", label: { en: "Personalized Recommendations", ar: "التوصيات الشخصية" } },
  { id: "safety", icon: "🛡️", label: { en: "Safety & Emergency", ar: "السلامة والطوارئ" } },
  { id: "local", icon: "🛍️", label: { en: "Local Experiences", ar: "التجارب المحلية" } },
  { id: "other", icon: "💬", label: { en: "Other", ar: "أخرى" } },
];

export const placeCategories: Option[] = [
  { id: "solo", icon: "🎒", label: { en: "Solo travel", ar: "سفر منفرد" } },
  { id: "family", icon: "👨‍👩‍👧", label: { en: "Family", ar: "عائلي" } },
  { id: "couple", icon: "💛", label: { en: "Couple", ar: "ثنائي" } },
  { id: "friends", icon: "🧑‍🤝‍🧑", label: { en: "Friends", ar: "أصدقاء" } },
  { id: "business", icon: "💼", label: { en: "Business", ar: "عمل" } },
];

export const countries: string[] = [
  "Jordan", "Saudi Arabia", "United Arab Emirates", "Egypt", "Palestine", "Lebanon", "Iraq", "Kuwait",
  "Qatar", "Bahrain", "Oman", "Turkey", "United Kingdom", "United States", "Canada", "France",
  "Germany", "Italy", "Spain", "Netherlands", "Sweden", "Poland", "Russia", "China", "Japan",
  "South Korea", "India", "Australia", "Brazil", "Mexico", "South Africa", "Other",
];

export function optionLabel(list: Option[], id: string | null): Option | null {
  if (!id) return null;
  return list.find((o) => o.id === id) ?? null;
}
