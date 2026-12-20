import { createFileRoute } from "@tanstack/react-router";
import {
  BookmarkCheck,
  CalendarDays,
  CalendarPlus,
  Check,
  ChevronLeft,
  ChevronRight,
  Landmark,
  Loader2,
  Mountain,
  Sparkles,
  Trees,
  UtensilsCrossed,
  Waves,
  type LucideIcon,
} from "lucide-react";
import { useMemo, useState } from "react";
import type { DateRange } from "react-day-picker";
import { toast } from "sonner";

import { MapsLink } from "@/components/MapsLink";
import { MapPreview } from "@/components/MapPreview";
import { HotelCard } from "@/components/HotelCard";
import { PlaceMapButton, useVerifiedPlace, VerifiedNote } from "@/components/VerifiedPlace";
import { TripRoute } from "@/components/TripRoute";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { useApp, type Itinerary } from "@/lib/app-state";
import { downloadIcs, itineraryToIcs } from "@/lib/ics";
import { interests } from "@/lib/jordan-data";
import { tierFor } from "@/lib/itinerary-engine";
import { orderStopsByProximity } from "@/lib/trip-route";
import { buildItinerary } from "@/lib/services/plannerService";
import { playSfx } from "@/lib/sfx";
import { addDays, forecast, formatDate, outlook, toISODate, weatherBrief } from "@/lib/weather";

export const Route = createFileRoute("/planner")({
  head: () => ({
    meta: [
      { title: "AI Trip Planner — ExploreJO" },
      {
        name: "description",
        content:
          "Build a day-by-day Jordan itinerary from your trip length, budget in JOD and travel interests.",
      },
      { property: "og:title", content: "AI Trip Planner — ExploreJO" },
      {
        property: "og:description",
        content: "Four steps to a tailor-made Jordan itinerary with costs and maps.",
      },
      { property: "og:url", content: "/planner" },
    ],
    links: [{ rel: "canonical", href: "/planner" }],
  }),
  component: Planner,
});

const icons: Record<string, LucideIcon> = {
  Landmark,
  Mountain,
  Waves,
  UtensilsCrossed,
  Trees,
};


function FoodStop({
  food,
  rest,
  place,
}: {
  food: { name: string; dish: { en: string; ar: string }; price: number; area?: string };
  rest: { en: string; ar: string };
  place: string;
}) {
  const { t, tr } = useApp();
  const check = useVerifiedPlace(food.name, food.area || place);
  return (
    <div className="space-y-1.5 rounded-xl border border-border bg-secondary/40 p-3 text-xs">
      <p className="font-semibold">
        🍽️ {t("eatHere")}: {check.place?.name ?? food.name}
      </p>
      <p className="text-muted-foreground">
        {tr(food.dish)} · ~{food.price} {t("jod")}
        {food.area ? ` · ${food.area}` : ""}
      </p>
      <VerifiedNote status={check.status} place={check.place} />
      <p className="text-muted-foreground">
        ☕ {t("restStop")}: {tr(rest)}
      </p>
      <div className="flex flex-wrap gap-2 pt-1">
        <PlaceMapButton href={check.mapsUrl} label={t("viewOnMaps")} />
        <MapsLink query={`${tr(rest)} ${place}`} label={t("restStop")} variant="ghost" size="sm" />
      </div>
    </div>
  );
}

function DayPlaceVerification({ place }: { place: string }) {
  const { t } = useApp();
  const check = useVerifiedPlace(place, "Jordan");
  return (
    <div className="space-y-1.5 rounded-xl border border-border bg-secondary/30 p-3">
      <p className="text-xs font-semibold">{t("dayMainPlace")}: {check.place?.name ?? place}</p>
      <VerifiedNote status={check.status} place={check.place} />
      <PlaceMapButton href={check.mapsUrl} label={t("viewOnMaps")} />
    </div>
  );
}
function Planner() {
  const { t, tr, lang, saveItinerary, savedItineraries, setActiveItinerary, recordSearch } = useApp();
  const [step, setStep] = useState(1);
  const [range, setRange] = useState<DateRange | undefined>();
  const [budget, setBudget] = useState("");
  const [startLocation, setStartLocation] = useState("");
  const [nearFirst, setNearFirst] = useState(true);
  const [picked, setPicked] = useState<string[]>([]);
  const [custom, setCustom] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Itinerary | null>(null);
  const [transportCost, setTransportCost] = useState<number | null>(null);

  const dayCount =
    range?.from && range?.to
      ? Math.min(
          21,
          Math.round((range.to.getTime() - range.from.getTime()) / 86_400_000) + 1,
        )
      : 0;
  /** The traveller now enters the TOTAL budget for the whole trip. */
  const totalBudgetValue = Number(budget);
  const perDayValue = dayCount ? Math.max(10, Math.round(totalBudgetValue / dayCount)) : 0;
  const canNext =
    (step === 1 && dayCount >= 1 && dayCount <= 21) ||
    (step === 2 && totalBudgetValue >= 10) ||
    (step === 3 && picked.length > 0);
  const isSaved = result ? savedItineraries.some((i) => i.id === result.id) : false;

  const tripOutlook = useMemo(
    () => (range?.from && dayCount ? outlook(range.from, dayCount) : []),
    [range?.from, dayCount],
  );

  /** Exact date (ISO) for each generated day, when the traveller picked dates. */
  const resultDates = useMemo(() => {
    if (!result?.startDate) return [];
    const start = new Date(`${result.startDate}T09:00:00`);
    return result.plan.map((_, i) => toISODate(addDays(start, i)));
  }, [result]);

  const run = async () => {
    if (!dayCount || !totalBudgetValue || !range?.from) return;
    recordSearch(`${dayCount} days · ${picked.join(", ")}`, "trip");
    setLoading(true);
    setTransportCost(null);
    try {
      const { itinerary, source } = await buildItinerary(dayCount, perDayValue, picked, {
        weather: weatherBrief(tripOutlook),
        startDate: toISODate(range.from),
        endDate: toISODate(addDays(range.from, dayCount - 1)),
      });
      const ordered =
        nearFirst && startLocation.trim()
          ? {
              ...itinerary,
              plan: orderStopsByProximity(
                { label: startLocation.trim() },
                itinerary.plan.map((d) => ({ ...d, label: d.place, coords: d.coords })),
              ).map((d, i) => ({ ...d, day: i + 1 })),
            }
          : itinerary;
      setResult(ordered as Itinerary);
      setActiveItinerary(ordered as Itinerary);
      if (source === "fallback") toast.info(t("offlinePlan"));
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setResult(null);
    setStep(1);
    setRange(undefined);
    setBudget("");
    setPicked([]);
    setTransportCost(null);
  };

  const exportCalendar = () => {
    if (!result) return;
    const dates = resultDates.length
      ? resultDates
      : result.plan.map((_, i) => toISODate(addDays(new Date(), i + 1)));
    downloadIcs(`explorejo-${result.days}-day-jordan-trip.ics`, itineraryToIcs(result, dates, lang));
    toast.success(t("calendarToast"));
  };

  if (loading) {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center gap-5 px-8 text-center">
        <div className="relative">
          <span className="absolute inset-0 animate-ping rounded-full bg-accent/30" />
          <span className="relative flex size-16 items-center justify-center rounded-full bg-accent-gradient text-accent-foreground">
            <Sparkles className="size-7" />
          </span>
        </div>
        <p className="text-base font-semibold">{t("generating")}</p>
        <Progress value={72} className="h-1.5 w-48" />
        <p className="flex items-center gap-2 text-xs text-muted-foreground">
          <Loader2 className="size-3 animate-spin" />
          {lang === "en"
            ? "Matching sites, drive times and costs…"
            : "نطابق المواقع وأوقات التنقل والتكاليف…"}
        </p>
      </div>
    );
  }

  if (result) {
    return (
      <div className="space-y-5 px-5 pt-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold">
              {result.days} {t("days")} · {totalBudgetValue || result.budgetPerDay * result.days} {t("jod")}{" "}
              {t("totalBudget")}
            </h1>
            {result.startDate && (
              <p className="flex items-center gap-1.5 text-xs font-medium text-accent">
                <CalendarDays className="size-3.5" />
                {formatDate(result.startDate, lang)}
                {result.endDate ? ` → ${formatDate(result.endDate, lang)}` : ""}
              </p>
            )}
            <p className="text-xs text-muted-foreground">
              {result.interests
                .map((id) => {
                  const preset = interests.find((i) => i.id === id);
                  return preset ? tr(preset.label) : id;
                })
                .join(" · ")}
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" className="rounded-full" onClick={() => void run()}>
              <Sparkles className="size-3.5" /> {t("regenerateSame")}
            </Button>
            <Button variant="ghost" size="sm" onClick={reset}>
              {t("regenerate")}
            </Button>
          </div>
        </div>

        <p className="text-sm text-muted-foreground">{tr(result.summary)}</p>

        <div className="glass-panel flex items-center justify-between rounded-2xl p-4">
          <div>
            <p className="text-xs text-muted-foreground">{t("totalEst")}</p>
            <p className="text-2xl font-bold text-gradient-accent">
              {result.total} {t("jod")}
            </p>
            <p className="text-[11px] text-muted-foreground">
              {t("perPerson")}
              {transportCost !== null ? ` · ${t("transportEstimate")}: ${transportCost} ${t("jod")}` : ""}
            </p>
            {totalBudgetValue > 0 && (
              <p
                className={`text-[11px] ${result.total + (transportCost ?? 0) > totalBudgetValue ? "text-destructive" : "text-accent"}`}
              >
                {result.total + (transportCost ?? 0) > totalBudgetValue ? t("budgetOver") : t("budgetFits")}
              </p>
            )}
          </div>
          <Button
            className="rounded-full"
            variant={isSaved ? "secondary" : "default"}
            onClick={() => {
              saveItinerary(result);
              toast.success(t("savedToast"));
            }}
          >
            {isSaved ? <BookmarkCheck className="size-4" /> : <BookmarkCheck className="size-4" />}
            {isSaved ? t("saved") : t("saveItinerary")}
          </Button>
        </div>

        <TripRoute
          start={{ label: startLocation.trim() || result.plan[0]?.place || "Amman" }}
          stops={result.plan.map((d) => ({ label: d.place, coords: d.coords }))}
          onCost={setTransportCost}
        />

        <ol className="relative space-y-4 ps-6">
          <span className="absolute inset-y-2 start-[9px] w-px bg-border" />
          {result.plan.map((d, idx) => {
            const iso = resultDates[idx];
            const w = forecast(d.place, d.coords, iso ? new Date(`${iso}T09:00:00`) : addDays(new Date(), idx + 1));
            return (
            <li
              key={d.day}
              className="animate-rise space-y-3 rounded-2xl border border-border bg-card p-4 shadow-elegant"
              style={{ animationDelay: `${idx * 80}ms` }}
            >
              <span className="absolute -start-0 ms-[-1.35rem] mt-1 flex size-5 items-center justify-center rounded-full bg-accent-gradient text-[10px] font-bold text-accent-foreground">
                {d.day}
              </span>
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  {iso && (
                    <p className="text-[11px] font-medium text-muted-foreground">{formatDate(iso, lang)}</p>
                  )}
                  <h2 className="text-sm font-semibold">{tr(d.title)}</h2>
                </div>
                <Badge variant="secondary" className="shrink-0">
                  {d.cost} {t("jod")}
                </Badge>
              </div>
              <div className="space-y-1 rounded-xl border border-accent/30 bg-accent/10 p-2.5 text-xs">
                <p className="font-semibold">
                  {w.emoji} {tr(w.label)} {w.tempC}°C · {d.place}
                </p>
                <p className="text-muted-foreground">{tr(w.advice)}</p>
              </div>
              <ul className="space-y-1.5">
                {d.items.map((it) => (
                  <li key={it.en} className="flex gap-2 text-xs text-muted-foreground">
                    <Check className="mt-0.5 size-3 shrink-0 text-primary" />
                    <span>{tr(it)}</span>
                  </li>
                ))}
              </ul>
              <DayPlaceVerification place={d.place} />
              <FoodStop food={d.food} rest={d.rest} place={d.place} />
              {d.coords ? (
                <MapPreview place={d.place} coords={d.coords} />
              ) : (
                <p className="rounded-xl border border-dashed border-amber-500/40 p-3 text-xs text-amber-700 dark:text-amber-300">
                  {t("placeNotVerified")}
                </p>
              )}
              <HotelCard place={d.place} tier={tierFor(result.budgetPerDay)} seed={idx} hotel={d.hotel} />
              <div className="flex flex-wrap gap-2">
                {d.coords ? (
                  <>
                    <MapsLink query={d.place} coords={d.coords} variant="default" size="sm" />
                    <MapsLink query={d.place} coords={d.coords} directions size="sm" />
                  </>
                ) : (
                  <MapsLink query={d.place} variant="default" size="sm" />
                )}
              </div>
              <p className="text-[11px] text-muted-foreground">
                {t("estCost")}: {d.cost} {t("jod")}
              </p>
            </li>
            );
          })}
        </ol>

        <Button size="lg" className="w-full rounded-full shadow-glow" onClick={exportCalendar}>
          <CalendarPlus className="size-4" /> {t("addToCalendar")}
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6 px-5 pt-5">
      <header className="space-y-1">
        <h1 className="text-2xl font-bold">{t("planTitle")}</h1>
        <p className="text-sm text-muted-foreground">{t("planSub")}</p>
      </header>

      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>
            {t("step")} {step} {t("of")} 4
          </span>
          <span>{Math.round((step / 4) * 100)}%</span>
        </div>
        <Progress value={(step / 4) * 100} className="h-1.5" />
      </div>

      {step === 1 && (
        <section className="animate-rise space-y-3">
          <h2 className="text-base font-semibold">{t("travelDates")}</h2>
          <p className="text-xs text-muted-foreground">{t("pickDates")}</p>
          <div className="flex justify-center rounded-2xl border border-border bg-card p-2">
            <Calendar
              mode="range"
              selected={range}
              onSelect={setRange}
              numberOfMonths={1}
              disabled={{ before: new Date() }}
              className="pointer-events-auto p-1"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {[3, 5, 7, 10].map((d) => (
              <button
                key={d}
                onClick={() => {
                  const from = range?.from ?? addDays(new Date(), 1);
                  setRange({ from, to: addDays(from, d - 1) });
                }}
                className={`rounded-full border px-3.5 py-1.5 text-xs transition-colors ${
                  dayCount === d ? "border-accent bg-secondary text-accent" : "border-border"
                }`}
              >
                {d} {t("days")}
              </button>
            ))}
            {range?.from && (
              <Button variant="ghost" size="sm" className="rounded-full text-xs" onClick={() => setRange(undefined)}>
                {t("clearDates")}
              </Button>
            )}
          </div>
          {dayCount > 0 && range?.from && (
            <div className="glass-panel space-y-2 rounded-2xl p-3 text-xs">
              <p className="font-semibold">
                {t("tripLength")}: {dayCount} {t("days")} · {formatDate(toISODate(range.from), lang)}
                {" → "}
                {formatDate(toISODate(addDays(range.from, dayCount - 1)), lang)}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {tripOutlook.map((w) => (
                  <span key={w.date} className="rounded-full border border-border px-2.5 py-1">
                    {w.emoji} {formatDate(w.date, lang)} · {w.tempC}°C
                  </span>
                ))}
              </div>
              <p className="text-muted-foreground">
                {t("weatherAware")} — {tr(tripOutlook[0]!.advice)}
              </p>
            </div>
          )}
        </section>
      )}

      {step === 2 && (
        <section className="animate-rise space-y-3">
          <h2 className="text-base font-semibold">{t("budgetQ")}</h2>
          <label className="block text-xs font-medium text-muted-foreground">{t("totalBudget")}</label>
          <Input
            type="number"
            min={10}
            inputMode="numeric"
            value={budget}
            onChange={(e) => setBudget(e.target.value)}
            placeholder="e.g. 500"
            className="h-12 rounded-2xl text-lg transition-shadow focus-visible:shadow-glow"
          />
          <p className="text-[11px] text-muted-foreground">
            {t("totalBudgetHint")}
            {perDayValue > 0 && ` · ~${perDayValue} ${t("jod")} / ${t("perDayEquivalent")}`}
          </p>
          <div className="flex flex-wrap gap-2">
            {[250, 500, 900, 1500].map((b) => (
              <button
                key={b}
                onClick={() => {
                  playSfx("toggle");
                  setBudget(String(b));
                }}
                className={`rounded-full border px-3.5 py-1.5 text-xs transition-colors ${
                  budget === String(b) ? "border-accent bg-secondary text-accent" : "border-border"
                }`}
              >
                {b} {t("jod")}
              </button>
            ))}
          </div>

          <div className="space-y-2 rounded-2xl border border-border bg-card p-3">
            <label className="block text-xs font-medium text-muted-foreground">
              {t("startingLocation")}
            </label>
            <Input
              value={startLocation}
              onChange={(e) => setStartLocation(e.target.value)}
              placeholder={t("startingLocationPlaceholder")}
              className="h-11 rounded-full transition-shadow focus-visible:shadow-glow"
            />
            <p className="text-[11px] text-muted-foreground">{t("startingLocationHint")}</p>

            <div className="grid grid-cols-2 gap-2 pt-1">
              {([true, false] as const).map((near) => (
                <button
                  key={String(near)}
                  onClick={() => {
                    playSfx("toggle");
                    setNearFirst(near);
                  }}
                  className={`rounded-2xl border p-3 text-start text-xs transition-all active:scale-[0.98] ${
                    nearFirst === near ? "border-accent bg-secondary text-accent shadow-glow" : "border-border"
                  }`}
                >
                  {near ? t("proximityFirst") : t("proximityFurther")}
                </button>
              ))}
            </div>
            <p className="text-[11px] text-muted-foreground">{t("proximityHint")}</p>
          </div>
        </section>
      )}

      {step === 3 && (
        <section className="animate-rise space-y-3">
          <h2 className="text-base font-semibold">{t("interestsQ")}</h2>
          <div className="grid grid-cols-2 gap-3">
            {interests.map((i) => {
              const Icon = icons[i.icon];
              const on = picked.includes(i.id);
              return (
                <button
                  key={i.id}
                  onClick={() =>
                    setPicked((p) => (on ? p.filter((x) => x !== i.id) : [...p, i.id]))
                  }
                  className={`flex items-center gap-2.5 rounded-2xl border p-4 text-start transition-all ${
                    on ? "border-accent bg-secondary shadow-glow" : "border-border bg-card"
                  }`}
                >
                  <Icon className={`size-5 ${on ? "text-accent" : "text-muted-foreground"}`} />
                  <span className="text-xs font-medium">{tr(i.label)}</span>
                </button>
              );
            })}
          </div>
          <div className="space-y-2">
            <label className="block text-xs font-medium text-muted-foreground">{t("addInterest")}</label>
            <div className="flex gap-2">
              <Input
                value={custom}
                onChange={(e) => setCustom(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    const v = custom.trim();
                    if (v && !picked.includes(v)) setPicked((p) => [...p, v]);
                    setCustom("");
                  }
                }}
                placeholder={lang === "en" ? "Photography, diving, birdwatching…" : "التصوير، الغطس، مراقبة الطيور…"}
                className="h-10 rounded-full"
              />
              <Button
                type="button"
                className="rounded-full"
                onClick={() => {
                  const v = custom.trim();
                  if (v && !picked.includes(v)) setPicked((p) => [...p, v]);
                  setCustom("");
                }}
              >
                {t("add")}
              </Button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {picked
                .filter((id) => !interests.some((i) => i.id === id))
                .map((id) => (
                  <button
                    key={id}
                    onClick={() => setPicked((p) => p.filter((x) => x !== id))}
                    className="rounded-full border border-accent bg-secondary px-3 py-1 text-[11px] text-accent"
                  >
                    {id} ✕
                  </button>
                ))}
            </div>
          </div>
        </section>
      )}

      {step === 4 && (
        <section className="animate-rise space-y-4">
          <h2 className="text-base font-semibold">{t("reviewQ")}</h2>
          <div className="glass-panel space-y-2 rounded-2xl p-4 text-sm">
            <p>
              {dayCount} {t("days")} · {totalBudgetValue} {t("jod")} {t("totalBudget")}
              {perDayValue > 0 ? ` (~${perDayValue} ${t("jod")} / ${t("perDayEquivalent")})` : ""}
            </p>
            {startLocation.trim() && (
              <p className="text-xs text-muted-foreground">
                {t("startingLocation")}: {startLocation.trim()} ·{" "}
                {nearFirst ? t("proximityFirst") : t("proximityFurther")}
              </p>
            )}
            {range?.from && (
              <p className="text-xs text-muted-foreground">
                {formatDate(toISODate(range.from), lang)} →{" "}
                {formatDate(toISODate(addDays(range.from, dayCount - 1)), lang)}
              </p>
            )}
            <div className="flex flex-wrap gap-1.5">
              {picked.map((id) => {
                const preset = interests.find((i) => i.id === id);
                return (
                  <Badge key={id} variant="secondary">
                    {preset ? tr(preset.label) : id}
                  </Badge>
                );
              })}
            </div>
          </div>
          <Button size="lg" className="w-full rounded-full shadow-glow" onClick={() => void run()}>
            <Sparkles className="size-4" /> {t("generate")}
          </Button>
        </section>
      )}

      <div className="flex items-center justify-between gap-3">
        <Button
          variant="outline"
          className="rounded-full"
          disabled={step === 1}
          onClick={() => setStep((s) => s - 1)}
        >
          <ChevronLeft className="size-4" /> {t("back")}
        </Button>
        {step < 4 && (
          <Button className="rounded-full" disabled={!canNext} onClick={() => setStep((s) => s + 1)}>
            {t("next")} <ChevronRight className="size-4" />
          </Button>
        )}
      </div>
    </div>
  );
}