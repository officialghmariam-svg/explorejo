import { Clock, Globe, Phone, Star } from "lucide-react";
import { useEffect, useState } from "react";

import { MapsLink } from "@/components/MapsLink";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useApp } from "@/lib/app-state";
import { featuredPlaces, searchPlaces, type PlaceResult } from "@/lib/services/placesService";

/**
 * Real Google Places (New) results for the Explore page. When no API key is
 * configured — or the request fails — the curated Jordan dataset is shown and
 * clearly labelled as ExploreJO picks, never as Google data.
 */
export function PlacesResults({ query, category }: { query: string; category?: string }) {
  const { t } = useApp();
  const [items, setItems] = useState<PlaceResult[]>(() => featuredPlaces().slice(0, 6));
  const [source, setSource] = useState<"google" | "mock">("mock");
  const [loading, setLoading] = useState(false);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) {
      setItems(featuredPlaces().slice(0, 12));
      setSource("mock");
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    const timer = window.setTimeout(async () => {
      const res = await searchPlaces(q, category);
      if (cancelled) return;
      setItems(res.results);
      setSource(res.source);
      setLoading(false);
    }, 500);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [query, category]);

  const shown = expanded ? items : items.slice(0, 6);
  if (!items.length) return null;

  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="text-sm font-semibold">
          {source === "google" ? t("livePlaces") : t("curatedPlaces")}
        </h2>
        <Badge variant="secondary" className="text-[10px]">
          {source === "google" ? "Google" : t("estimated")}
        </Badge>
        {loading && <span className="text-[11px] text-accent">{t("searching")}</span>}
      </div>

      <ul className="space-y-3 lg:grid lg:grid-cols-2 lg:gap-3 lg:space-y-0 xl:grid-cols-3">
        {shown.map((p, i) => (
          <li
            key={p.id}
            className="animate-rise overflow-hidden rounded-2xl border border-border bg-card shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:border-gold-line"
            style={{ animationDelay: `${i * 40}ms` }}
          >
            {p.photoUrl && (
              <img
                src={p.photoUrl}
                alt={p.name}
                loading="lazy"
                className="h-32 w-full object-cover"
              />
            )}
            <div className="space-y-1.5 p-4">
              <div className="flex items-start justify-between gap-2">
                <p className="text-sm font-semibold">{p.name}</p>
                {p.rating > 0 && (
                  <span className="flex shrink-0 items-center gap-1 text-[11px] text-accent">
                    <Star className="size-3 fill-current" /> {p.rating.toFixed(1)}
                    {p.reviewCount > 0 && (
                      <span className="text-muted-foreground">({p.reviewCount})</span>
                    )}
                  </span>
                )}
              </div>
              <p className="text-[11px] text-muted-foreground">{p.address}</p>
              <div className="flex flex-wrap items-center gap-2 pt-0.5">
                <Badge variant="secondary">{"$".repeat(p.priceLevel)}</Badge>
                {p.openNow !== null && (
                  <span
                    className={`flex items-center gap-1 text-[11px] ${p.openNow ? "text-accent" : "text-muted-foreground"}`}
                  >
                    <Clock className="size-3" />
                    {p.openNow ? t("openNow") : t("closedNow")}
                  </span>
                )}
              </div>
              <div className="flex flex-wrap gap-2 pt-1.5">
                <MapsLink query={`${p.name} ${p.city}`} coords={`${p.lat},${p.lng}`} size="sm" />
                {p.phone && (
                  <Button asChild variant="ghost" size="sm" className="h-8 rounded-full text-[11px]">
                    <a href={`tel:${p.phone}`}>
                      <Phone className="size-3.5" /> {t("callVenue")}
                    </a>
                  </Button>
                )}
                {p.website && (
                  <Button asChild variant="ghost" size="sm" className="h-8 rounded-full text-[11px]">
                    <a href={p.website} target="_blank" rel="noreferrer">
                      <Globe className="size-3.5" /> {t("website")}
                    </a>
                  </Button>
                )}
              </div>
            </div>
          </li>
        ))}
      </ul>

      {items.length > 6 && (
        <Button
          variant="outline"
          size="sm"
          className="rounded-full"
          onClick={() => setExpanded((v) => !v)}
        >
          {expanded ? t("back") : `+ ${items.length - 6}`}
        </Button>
      )}
    </section>
  );
}