import { Clock, ExternalLink, Globe, LayoutGrid, Map, MapPin, Phone, Star } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { MapsLink } from "@/components/MapsLink";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useApp } from "@/lib/app-state";
import { placesConfigured, searchPlaces, type PlaceResult } from "@/lib/services/placesService";

/** Search results are shown only when Google Places returns a real listing and coordinates. */
export function PlacesResults({ query, category }: { query: string; category?: string }) {
  const { t } = useApp();
  const [items, setItems] = useState<PlaceResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [view, setView] = useState<"grid" | "map">("grid");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [requestFailed, setRequestFailed] = useState(false);

  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) {
      setItems([]);
      setRequestFailed(false);
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    setRequestFailed(false);
    const timer = window.setTimeout(async () => {
      const result = await searchPlaces(q, category);
      if (cancelled) return;
      setItems(result.results);
      setRequestFailed(result.source === "unavailable");
      setSelectedId(result.results[0]?.id ?? null);
      setLoading(false);
    }, 450);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [query, category]);

  const selected = useMemo(
    () => items.find((place) => place.id === selectedId) ?? items[0] ?? null,
    [items, selectedId],
  );

  if (!query.trim()) {
    return (
      <section className="rounded-2xl border border-border bg-card/70 p-4 text-sm text-muted-foreground">
        {t("searchPlacesHint")}
      </section>
    );
  }

  if (loading && items.length === 0) {
    return (
      <section className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4 text-sm text-muted-foreground">
        <span className="size-4 animate-spin rounded-full border-2 border-accent border-t-transparent" />
        {t("searching")}
      </section>
    );
  }

  if (items.length === 0) {
    return (
      <section className="rounded-2xl border border-border bg-card p-4">
        <p className="text-sm font-semibold">{t("googlePlacesUnavailable")}</p>
        <p className="mt-1 text-xs leading-6 text-muted-foreground">
          {!placesConfigured()
            ? t("placesApiUnavailable")
            : requestFailed
              ? t("placesSearchUnavailable")
              : t("placesNotFound")}
        </p>
      </section>
    );
  }

  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-semibold">{t("livePlaces")}</h2>
          <Badge variant="secondary" className="text-[10px]">Google Places</Badge>
          <span className="text-[11px] text-muted-foreground">{items.length} {t("results")}</span>
        </div>
        <div className="flex gap-1 rounded-full border border-border p-1">
          <Button variant={view === "grid" ? "secondary" : "ghost"} size="sm" className="h-7 rounded-full px-2.5" onClick={() => setView("grid")}>
            <LayoutGrid className="size-3.5" /> {t("gridView")}
          </Button>
          <Button variant={view === "map" ? "secondary" : "ghost"} size="sm" className="h-7 rounded-full px-2.5" onClick={() => setView("map")}>
            <Map className="size-3.5" /> {t("mapView")}
          </Button>
        </div>
      </div>

      {view === "map" && selected && (
        <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-elegant">
          <iframe
            title={`${selected.name} Google Maps location`}
            src={`https://www.google.com/maps?q=${selected.lat},${selected.lng}&z=15&output=embed`}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="h-[300px] w-full border-0"
          />
          <div className="flex items-center justify-between gap-3 p-3">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{selected.name}</p>
              <p className="truncate text-xs text-muted-foreground">{selected.address}</p>
            </div>
            <a href={selected.mapsUrl} target="_blank" rel="noreferrer" className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-accent">
              {t("openInMaps")} <ExternalLink className="size-3.5" />
            </a>
          </div>
        </div>
      )}

      <ul className="space-y-3 lg:grid lg:grid-cols-2 lg:gap-3 lg:space-y-0 xl:grid-cols-3">
        {items.map((place, index) => (
          <li key={place.id}>
            <article className={`h-full overflow-hidden rounded-2xl border bg-card shadow-elegant transition-all duration-200 hover:-translate-y-0.5 ${selected?.id === place.id && view === "map" ? "border-accent ring-1 ring-accent/30" : "border-border"}`}>
              {place.photoUrl && (
                <img src={place.photoUrl} alt={place.name} loading="lazy" className="h-36 w-full object-cover" />
              )}
              <div className="space-y-2 p-4">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-semibold">{place.name}</p>
                  {place.rating > 0 && (
                    <span className="flex shrink-0 items-center gap-1 text-[11px] text-accent">
                      <Star className="size-3 fill-current" /> {place.rating.toFixed(1)}
                      {place.reviewCount > 0 && <span className="text-muted-foreground">({place.reviewCount})</span>}
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-muted-foreground">{place.address}</p>
                <p className="flex items-center gap-1 text-[10px] text-muted-foreground">
                  <MapPin className="size-3" /> {place.lat.toFixed(5)}, {place.lng.toFixed(5)}
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  {place.priceLevel > 0 && <Badge variant="secondary">{"$".repeat(place.priceLevel)}</Badge>}
                  {place.openNow !== null && (
                    <span className={`flex items-center gap-1 text-[11px] ${place.openNow ? "text-accent" : "text-muted-foreground"}`}>
                      <Clock className="size-3" /> {place.openNow ? t("openNow") : t("closedNow")}
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap gap-2 pt-1">
                  {view === "map" && (
                    <Button variant="outline" size="sm" className="h-8 rounded-full text-[11px]" onClick={() => setSelectedId(place.id)}>
                      {t("showOnMap")}
                    </Button>
                  )}
                  <MapsLink query={place.name} coords={`${place.lat},${place.lng}`} size="sm" />
                  {place.phone && (
                    <Button asChild variant="ghost" size="sm" className="h-8 rounded-full text-[11px]">
                      <a href={`tel:${place.phone}`}><Phone className="size-3.5" /> {t("callVenue")}</a>
                    </Button>
                  )}
                  {place.website && (
                    <Button asChild variant="ghost" size="sm" className="h-8 rounded-full text-[11px]">
                      <a href={place.website} target="_blank" rel="noreferrer"><Globe className="size-3.5" /> {t("website")}</a>
                    </Button>
                  )}
                </div>
              </div>
            </article>
          </li>
        ))}
      </ul>
    </section>
  );
}
