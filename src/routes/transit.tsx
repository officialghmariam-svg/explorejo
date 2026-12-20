import { createFileRoute } from "@tanstack/react-router";
import {
  ArrowRightLeft,
  Bus,
  BusFront,
  Car,
  CarTaxiFront,
  Clock,
  Coins,
  ExternalLink,
  Footprints,
  Lightbulb,
  Loader2,
  Search,
  Smartphone,
  Sparkles,
  TramFront,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useApp } from "@/lib/app-state";
import { resolvePlace, searchPlaces } from "@/lib/jordan-places";
import { transitAdvice } from "@/lib/ai.functions";
import type { TransitAdvice, TransitMode, TransitOption } from "@/lib/ai-types";
import { getActiveUiLang } from "@/lib/languages";
import { mapsUrl, planTransit, popularRoutes, type TransitPlan } from "@/lib/transit-engine";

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
        {tr(plan.fromLabel)} → {tr(plan.toLabel)} · {t("distance")}: {plan.km} {t("km")} ·{" "}
        {legs.length} {t("legs")}
      </p>

      {legs.map((l, i) => (
        <div key={i} className="rounded-2xl border border-border bg-card p-4 shadow-elegant">
          <div className="flex items-center justify-between gap-2">
            <span className="flex min-w-0 items-center gap-2 text-sm font-semibold">
              <Bus className="size-4 shrink-0 text-accent" />{" "}
              <span className="truncate">{l.operator}</span>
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

const MODE_ICON: Record<TransitMode, LucideIcon> = {
  walk: Footprints,
  service: Car,
  bus: Bus,
  brt: TramFront,
  coaster: BusFront,
  coach: BusFront,
  taxi: CarTaxiFront,
  ride_hailing: Smartphone,
};

const MODE_LABEL: Record<TransitMode, { en: string; ar: string }> = {
  walk: { en: "Walk", ar: "مشي" },
  service: { en: "Serveece", ar: "سرفيس" },
  bus: { en: "Bus", ar: "باص" },
  brt: { en: "BRT", ar: "الباص السريع" },
  coaster: { en: "Coaster", ar: "كوستر" },
  coach: { en: "Coach", ar: "باص سفريات" },
  taxi: { en: "Taxi", ar: "تكسي" },
  ride_hailing: { en: "Careem / Uber", ar: "كريم / أوبر" },
};

const KIND_LABEL: Record<TransitOption["kind"], { en: string; ar: string }> = {
  cheapest: { en: "Cheapest", ar: "الأرخص" },
  fastest: { en: "Fastest", ar: "الأسرع" },
  easiest: { en: "Easiest", ar: "الأسهل" },
};

const fareText = (min: number, max: number) =>
  max > min ? `${min.toFixed(2)}–${max.toFixed(2)}` : min.toFixed(2);

function OptionCard({ option, index }: { option: TransitOption; index: number }) {
  const { t, tr } = useApp();
  return (
    <div className="animate-rise space-y-3 rounded-2xl border border-border bg-card p-4 shadow-elegant">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0 space-y-1">
          <Badge variant={index === 0 ? "default" : "secondary"} className="rounded-full">
            {tr(KIND_LABEL[option.kind])}
          </Badge>
          <p className="text-sm font-semibold">{option.title}</p>
        </div>
        <div className="flex shrink-0 gap-3 text-xs">
          <span className="flex items-center gap-1">
            <Coins className="size-3.5 text-accent" /> {fareText(option.fareMin, option.fareMax)}{" "}
            {t("jod")}
          </span>
          <span className="flex items-center gap-1">
            <Clock className="size-3.5 text-accent" /> {option.minutes} {t("min")}
          </span>
        </div>
      </div>

      <ol className="relative space-y-3 border-s border-dashed border-border ps-4">
        {option.steps.map((st, i) => {
          const Icon = MODE_ICON[st.mode];
          return (
            <li key={i} className="relative">
              <span className="absolute -start-[27px] top-0 flex size-5 items-center justify-center rounded-full bg-secondary text-accent ring-2 ring-card">
                <Icon className="size-3" />
              </span>
              <p className="text-[11px] font-medium text-accent">{tr(MODE_LABEL[st.mode])}</p>
              <p className="text-sm font-semibold leading-snug">{st.name}</p>
              {(st.board || st.alight) && (
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {st.board}
                  {st.board && st.alight ? " ← " : ""}
                  {st.alight}
                </p>
              )}
              {st.how && (
                <p className="mt-1.5 rounded-lg bg-secondary/50 px-2.5 py-1.5 text-xs leading-relaxed">
                  {st.how}
                </p>
              )}
              <p className="mt-1 text-[11px] text-muted-foreground">
                {st.fareMax > 0
                  ? `${fareText(st.fareMin, st.fareMax)} ${t("jod")}`
                  : tr({ en: "Free", ar: "ببلاش" })}{" "}
                · {st.minutes} {t("min")}
              </p>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function AdviceView({ advice, from, to }: { advice: TransitAdvice; from: string; to: string }) {
  const { tr } = useApp();
  return (
    <div className="space-y-4">
      <div className="animate-rise relative overflow-hidden rounded-2xl border border-accent/40 bg-card p-4 shadow-elegant">
        <div className="absolute inset-0 bg-accent/5" />
        <div className="relative space-y-1.5">
          <p className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-widest text-accent">
            <Sparkles className="size-3.5" /> {tr({ en: "Your route", ar: "طريقك" })}
          </p>
          <p className="whitespace-pre-line text-sm leading-relaxed">{advice.summary}</p>
        </div>
      </div>

      {advice.options.map((o, i) => (
        <OptionCard key={i} option={o} index={i} />
      ))}

      {advice.tips.length > 0 && (
        <div className="space-y-2 rounded-2xl border border-border bg-card p-4">
          <p className="flex items-center gap-1.5 text-sm font-semibold">
            <Lightbulb className="size-4 text-accent" /> {tr({ en: "Tips", ar: "نصايح" })}
          </p>
          <ul className="list-disc space-y-1 ps-5 text-xs leading-relaxed text-muted-foreground">
            {advice.tips.map((tip, i) => (
              <li key={i}>{tip}</li>
            ))}
          </ul>
        </div>
      )}

      {advice.confidence !== "high" && (
        <p className="rounded-xl border border-border bg-secondary/40 p-3 text-[11px] text-muted-foreground">
          {tr({
            en: "Serveece routes change sometimes — confirm with the driver or at the terminal before you ride.",
            ar: "خطوط السرفيس بتتغير أحياناً — تأكد من السائق أو بالمجمع قبل ما تركب.",
          })}
        </p>
      )}

      <Button asChild variant="outline" className="w-full rounded-full">
        <a href={mapsUrl(from, to)} target="_blank" rel="noopener noreferrer">
          <ExternalLink className="size-4" />{" "}
          {tr({ en: "Open in Google Maps", ar: "افتح بخرائط Google" })}
        </a>
      </Button>
    </div>
  );
}

function Transit() {
  const { t, tr, lang, recordSearch } = useApp();
  const [from, setFrom] = useState(popularRoutes[0].from);
  const [to, setTo] = useState(popularRoutes[0].to);
  const [asked, setAsked] = useState<{ from: string; to: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [advice, setAdvice] = useState<TransitAdvice | null>(null);
  const [fallback, setFallback] = useState<TransitPlan | null>(null);
  const resultsRef = useRef<HTMLDivElement>(null);
  const placeName = (q: string) => resolvePlace(q)?.name[lang] ?? q;

  // On phones the answer sits below the form: bring it into view once it's ready.
  useEffect(() => {
    if (!asked || !resultsRef.current || window.matchMedia("(min-width: 1024px)").matches) return;
    resultsRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [asked, loading]);

  const search = async (a = from, b = to) => {
    const fa = a.trim();
    const fb = b.trim();
    if (fa.length < 2 || fb.length < 2 || loading) return;
    setFrom(fa);
    setTo(fb);
    setAsked({ from: fa, to: fb });
    recordSearch(`${fa} → ${fb}`, "transit");
    setLoading(true);
    setAdvice(null);
    setFallback(null);
    try {
      const res = await transitAdvice({
        data: { from: fa, to: fb, lang, uiLang: getActiveUiLang() },
      });
      if (!res.options.length && !res.summary) throw new Error("empty");
      setAdvice(res);
    } catch {
      setFallback(planTransit(fa, fb));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 px-5 pt-5 lg:grid lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)] lg:items-start lg:gap-8 lg:space-y-0">
      <div className="space-y-5">
        <header className="space-y-1">
          <h1 className="text-2xl font-bold">{t("transitTitle")}</h1>
          <p className="text-sm text-muted-foreground">
            {tr({
              en: "Type any two places in Jordan — we'll tell you which serveece, bus or coaster to take.",
              ar: "اكتب أي مكانين بالأردن — وبنحكيلك شو تركب: سرفيس، باص أو كوستر.",
            })}
          </p>
        </header>

        <form
          className="glass-panel space-y-3 rounded-2xl p-4"
          onSubmit={(e) => {
            e.preventDefault();
            void search();
          }}
        >
          <PlaceInput
            label={t("from")}
            value={from}
            onChange={setFrom}
            placeholder={t("searchStops")}
          />
          <div className="flex justify-center">
            <Button
              type="button"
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
          <Button type="submit" className="w-full rounded-full" disabled={loading}>
            {loading ? <Loader2 className="size-4 animate-spin" /> : <Search className="size-4" />}{" "}
            {t("findRoute")}
          </Button>
        </form>

        <section className="space-y-2">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
            {t("routes")}
          </h2>
          {popularRoutes.map((r) => (
            <button
              key={`${r.from}-${r.to}`}
              onClick={() => void search(r.from, r.to)}
              className="flex w-full items-center justify-between gap-2 rounded-2xl border border-border bg-card p-3 text-start text-xs transition-colors hover:border-accent"
            >
              <span className="min-w-0 truncate">
                {placeName(r.from)} → {placeName(r.to)}
              </span>
              <Bus className="size-4 shrink-0 text-accent" />
            </button>
          ))}
        </section>
      </div>

      <div ref={resultsRef} className="scroll-mt-20 space-y-4">
        {loading ? (
          <div className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4 text-sm text-muted-foreground">
            <Loader2 className="size-4 animate-spin text-accent" />
            {tr({ en: "Finding the best way there…", ar: "بدوّرلك على أحسن طريق…" })}
          </div>
        ) : advice && asked ? (
          <>
            <p className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-3 text-xs leading-6 text-muted-foreground">
              {t("transitAdviceEstimated")}
            </p>
            <AdviceView advice={advice} from={asked.from} to={asked.to} />
          </>
        ) : asked ? (
          <div className="space-y-3">
            <p className="rounded-2xl border border-border bg-card p-4 text-sm text-muted-foreground">
              {tr({
                en: "The smart route assistant isn't available right now. Here is a rough estimate and a Google Maps link.",
                ar: "مساعد الطرق الذكي مش متاح هلأ. هاي تقديرات تقريبية ورابط خرائط Google.",
              })}
            </p>
            {fallback?.resolved ? (
              <Legs plan={fallback} />
            ) : (
              <Button asChild variant="outline" className="w-full rounded-full">
                <a href={mapsUrl(asked.from, asked.to)} target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="size-4" /> {t("openInMaps")}
                </a>
              </Button>
            )}
          </div>
        ) : (
          <p className="rounded-2xl border border-border bg-card p-4 text-sm text-muted-foreground">
            {tr({
              en: "Example: from Downtown Amman to Petra, or from the airport to your hotel.",
              ar: "مثلاً: من وسط البلد للبتراء، أو من المطار لفندقك.",
            })}
          </p>
        )}
      </div>
    </div>
  );
}
