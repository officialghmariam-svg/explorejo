import { planTrip } from "@/lib/ai.functions";
import type { Itinerary } from "@/lib/app-state";
import { composeItinerary } from "@/lib/itinerary-engine";
import { getActiveUiLang } from "@/lib/languages";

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
  try {
    const res = await planTrip({ data: { days, budgetPerDay, interests, weather: opts?.weather, uiLang: getActiveUiLang() } });
    if (!res.plan.length) throw new Error("empty");
    return {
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
    return {
      source: "fallback",
      itinerary: { ...composeItinerary(days, budgetPerDay, interests, seed), ...dates },
    };
  }
}
