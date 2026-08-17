export type Coords = { lat: number; lng: number };

export function geolocationSupported(): boolean {
  return typeof navigator !== "undefined" && "geolocation" in navigator;
}

export function requestLocation(): Promise<Coords> {
  return new Promise((resolve, reject) => {
    if (!geolocationSupported()) return reject(new Error("unsupported"));
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      (err) => reject(new Error(err.code === err.PERMISSION_DENIED ? "denied" : "unavailable")),
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 },
    );
  });
}

const R = 6371;

export function distanceKm(a: Coords, b: Coords): number {
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const lat1 = (a.lat * Math.PI) / 180;
  const lat2 = (b.lat * Math.PI) / 180;
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.sqrt(h)) * 10) / 10;
}

/** Parses the "30.3285° N, 35.4444° E" strings used in the landmark data. */
export function parseCoords(value: string): Coords | null {
  const m = value.match(/([\d.]+)°\s*([NS]),\s*([\d.]+)°\s*([EW])/i);
  if (!m) return null;
  const lat = Number(m[1]) * (m[2].toUpperCase() === "S" ? -1 : 1);
  const lng = Number(m[3]) * (m[4].toUpperCase() === "W" ? -1 : 1);
  return { lat, lng };
}
