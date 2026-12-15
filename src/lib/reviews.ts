/**
 * Venue review store. With Firebase configured, reviews are public and live in the
 * Firestore "reviews" collection (see review-store.ts); otherwise they stay in
 * localStorage on this device.
 */
import { cloudAdd, cloudRemove, cloudRows, reviewsInCloud } from "@/lib/review-store";

export type Review = {
  id: string;
  venueId: string;
  venueName: string;
  author: string;
  stars: 1 | 2 | 3 | 4 | 5;
  text: string;
  at: number;
  /** Firebase uid of the author (cloud reviews only). */
  userId?: string;
};

const KEY = "explorejo-reviews-v1";

function readAll(): Review[] {
  if (typeof window === "undefined") return [];
  if (reviewsInCloud) {
    return cloudRows<Review & { createdAt: number }>("reviews").map((r) => ({ ...r, at: r.createdAt }));
  }
  try {
    const raw = window.localStorage.getItem(KEY);
    const parsed = raw ? (JSON.parse(raw) as Review[]) : [];
    return Array.isArray(parsed) ? parsed.filter((r) => r && r.venueId) : [];
  } catch {
    return [];
  }
}

function writeAll(list: Review[]) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(list.slice(0, 400)));
  } catch {
    /* storage unavailable */
  }
}

export function reviewsFor(venueId: string): Review[] {
  return readAll()
    .filter((r) => r.venueId === venueId)
    .sort((a, b) => b.at - a.at);
}

/** Throws LoginRequiredError when reviews are in the cloud and nobody is signed in. */
export async function addReview(input: Omit<Review, "id" | "at" | "userId">): Promise<Review> {
  if (reviewsInCloud) {
    const row = await cloudAdd("reviews", input);
    return { ...row, at: row.createdAt };
  }
  const review: Review = { ...input, id: `rv-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, at: Date.now() };
  writeAll([review, ...readAll()]);
  return review;
}

export async function removeReview(id: string): Promise<void> {
  if (reviewsInCloud) return cloudRemove("reviews", id);
  writeAll(readAll().filter((r) => r.id !== id));
}

export function averageStars(list: Review[]): number {
  if (!list.length) return 0;
  return Number((list.reduce((s, r) => s + r.stars, 0) / list.length).toFixed(1));
}

/** Newest traveller reviews across all venues — feeds the landing marquee. */
export function latestReviews(limit = 12): Review[] {
  return readAll()
    .sort((a, b) => b.at - a.at)
    .slice(0, limit);
}

export type Testimonial = {
  id: string;
  author: string;
  place: string;
  stars: 1 | 2 | 3 | 4 | 5;
  text: { en: string; ar: string };
};

/** Seed testimonials shown in the landing marquee alongside real local reviews. */
export const testimonials: Testimonial[] = [
  {
    id: "t1",
    author: "Lina H.",
    place: "Petra",
    stars: 5,
    text: {
      en: "The scanner told me the story of the Treasury while I stood in front of it. Better than the guidebook.",
      ar: "الماسح حكالي قصة الخزنة وأنا واقفة قدامها. أحسن من الكتاب السياحي.",
    },
  },
  {
    id: "t2",
    author: "Marco R.",
    place: "Wadi Rum",
    stars: 5,
    text: {
      en: "Planned five days in Jordan in two minutes, and the total stayed inside my budget.",
      ar: "خططت خمس أيام بالأردن بدقيقتين، والمجموع ضل داخل ميزانيتي.",
    },
  },
  {
    id: "t3",
    author: "Sara A.",
    place: "Amman",
    stars: 4,
    text: {
      en: "Bus fares and BRT times were spot on — I got from Sweileh to downtown for under a dinar.",
      ar: "أجرة الباص وأوقات البي آر تي كانت دقيقة — وصلت من صويلح للبلد بأقل من دينار.",
    },
  },
  {
    id: "t4",
    author: "Yusuf K.",
    place: "Jerash",
    stars: 5,
    text: {
      en: "Asked the AI guide in Jordanian Arabic and it answered like a real local. Beautiful.",
      ar: "سألت المرشد الذكي بالعربي الأردني وردّ عليّ متل ابن البلد. بتجنن.",
    },
  },
  {
    id: "t5",
    author: "Emma T.",
    place: "Dead Sea",
    stars: 5,
    text: {
      en: "The hotel suggestions per day were realistic — prices matched what I actually paid.",
      ar: "اقتراحات الفنادق لكل يوم كانت واقعية — الأسعار طابقت اللي دفعته فعلاً.",
    },
  },
  {
    id: "t6",
    author: "Omar D.",
    place: "Aqaba",
    stars: 4,
    text: {
      en: "Loved the daily fact card — I learned something new about Jordan every morning.",
      ar: "حبيت كرت معلومة اليوم — كل صباح أتعلم شي جديد عن الأردن.",
    },
  },
];
