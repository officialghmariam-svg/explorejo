/** Single source of truth for the Google Maps deep links used across the app. */

const BASE = "https://www.google.com/maps";

function clean(query: string): string {
  return query.replace(/\s+/g, " ").trim();
}

/** Always anchors the query inside Jordan so searches resolve to the right place. */
export function withJordan(query: string): string {
  const q = clean(query);
  return /jordan|الأردن/i.test(q) ? q : `${q}, Jordan`;
}

/** Opens a place search — used for attractions, hotels, restaurants and rest stops. */
export function mapsSearchUrl(query: string, coords?: string | null): string {
  // Searching by name lands on the real business/site pin; AI-estimated
  // coordinates are only used when there is no name to search for.
  const parsed = !clean(query) && coords ? parseCoords(coords) : null;
  const params = new URLSearchParams({ api: "1", query: parsed ? `${parsed.lat},${parsed.lng}` : withJordan(query) });
  return `${BASE}/search/?${params.toString()}`;
}

/** Turn-by-turn directions from the traveller's position to a destination. */
export function mapsDirectionsUrl(destination: string, origin?: string | null): string {
  const params = new URLSearchParams({ api: "1", destination: withJordan(destination) });
  if (origin) params.set("origin", withJordan(origin));
  return `${BASE}/dir/?${params.toString()}`;
}

/** Accepts "30.3285° N, 35.4444° E" and plain "30.3285,35.4444". */
export function parseCoords(value: string): { lat: number; lng: number } | null {
  const nums = value.match(/-?\d+(?:\.\d+)?/g);
  if (!nums || nums.length < 2) return null;
  let lat = Number(nums[0]);
  let lng = Number(nums[1]);
  if (/s\b/i.test(value)) lat = -Math.abs(lat);
  if (/w\b/i.test(value)) lng = -Math.abs(lng);
  if (Number.isNaN(lat) || Number.isNaN(lng)) return null;
  return { lat, lng };
}
