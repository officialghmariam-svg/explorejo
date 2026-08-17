import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowRight, Bus, CalendarRange, ScanLine, Sparkles, Star, Store } from "lucide-react";

import { SafetyCard } from "@/components/SafetyCard";
import { DailyFactCard } from "@/components/DailyFactCard";
import { TravelerStories } from "@/components/feedback/TravelerStories";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import hero from "@/assets/hero-wadirum.jpg";
import { useApp } from "@/lib/app-state";
import { landmarks } from "@/lib/jordan-data";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ExploreJO — Discover Jordan Like Never Before" },
      {
        name: "description",
        content:
          "Plan Jordan trips with AI, scan landmarks for instant history, find bus routes and chat with a local guide in Arabic or English.",
      },
      { property: "og:title", content: "ExploreJO — Discover Jordan Like Never Before" },
      {
        property: "og:description",
        content: "Plan Jordan trips with AI, scan landmarks for instant history, find bus routes and chat with a local guide in Arabic or English.",
      },
      { property: "og:url", content: "/" },
    ],
    links: [{ rel: "canonical", href: "/" }],
  }),
  component: Index,
});

const actions = [
  { to: "/planner", icon: CalendarRange, label: { en: "AI Trip Planner", ar: "مخطط الرحلات" } },
  { to: "/scan", icon: ScanLine, label: { en: "Vision Scan", ar: "المسح البصري" } },
  { to: "/transit", icon: Bus, label: { en: "Bus & Transit", ar: "الباصات والتنقل" } },
  { to: "/explore", icon: Store, label: { en: "Local Crafts", ar: "الحرف المحلية" } },
  { to: "/assistant", icon: Sparkles, label: { en: "AI Assistant", ar: "المساعد الذكي" } },
];

function Index() {
  const { t, tr } = useApp();

  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden">
        <img
          src={hero}
          alt="Wadi Rum desert at dusk in Jordan"
          width={1400}
          height={1200}
          className="h-[62vh] min-h-[380px] w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/70 to-background/10" />
        <div className="absolute inset-x-0 bottom-0 space-y-4 px-5 pb-6">
          <Badge className="bg-accent-gradient text-accent-foreground">{t("heroKicker")}</Badge>
          <h1 className="text-3xl font-bold leading-tight tracking-tight">{t("heroTitle")}</h1>
          <p className="text-sm text-muted-foreground">{t("heroBody")}</p>
          <div className="flex flex-wrap gap-2">
            <Button asChild size="lg" className="rounded-full">
              <Link to="/planner">
                {t("ctaPlanTrip")} <ArrowRight className="size-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="rounded-full">
              <Link to="/scan">{t("ctaScan")}</Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="px-5">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
          {t("quickActions")}
        </h2>
        <div className="grid grid-cols-2 gap-3">
          {actions.map(({ to, icon: Icon, label }, i) => (
            <Link
              key={to}
              to={to}
              className={`glass-panel group flex animate-rise flex-col gap-3 rounded-2xl p-4 transition-colors hover:border-accent ${
                i === 4 ? "col-span-2" : ""
              }`}
              style={{ animationDelay: `${i * 60}ms` }}
            >
              <span className="flex size-10 items-center justify-center rounded-xl bg-secondary text-accent">
                <Icon className="size-5" />
              </span>
              <span className="text-sm font-semibold">{tr(label)}</span>
            </Link>
          ))}
        </div>
      </section>

      <SafetyCard />

      <DailyFactCard />

      <TravelerStories />

      <section className="space-y-3">
        <h2 className="px-5 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
          {t("trending")}
        </h2>
        <div className="no-scrollbar flex gap-3 overflow-x-auto px-5 pb-2">
          {landmarks.map((l) => (
            <Link
              key={l.id}
              to="/scan"
              className="relative w-56 shrink-0 overflow-hidden rounded-2xl border border-border shadow-elegant"
            >
              <img
                src={l.image}
                alt={`${l.name.en} — ${l.site.en}`}
                loading="lazy"
                width={800}
                height={1000}
                onError={(e) => {
                  const img = e.currentTarget;
                  if (l.imageFallback && img.src !== l.imageFallback) img.src = l.imageFallback;
                }}
                className="h-64 w-full object-cover transition-transform duration-500 hover:scale-105"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
              <div className="absolute inset-x-3 bottom-3">
                <p className="text-sm font-semibold text-white">{tr(l.name)}</p>
                <p className="text-[11px] text-white/70">{tr(l.site)}</p>
                <span className="mt-1 inline-flex items-center gap-1 text-[11px] text-accent">
                  <Star className="size-3 fill-current" /> {l.confidence.toFixed(1)}% {t("confidence")}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="px-5">
        <div className="bedouin-pattern relative overflow-hidden rounded-2xl border border-border p-5">
          <div className="absolute inset-0 bg-hero-gradient opacity-90" />
          <div className="relative space-y-2">
            <p className="text-xs uppercase tracking-widest text-accent">ExploreJO</p>
            <p className="text-lg font-semibold">{t("brandTagline")}</p>
            <p className="text-xs text-muted-foreground">
              Petra · Wadi Rum · Dead Sea · Jerash · Aqaba · Amman Citadel
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}