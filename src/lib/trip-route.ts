/**
 * Sequential routing helpers for the planner: order the day stops around the
 * traveller's starting point and compute one leg per consecutive pair using the
 * existing deterministic routing service (never invented numbers).
 */
import { distanceKm } from "@/lib/jordan-places";
import { parseCoords } from "@/lib/maps";
import { travelPlan, cheapestOption, type TravelPlan } from "@/lib/services/routingService";

export type Stop = { label: string; coords?: string | null };
export type Leg = { from: string; to: string; plan: TravelPlan };

function pointOf(stop: Stop): { lat: number; lng: number } | null {
  const parsed = stop.coords ? parseCoords(stop.coords) : null;
  // Only Google-verified coordinates attached by plannerService are valid
  // for proximity ordering. Do not substitute approximate catalogue pins.
  return parsed;
}

/**
 * Nearest-neighbour ordering from the starting point. Returns the original
 * order when the start (or the stops) cannot be resolved to real coordinates.
 */
export function orderStopsByProximity<T extends Stop>(start: Stop, stops: T[]): T[] {
  const origin = pointOf(start);
  if (!origin || stops.length < 3) return stops;
  const pending = stops.map((s) => ({ s, p: pointOf(s) }));
  if (pending.some((x) => !x.p)) return stops;
  const out: T[] = [];
  let cursor = origin;
  while (pending.length) {
    let bestIdx = 0;
    let bestKm = Infinity;
    pending.forEach((x, i) => {
      const km = distanceKm(cursor, x.p!);
      if (km < bestKm) {
        bestKm = km;
        bestIdx = i;
      }
    });
    const [picked] = pending.splice(bestIdx, 1);
    cursor = picked.p!;
    out.push(picked.s);
  }
  return out;
}

/** One routing leg per consecutive pair, starting from the traveller's origin. */
export async function buildLegs(start: Stop, stops: Stop[]): Promise<Leg[]> {
  const chain = [start, ...stops];
  const legs: Leg[] = [];
  for (let i = 0; i < chain.length - 1; i += 1) {
    const from = chain[i];
    const to = chain[i + 1];
    // eslint-disable-next-line no-await-in-loop -- sequential legs, small count
    const plan = await travelPlan(from, to);
    legs.push({ from: from.label, to: to.label, plan });
  }
  return legs;
}

/** Total estimated transport cost across all legs, using the cheapest option. */
export function legsCost(legs: Leg[]): number {
  return Number(
    legs
      .reduce((sum, l) => sum + (cheapestOption(l.plan)?.cost ?? 0), 0)
      .toFixed(2),
  );
}