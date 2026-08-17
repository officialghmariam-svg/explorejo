import { createFileRoute } from "@tanstack/react-router";
import { ArrowRightLeft, Bus, Clock, Coins, ExternalLink, Footprints, Search } from "lucide-react";
import { useMemo, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useApp } from "@/lib/app-state";
import { searchPlaces } from "@/lib/jordan-places";
import { planTransit, popularRoutes, type TransitPlan } from "@/lib/transit-engine";

export const Route = createFileRoute("/transit")({
  head: () => ({
    meta: [
      { title: "Smart Mobility & Bus Routes — ExploreJO" },
      {
        name: "description",
        content:
          "Find Amman Bus, Fast Transit BRT and JETT routes to Jordan's tourist sites with fares in JOD, travel times and Google Maps directions.",
      },
      { property: "og:title", content: "Smart Mobility & Bus Routes — ExploreJO" },
      {
        property: "og:description",
        content: "Origin-to-destination transit search with fare, walking distance and map links.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:url", content: "/transit" },
    ],
    links: [{ rel: "canonical", href: "/transit" }],
  }),
  component: Transit,
});

function PlaceInput({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
}) {
  const [focused, setFocused] = useState(false);
  const matches = useMemo(() => searchPlaces(value, 6).map((p) => p.name.en), [value]);

  return (
    <div className="relative space-y-1.5">
      <label className="text-xs font-medium text-muted-foreground">{label}</label>
      <Input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => window.setTimeout(() => setFocused(false), 140)}
        placeholder={placeholder}
        className="h-11 rounded-xl"
      />
      {focused && matches.length > 0 && (
        <ul className="absolute inset-x-0 top-full z-20 mt-1 max-h-56 overflow-y-auto rounded-xl border border-border bg-card p-1 shadow-elegant">
          {matches.map((s) => (
            <li key={s}>
              <button
                type="button"
                onMouseDown={() => onChange(s)}
                className="w-full rounded-lg px-3 py-2 text-start text-xs hover:bg-secondary"
              >
                {s}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Legs({ plan }: { plan: TransitPlan }) {
  const { t, tr } = useApp();
  const { legs, fare, minutes, walk } = plan;

  return (
    <div className="animate-rise space-y-3">
      <div className="grid grid-cols-3 gap-2">
        {[
          { icon: Coins, label: t("fare"), value: `${fare.toFixed(2)} ${t("jod")}` },
          { icon: Clock, label: t("duration"), value: `${minutes} ${t("min")}` },
          { icon: Footprints, label: t("walk"), value: `${walk.toFixed(1)} ${t("km")}` },
        ].map(({ icon: Icon, label, value }) => (
          <div key={label} className="glass-panel rounded-2xl p-3 text-center">
            <Icon className="mx-auto size-4 text-accent" />
            <p className="mt-1 text-sm font-bold">{value}</p>
            <p className="text-[10px] text-muted-foreground">{label}</p>
          </div>
        ))}
      </div>

      <p className="rounded-xl border border-border bg-secondary/40 p-3 text-[11px] text-muted-foreground">
        {tr(plan.fromLabel)} → {tr(plan.toLabel)} · {t("distance")}: {plan.km} {t("km")} · {legs.length} {t("legs")}
      </p>

      {legs.map((l, i) => (
        <div key={i} className="rounded-2xl border border-border bg-card p-4 shadow-elegant">
          <div className="flex items-center justify-between gap-2">
            <span className="flex min-w-0 items-center gap-2 text-sm font-semibold">
              <Bus className="size-4 shrink-0 text-accent" /> <span className="truncate">{l.operator}</span>
            </span>
            <Badge variant="secondary" className="shrink-0">
              {l.fare.toFixed(2)} {t("jod")}
            </Badge>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">{tr(l.line)}</p>
          <p className="mt-1 text-[11px] text-muted-foreground">
            {tr(l.from)} → {tr(l.to)}
          </p>
          <p className="mt-2 text-[11px] text-muted-foreground">
            {l.minutes} {t("min")} · {t("walk")} {l.walk} {t("km")}
          </p>
          <p className="mt-2 rounded-lg bg-secondary/50 px-2.5 py-1.5 text-[11px]">{tr(l.note)}</p>
        </div>
      ))}

      <Button asChild variant="outline" className="w-full rounded-full">
        <a href={plan.mapsUrl} target="_blank" rel="noopener noreferrer">
          <ExternalLink className="size-4" /> {t("openInMaps")}
        </a>
      </Button>
    </div>
  );
}

function Transit() {
  const { t } = useApp();
  const [from, setFrom] = useState(popularRoutes[0].from);
  const [to, setTo] = useState(popularRoutes[0].to);
  const [result, setResult] = useState<TransitPlan | null>(null);

  const search = (a = from, b = to) => {
    setFrom(a);
    setTo(b);
    setResult(planTransit(a, b));
  };

  return (
    <div className="space-y-6 px-5 pt-5 lg:grid lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)] lg:items-start lg:gap-8 lg:space-y-0">
      <div className="space-y-5">
        <header className="space-y-1">
          <h1 className="text-2xl font-bold">{t("transitTitle")}</h1>
          <p className="text-sm text-muted-foreground">{t("transitSub")}</p>
        </header>

        <div className="glass-panel space-y-3 rounded-2xl p-4">
          <PlaceInput label={t("from")} value={from} onChange={setFrom} placeholder={t("searchStops")} />
          <div className="flex justify-center">
            <Button
              variant="ghost"
              size="icon"
              className="size-8 rounded-full border border-border"
              onClick={() => {
                setFrom(to);
                setTo(from);
              }}
            >
              <ArrowRightLeft className="size-3.5" />
            </Button>
          </div>
          <PlaceInput label={t("to")} value={to} onChange={setTo} placeholder={t("searchStops")} />
          <Button className="w-full rounded-full" onClick={() => search()}>
            <Search className="size-4" /> {t("findRoute")}
          </Button>
        </div>

        <section className="space-y-2">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">{t("routes")}</h2>
          {popularRoutes.map((r) => (
            <button
              key={`${r.from}-${r.to}`}
              onClick={() => search(r.from, r.to)}
              className="flex w-full items-center justify-between gap-2 rounded-2xl border border-border bg-card p-3 text-start text-xs transition-colors hover:border-accent"
            >
              <span className="min-w-0 truncate">
                {r.from} → {r.to}
              </span>
              <Bus className="size-4 shrink-0 text-accent" />
            </button>
          ))}
        </section>
      </div>

      <div className="space-y-4">
        {result && result.resolved ? (
          <Legs plan={result} />
        ) : result ? (
          <p className="rounded-2xl border border-border bg-card p-4 text-sm text-muted-foreground">
            {t("placeNotFound")}
          </p>
        ) : (
          <p className="rounded-2xl border border-border bg-card p-4 text-sm text-muted-foreground">
            {t("findRoute")} — {t("transitSub")}
          </p>
        )}
      </div>
    </div>
  );
}
