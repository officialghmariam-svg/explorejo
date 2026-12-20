import { planTrip } from "@/lib/ai.functions";
import type { Itinerary } from "@/lib/app-state";
import { composeItinerary } from "@/lib/itinerary-engine";
import { getActiveUiLang } from "@/lib/languages";
import { verifyPlace } from "@/lib/services/placesService";

export type PlanOutcome = { itinerary: Itinerary; source: "ai" | "fallback" };

/**
 * Generates a fresh itinerary on every call: the AI trip designer first, and the
 * local tier-aware composer when the network or provider is unavailable.
 */
export async function buildItinerary(
  days: number,
  budgetPerDay: number,
  interests: string[],
  opts?: { weather?: string; startDate?: string; endDate?: string },
): Promise<PlanOutcome> {
  const seed = Date.now() + Math.floor(Math.random() * 1_000_000);
  const dates = { startDate: opts?.startDate, endDate: opts?.endDate };
  let outcome: PlanOutcome;

  try {
    const res = await planTrip({
      data: { days, budgetPerDay, interests, weather: opts?.weather, uiLang: getActiveUiLang() },
    });
    if (!res.plan.length) throw new Error("empty");

    outcome = {
      source: "ai",
      itinerary: {
        id: `it-ai-${seed}`,
        days,
        budgetPerDay,
        interests,
        total: res.total,
        ...dates,
        summary: res.summary,
        plan: res.plan,
      },
    };
  } catch {
    outcome = {
      source: "fallback",
      itinerary: { ...composeItinerary(days, budgetPerDay, interests, seed), ...dates },
    };
  }

  // Apply the same Google Places gate to AI and offline/fallback itineraries.
  // AI-provided or bundled coordinates are never trusted for itinerary maps.
  const verifiedDays = await Promise.all(outcome.itinerary.plan.map(async (day) => {
    try {
      const verified = await verifyPlace(day.place, "Jordan");
      return {
        ...day,
        place: verified?.name ?? day.place,
        coords: verified ? `${verified.lat},${verified.lng}` : "",
      };
    } catch {
      return { ...day, coords: "" };
    }
  }));

  return {
    source: outcome.source,
    itinerary: { ...outcome.itinerary, plan: verifiedDays },
  };
}
