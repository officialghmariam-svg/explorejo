import { planTransit, type TransitPlan } from "@/lib/transit-engine";

export type RouteResult = TransitPlan;

/** Single source of truth for route calculation + Google Maps deep links. */
export function planJourney(from: string, to: string): RouteResult | null {
  return planTransit(from, to);
}

export { planTransit };
