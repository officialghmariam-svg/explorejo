import type { Itinerary, Lang } from "@/lib/app-state";

/** Flattens a saved itinerary into plain text the AI companion can reason about. */
export function itineraryToText(it: Itinerary | null, lang: Lang = "en"): string | null {
  if (!it) return null;
  const head = `${it.days}-day trip, budget ${it.budgetPerDay} JOD/day per person, interests: ${
    it.interests.join(", ") || "general"
  }. Estimated total ${it.total} JOD.`;
  const days = it.plan
    .map(
      (d) =>
        `Day ${d.day} — ${d.title[lang]} (${d.place}, ~${d.cost} JOD): ${d.items
          .map((i) => i[lang])
          .join("; ")}. Meal: ${d.food.name} (${d.food.dish[lang]}, ${d.food.price} JOD).`,
    )
    .join("\n");
  return `${head}\n${days}`;
}
