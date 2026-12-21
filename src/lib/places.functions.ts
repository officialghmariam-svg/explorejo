import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const PlacesLookupInput = z.object({
  mode: z.enum(["search", "verify", "geocode"]),
  query: z.string().trim().min(2).max(160),
  context: z.string().trim().max(120).optional(),
});

type GooglePlace = {
  id?: string;
  displayName?: { text?: string };
  formattedAddress?: string;
  rating?: number;
  userRatingCount?: number;
  priceLevel?: string;
  currentOpeningHours?: { openNow?: boolean };
  location?: { latitude?: number; longitude?: number };
  types?: string[];
  websiteUri?: string;
  nationalPhoneNumber?: string;
};

const API = "https://places.googleapis.com/v1";

/**
 * Calls Places API from the server so the unrestricted server key is never
 * shipped to the browser. Only the fields needed by ExploreJO are requested.
 */
export const lookupGooglePlaces = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => PlacesLookupInput.parse(input))
  .handler(async ({ data }) => {
    const key = (process.env["GOOGLE_PLACES_API_KEY"] || process.env["GOOGLE_PLACES_API_KEY_vite"] || process.env["VITE_GOOGLE_PLACES_API_KEY"])?.trim();
    if (!key) return { configured: false, places: [] as GooglePlace[] };

    const textQuery = data.mode === "search"
      ? `${data.query} ${data.context ?? ""} in Jordan`.replace(/\s+/g, " ").trim()
      : data.mode === "verify"
        ? `${data.query}, ${data.context ?? "Jordan"}, Jordan`.replace(/\s+/g, " ").trim()
        : `${data.query}, Jordan`;

    const fieldMask = data.mode === "search"
      ? "places.id,places.displayName,places.formattedAddress,places.rating,places.userRatingCount,places.priceLevel,places.currentOpeningHours.openNow,places.location,places.types,places.websiteUri,places.nationalPhoneNumber"
      : "places.id,places.displayName,places.formattedAddress,places.rating,places.location";

    const response = await fetch(`${API}/places:searchText`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Goog-Api-Key": key,
        "X-Goog-FieldMask": fieldMask,
      },
      body: JSON.stringify({
        textQuery,
        languageCode: "en",
        regionCode: "JO",
        maxResultCount: data.mode === "search" ? 16 : 5,
      }),
      signal: AbortSignal.timeout(10_000),
    });

    if (!response.ok) {
      throw new Error(`google_places_${response.status}`);
    }

    const json = (await response.json()) as { places?: GooglePlace[] };
    return { configured: true, places: json.places ?? [] };
  });
