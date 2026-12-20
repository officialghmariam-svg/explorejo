import { createFileRoute } from "@tanstack/react-router";
import { LayoutGrid, Map, MapPin, MessageSquareText, Search, Star, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { MapsLink } from "@/components/MapsLink";
import { PlacesResults } from "@/components/PlacesResults";
import { PlaceReviews } from "@/components/feedback/PlaceReviews";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useApp } from "@/lib/app-state";
import type { LocalFind } from "@/lib/ai-types";
import { findLocalSpots, searchDirectory } from "@/lib/services/searchService";

export const Route = createFileRoute("/explore")({
  head: () => ({
    meta: [
      { title: "Local Crafts & Food Directory — ExploreJO" },
      {
        name: "description",
        content:
          "Discover authentic Jordanian micro-merchants, craft co-ops and family kitchens filtered by budget, rating and proximity.",
      },
      { property: "og:title", content: "Local Crafts & Food Directory — ExploreJO" },
      {
        property: "og:description",
        content: "Support artisans and home kitchens near Petra, Amman, Jerash, Ajloun and Wadi Rum.",
      },
      { property: "og:url", content: "/explore" },
    ],
    links: [{ rel: "canonical", href: "/explore" }],
  }),
  component: Explore,
});

function Explore() {
  const { t, tr, recordSearch } = useApp();
  const [view, setView] = useState<"grid" | "map">("grid");
  const [price, setPrice] = useState<0 | 1 | 2 | 3>(0);
  const [sort, setSort] = useState<"rating" | "proximity">("rating");
  const [query, setQuery] = useState("");
  const [submittedQuery, setSubmittedQuery] = useState("");
  const [aiFinds, setAiFinds] = useState<LocalFind[]>([]);
  const [searching, setSearching] = useState(false);
  const [aiSource, setAiSource] = useState<"ai" | "fallback" | null>(null);

  /* Any free-text query is answered live by the AI local finder. */
  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) {
      setAiFinds([]);
      setAiSource(null);
      setSearching(false);
      return;
    }
    let cancelled = false;
    setSearching(true);
    const timer = window.setTimeout(async () => {
      const res = await findLocalSpots(q);
      if (cancelled) return;
      setAiFinds(res.results);
      setAiSource(res.source);
      setSearching(false);
    }, 550);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      window.clearTimeout(timer);
    };
  }, [query]);

  const list = useMemo(() => {
    const local = searchDirectory(query);
    const seen = new Set(local.map((m) => m.name.en.toLowerCase()));
    const merged: LocalFind[] = [
      ...local,
      ...aiFinds.filter((m) => !seen.has(m.name.en.toLowerCase())),
    ];
    return merged
      .filter((m) => (price === 0 ? true : m.price === price))
      .sort((a, b) => (sort === "rating" ? b.rating - a.rating : a.distance - b.distance));
  }, [price, sort, query, aiFinds]);

  return (
    <div className="space-y-5 px-5 pt-5">
      <header className="space-y-1">
        <h1 className="text-2xl font-bold">{t("exploreTitle")}</h1>
        <p className="text-sm text-muted-foreground">{t("exploreSub")}</p>
      </header>

      <div className="relative">
        <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") { setSubmittedQuery(query); recordSearch(query, "place"); } }}
          placeholder={t("searchPlaceholder")}
          aria-label={t("searchLabel")}
          className="h-11 rounded-full ps-9 pe-9"
        />
        {query && (
          <button
            onClick={() => { setQuery(""); setSubmittedQuery(""); }}
            aria-label={t("clearChat")}
            className="absolute end-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
          >
            <X className="size-4" />
          </button>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {([0, 1, 2, 3] as const).map((p) => (
          <button
            key={p}
            onClick={() => setPrice(p)}
            className={`rounded-full border px-3 py-1.5 text-[11px] transition-colors ${
              price === p ? "border-accent bg-secondary text-accent" : "border-border"
            }`}
          >
            {p === 0 ? t("anyBudget") : "$".repeat(p)}
          </button>
        ))}
        <button
          onClick={() => setSort((s) => (s === "rating" ? "proximity" : "rating"))}
          className="rounded-full border border-border px-3 py-1.5 text-[11px]"
        >
          {sort === "rating" ? t("rating") : t("proximity")}
        </button>
        <Button
          variant="outline"
          size="sm"
          className="ms-auto rounded-full"
          onClick={() => setView((v) => (v === "grid" ? "map" : "grid"))}
        >
          {view === "grid" ? <Map className="size-3.5" /> : <LayoutGrid className="size-3.5" />}
          {view === "grid" ? t("mapView") : t("gridView")}
        </Button>
      </div>

      <p className="flex items-center gap-2 text-[11px] text-muted-foreground">
        {list.length} {t("results")}
        {searching && <span className="text-accent">· {t("aiSearching")}</span>}
        {!searching && aiSource === "ai" && aiFinds.length > 0 && (
          <span className="text-accent">· {t("aiResults")}</span>
        )}
      </p>

      {list.length === 0 ? (
        <p className="rounded-2xl border border-border bg-card p-4 text-sm text-muted-foreground">
          {t("noResults")}
        </p>
      ) : view === "map" ? (
        <div className="relative h-[420px] overflow-hidden rounded-3xl border border-border bg-secondary/30">
          <div className="bedouin-pattern absolute inset-0 opacity-50" />
          <div
            className="absolute inset-0 opacity-70"
            style={{
              backgroundImage:
                "linear-gradient(color-mix(in oklab, var(--color-border) 90%, transparent) 1px, transparent 1px), linear-gradient(90deg, color-mix(in oklab, var(--color-border) 90%, transparent) 1px, transparent 1px)",
              backgroundSize: "34px 34px",
            }}
          />
          {list.map((m, i) => (
            <div
              key={m.id}
              className="absolute flex -translate-x-1/2 flex-col items-center"
              style={{ left: `${12 + ((i * 27) % 76)}%`, top: `${14 + ((i * 33) % 68)}%` }}
            >
              <span className="flex size-9 items-center justify-center rounded-full bg-card text-base shadow-elegant">
                {m.emoji}
              </span>
              <span className="mt-1 rounded-md bg-card/90 px-1.5 py-0.5 text-[9px] backdrop-blur">
                {m.city}
              </span>
            </div>
          ))}
        </div>
      ) : (
        <ul className="space-y-3 lg:grid lg:grid-cols-2 lg:gap-3 lg:space-y-0 xl:grid-cols-3">
          {list.map((m, i) => (
            <li
              key={m.id}
              className="animate-rise rounded-2xl border border-border bg-card p-4 shadow-elegant"
              style={{ animationDelay: `${i * 40}ms` }}
            >
              <div className="flex items-start gap-3">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-secondary text-xl">
                  {m.emoji}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-semibold">{tr(m.name)}</p>
                    <span className="flex shrink-0 items-center gap-1 text-[11px] text-accent">
                      <Star className="size-3 fill-current" /> {m.rating}
                    </span>
                  </div>
                  <p className="text-[11px] text-muted-foreground">
                    {tr(m.type)} · {m.city}
                  </p>
                  <p className="mt-1.5 text-xs text-muted-foreground">{tr(m.blurb)}</p>
                  <div className="mt-2 flex items-center gap-2">
                    <Badge variant="secondary">{"$".repeat(m.price)}</Badge>
                    <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
                      <MapPin className="size-3" />
                      {m.distance > 0 ? `${m.distance} ${t("km")}` : m.city}
                    </span>
                  </div>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    <MapsLink query={`${m.name.en} ${m.city}`} label={t("viewOnMaps")} />
                    <MapsLink query={`${m.name.en} ${m.city}`} directions variant="ghost" />
                    <PlaceReviewsDialog
                      placeId={m.id}
                      placeName={tr(m.name)}
                      subtitle={`${tr(m.type)} · ${m.city}`}
                    />
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      <PlacesResults query={query} />
    </div>
  );
}

/** Detail dialog that appends the new Feedback & Reviews block for a venue. */
function PlaceReviewsDialog({
  placeId,
  placeName,
  subtitle,
}: {
  placeId: string;
  placeName: string;
  subtitle: string;
}) {
  const { tr } = useApp();
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" className="h-8 rounded-full text-[11px]">
          <MessageSquareText className="size-3.5" />
          {tr({ en: "Reviews", ar: "التقييمات" })}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{placeName}</DialogTitle>
          <DialogDescription>{subtitle}</DialogDescription>
        </DialogHeader>
        <PlaceReviews placeId={placeId} placeName={placeName} />
      </DialogContent>
    </Dialog>
  );
}