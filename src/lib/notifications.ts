/**
 * Smart, context-aware notifications.
 *
 * Every notification is derived from data the traveller already created inside
 * ExploreJO (itineraries, scans, interests, reviews). Nothing is invented and no
 * location tracking is involved. IDs contain a day bucket so the same insight is
 * only ever produced once per day (deduplication), and read state is persisted
 * in localStorage.
 */
import type { Itinerary, ScanRecord } from "@/lib/app-state";

export type Bilingual = { en: string; ar: string };

export type AppNotification = {
  id: string;
  title: Bilingual;
  message: Bilingual;
  at: number;
  action?: { to: string; label: Bilingual };
};

const READ_KEY = "explorejo-notifications-read-v1";

export function readIds(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(READ_KEY);
    const parsed = raw ? (JSON.parse(raw) as string[]) : [];
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}

export function writeReadIds(ids: string[]) {
  try {
    window.localStorage.setItem(READ_KEY, JSON.stringify(ids.slice(-200)));
  } catch {
    /* storage unavailable */
  }
}

function startOfToday() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

function dayKey(d = startOfToday()) {
  return d.toISOString().slice(0, 10);
}

function daysUntil(iso: string) {
  const target = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(target.getTime())) return null;
  return Math.round((target.getTime() - startOfToday().getTime()) / 86_400_000);
}

export type NotificationContext = {
  activeItinerary: Itinerary | null;
  savedItineraries: Itinerary[];
  scans: ScanRecord[];
  reviewCount: number;
};

export function buildNotifications(ctx: NotificationContext): AppNotification[] {
  const today = dayKey();
  const at = startOfToday().getTime();
  const list: AppNotification[] = [];
  const trip = ctx.activeItinerary ?? ctx.savedItineraries[0] ?? null;

  if (trip?.startDate) {
    const inDays = daysUntil(trip.startDate);
    if (inDays !== null && inDays >= 0 && inDays <= 14) {
      list.push({
        id: `trip-upcoming-${trip.id}-${trip.startDate}-${today}`,
        at,
        title: { en: "Your Jordan adventure is coming up! 🇯🇴", ar: "رحلتك إلى الأردن تقترب! 🇯🇴" },
        message:
          inDays === 0
            ? { en: "Your trip starts today. Everything is in your itinerary.", ar: "رحلتك تبدأ اليوم. كل التفاصيل في برنامجك." }
            : {
                en: `Your trip starts in ${inDays} day${inDays === 1 ? "" : "s"}. Review your itinerary before you go.`,
                ar: `رحلتك تبدأ بعد ${inDays} يوم. راجع برنامجك قبل الانطلاق.`,
              },
        action: { to: "/planner", label: { en: "View trip", ar: "عرض الرحلة" } },
      });
    }
  }

  const nextStop = trip?.plan?.[0]?.place;
  if (trip && nextStop) {
    list.push({
      id: `next-stop-${trip.id}-${nextStop}-${today}`,
      at,
      title: { en: `${nextStop} is next on your itinerary.`, ar: `${nextStop} هي محطتك التالية في البرنامج.` },
      message: {
        en: `Day 1 of your plan starts at ${nextStop}. Open your itinerary for timings and costs.`,
        ar: `اليوم الأول من خطتك يبدأ من ${nextStop}. افتح برنامجك للأوقات والتكاليف.`,
      },
      action: { to: "/planner", label: { en: "Open destination", ar: "افتح الوجهة" } },
    });
  }

  if (trip && trip.days > 0 && trip.budgetPerDay > 0) {
    const totalBudget = trip.days * trip.budgetPerDay;
    if (trip.total >= totalBudget * 0.85) {
      list.push({
        id: `budget-close-${trip.id}-${Math.round(trip.total)}-${today}`,
        at,
        title: {
          en: "Your current itinerary is close to your total trip budget.",
          ar: "برنامجك الحالي قريب من ميزانية رحلتك الإجمالية.",
        },
        message: {
          en: `Estimated ${Math.round(trip.total)} JOD of a ${Math.round(totalBudget)} JOD budget.`,
          ar: `التقدير ${Math.round(trip.total)} دينار من أصل ${Math.round(totalBudget)} دينار.`,
        },
        action: { to: "/planner", label: { en: "View trip", ar: "عرض الرحلة" } },
      });
    }
  }

  if (trip) {
    list.push({
      id: `safety-review-${trip.id}-${today}`,
      at,
      title: { en: "Review the safety information before your upcoming visit.", ar: "راجع معلومات السلامة قبل زيارتك القادمة." },
      message: {
        en: "Verified emergency numbers and offline essentials for the places on your plan.",
        ar: "أرقام طوارئ موثّقة وأساسيات دون إنترنت للأماكن في خطتك.",
      },
      action: { to: "/safety", label: { en: "Review safety", ar: "مراجعة السلامة" } },
    });
  }

  const interests = trip?.interests ?? [];
  if (interests.length || ctx.scans.length) {
    const basis = interests.length ? interests.slice(0, 3).join(", ") : ctx.scans[0]?.name;
    list.push({
      id: `keep-exploring-${basis}-${today}`,
      at,
      title: { en: "Continue exploring places that match your travel interests.", ar: "تابع استكشاف أماكن تناسب اهتماماتك." },
      message: interests.length
        ? { en: `Based on your interests: ${basis}.`, ar: `بناءً على اهتماماتك: ${basis}.` }
        : { en: `You recently explored ${basis}. Discover more nearby.`, ar: `استكشفت مؤخراً ${basis}. اكتشف المزيد قريباً منها.` },
      action: { to: "/explore", label: { en: "Open destination", ar: "افتح الوجهة" } },
    });
  }

  const tripEnded = trip?.endDate ? (daysUntil(trip.endDate) ?? 1) < 0 : false;
  if ((tripEnded || ctx.scans.length > 0) && ctx.reviewCount === 0) {
    list.push({
      id: `share-feedback-${trip?.id ?? ctx.scans[0]?.landmarkId ?? "visit"}-${today}`,
      at,
      title: { en: "How was your experience?", ar: "كيف كانت تجربتك؟" },
      message: { en: "Share your feedback with ExploreJO.", ar: "شاركنا ملاحظاتك في ExploreJO." },
      action: { to: "/feedback", label: { en: "Share feedback", ar: "شارك ملاحظاتك" } },
    });
  }

  return list.sort((a, b) => b.at - a.at);
}
