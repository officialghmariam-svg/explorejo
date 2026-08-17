import { ArrowDown, Bus, Car, ChevronDown, Footprints, Loader2, Route as RouteIcon } from "lucide-react";
import { useEffect, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useApp } from "@/lib/app-state";
import { cheapestOption, fastestOption } from "@/lib/services/routingService";
import { buildLegs, legsCost, type Leg, type Stop } from "@/lib/trip-route";

const modeIcon = (mode: string) => {
  if (mode === "walk") return Footprints;
  if (mode === "bus" || mode === "brt" || mode === "coach" || mode === "coaster") return Bus;
  return Car;
};

/**
 * Step-by-step navigation between every consecutive stop of the plan. Legs that
 * cannot be resolved to real coordinates say so instead of guessing times.
 */
export function TripRoute({
  start,
  stops,
  onCost,
}: {
  start: Stop;
  stops: Stop[];
  onCost?: (jod: number) => void;
}) {
  const { t, tr } = useApp();
  const [legs, setLegs] = useState<Leg[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    void buildLegs(start, stops).then((res) => {
      if (cancelled) return;
      setLegs(res);
      setLoading(false);
      onCost?.(legsCost(res));
    });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [start.label, start.coords, stops.map((s) => s.label).join("|")]);

  return (
    <section className="space-y-3 rounded-2xl border border-border bg-card p-4 shadow-elegant">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between gap-2 text-start"
      >
        <span className="flex items-center gap-2 text-sm font-semibold">
          <RouteIcon className="size-4 text-accent" /> {t("stepByStep")}
        </span>
        <ChevronDown className={`size-4 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {loading && (
        <p className="flex items-center gap-2 text-xs text-muted-foreground">
          <Loader2 className="size-3 animate-spin" /> {t("searching")}
        </p>
      )}

      {open && !loading && (
        <ol className="space-y-2">
          {legs.map((leg, i) => {
            const cheap = cheapestOption(leg.plan);
            const fast = fastestOption(leg.plan);
            const primary = fast ?? cheap;
            const Icon = modeIcon(primary?.mode ?? "car");
            return (
              <li
                key={`${leg.from}-${leg.to}-${i}`}
                className="animate-rise rounded-xl border border-border bg-secondary/30 p-3 text-xs"
                style={{ animationDelay: `${i * 50}ms` }}
              >
                <p className="font-semibold">{leg.from}</p>
                <p className="my-0.5 flex items-center gap-1 text-muted-foreground">
                  <ArrowDown className="size-3" />
                </p>
                <p className="font-semibold">{leg.to}</p>

                {!leg.plan.resolved || !primary ? (
                  <p className="mt-1.5 text-muted-foreground">{t("routeInfoUnavailable")}</p>
                ) : (
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <Badge variant="secondary" className="gap-1">
                      <Icon className="size-3" /> {tr(primary.label)}
                    </Badge>
                    <span className="text-muted-foreground">
                      {leg.plan.km} {t("km")} · {primary.minutes} {t("minutesShort")}
                    </span>
                    {cheap && (
                      <span className="text-muted-foreground">
                        · {t("estimated")} {cheap.cost} {t("jod")}
                      </span>
                    )}
                    <Button asChild variant="ghost" size="sm" className="h-7 rounded-full text-[11px]">
                      <a href={leg.plan.mapsUrl} target="_blank" rel="noreferrer">
                        {t("openInMaps")}
                      </a>
                    </Button>
                  </div>
                )}

                {leg.plan.resolved &&
                  !leg.plan.options.some((o) => ["bus", "brt", "coach", "coaster"].includes(o.mode)) && (
                    <p className="mt-1 text-[11px] text-muted-foreground">{t("transitUnavailable")}</p>
                  )}
              </li>
            );
          })}
        </ol>
      )}

      <p className="text-[11px] text-muted-foreground">{t("estimatedPrices")}</p>
    </section>
  );
}