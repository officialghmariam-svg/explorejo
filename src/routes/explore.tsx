import { createFileRoute } from "@tanstack/react-router";
import { Compass, Search, Sparkles } from "lucide-react";
import { useState } from "react";

import { PlacesResults } from "@/components/PlacesResults";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useApp } from "@/lib/app-state";

export const Route = createFileRoute("/explore")({
  head: () => ({
    meta: [
      { title: "Explore Jordan — Real Places & Maps — ExploreJO" },
      { name: "description", content: "Search real Jordan places with current Google Places listings, verified addresses and coordinates." },
      { property: "og:title", content: "Explore Jordan — ExploreJO" },
      { property: "og:url", content: "/explore" },
    ],
    links: [{ rel: "canonical", href: "/explore" }],
  }),
  component: Explore,
});

const suggestions = [
  { en: "Tourist attractions", ar: "معالم سياحية" },
  { en: "Restaurants in Amman", ar: "مطاعم في عمّان" },
  { en: "Hotels in Petra", ar: "فنادق في البتراء" },
  { en: "Cafes in Aqaba", ar: "كافيهات في العقبة" },
];

function Explore() {
  const { t, tr, recordSearch } = useApp();
  const [query, setQuery] = useState("");

  const submit = (value = query) => {
    const clean = value.trim();
    if (clean.length < 2) return;
    setQuery(clean);
    recordSearch(clean, "place");
  };

  return (
    <div className="space-y-6 px-5 pt-5">
      <header className="space-y-2">
        <p className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-accent">
          <Sparkles className="size-3.5" /> EXPLOREJO / FIELD GUIDE
        </p>
        <h1 className="text-2xl font-bold md:text-3xl">{t("exploreTitle")}</h1>
        <p className="max-w-2xl text-sm leading-7 text-muted-foreground">{t("exploreSub")}</p>
      </header>

      <form
        className="flex gap-2 rounded-2xl border border-border bg-card p-2 shadow-elegant"
        onSubmit={(event) => { event.preventDefault(); submit(); }}
      >
        <div className="relative min-w-0 flex-1">
          <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t("searchPlaces")}
            aria-label={t("searchPlaces")}
            className="h-11 rounded-xl border-0 bg-transparent ps-9 shadow-none focus-visible:ring-0"
          />
        </div>
        <Button type="submit" className="h-11 shrink-0 rounded-xl px-4" disabled={query.trim().length < 2}>
          <Compass className="size-4" /> {t("search")}
        </Button>
      </form>

      <div className="flex flex-wrap gap-2">
        {suggestions.map((suggestion) => (
          <button
            key={suggestion.en}
            type="button"
            onClick={() => submit(tr(suggestion))}
            className="rounded-full border border-border bg-card/70 px-3 py-2 text-xs transition-all hover:-translate-y-0.5 hover:border-accent hover:text-accent"
          >
            {tr(suggestion)}
          </button>
        ))}
      </div>

      <PlacesResults query={query} />
    </div>
  );
}
