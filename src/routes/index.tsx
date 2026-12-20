import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowRight, Compass, Mountain, Sparkles, Star, Trees, UtensilsCrossed } from "lucide-react";

import { SafetyCard } from "@/components/SafetyCard";
import { DailyFactCard } from "@/components/DailyFactCard";
import { TravelerStories } from "@/components/feedback/TravelerStories";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import hero from "@/assets/hero-wadirum.jpg";
import petra from "@/assets/petra.jpg";
import ajloun from "@/assets/ajloun.jpg";
import romanTheater from "@/assets/roman-theater.jpg";
import wadirumBridge from "@/assets/wadirum-bridge.jpg";
import { useApp } from "@/lib/app-state";
import { landmarks } from "@/lib/jordan-data";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ExploreJO — Discover Jordan Like Never Before" },
      { name: "description", content: "Discover Jordan through trip planning, verified places, smart landmark scanning and local travel guidance." },
      { property: "og:title", content: "ExploreJO — Discover Jordan Like Never Before" },
      { property: "og:description", content: "Discover Jordan through thoughtful trip planning and local experiences." },
      { property: "og:url", content: "/" },
    ],
    links: [{ rel: "canonical", href: "/" }],
  }),
  component: Index,
});

const discoveries = [
  { title: { en: "History & Heritage", ar: "التاريخ والتراث" }, subtitle: { en: "Walk through stories carved in stone", ar: "امشِ بين حكايات محفورة بالحجر" }, image: petra, icon: Compass, size: "row-span-2 min-h-[340px]" },
  { title: { en: "Nature & Adventure", ar: "الطبيعة والمغامرة" }, subtitle: { en: "Find your next outdoor escape", ar: "اكتشف مغامرتك القادمة بالطبيعة" }, image: ajloun, icon: Trees, size: "min-h-[164px]" },
  { title: { en: "Local Food & Culture", ar: "الأكل والثقافة المحلية" }, subtitle: { en: "Taste the spirit of Jordan", ar: "تذوّق روح الأردن" }, image: romanTheater, icon: UtensilsCrossed, size: "min-h-[164px]" },
  { title: { en: "Desert Wonders", ar: "عجائب الصحراء" }, subtitle: { en: "A different kind of quiet", ar: "هدوء وتجربة من نوع مختلف" }, image: wadirumBridge, icon: Mountain, size: "col-span-2 min-h-[190px]" },
];

function Index() {
  const { t, tr } = useApp();

  return (
    <div className="space-y-10 pb-6">
      <section className="hero-stage relative isolate min-h-[min(78svh,760px)] overflow-hidden rounded-b-[2rem] md:min-h-[620px] md:rounded-3xl">
        <img src={hero} alt="Wadi Rum desert at dusk in Jordan" width={1400} height={1200} fetchPriority="high" className="hero-image absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#071c17] via-[#071c17]/55 to-black/10" />
        <div className="absolute inset-x-0 bottom-0 mx-auto max-w-5xl space-y-4 px-5 pb-9 md:px-10 md:pb-14">
          <Badge className="border border-white/20 bg-white/10 text-white shadow-lg backdrop-blur-md">
            <Sparkles className="me-1 size-3.5" /> {t("heroKicker")}
          </Badge>
          <h1 className="max-w-3xl text-4xl font-bold leading-[1.12] tracking-tight text-white drop-shadow-lg md:text-6xl">{t("heroTitle")}</h1>
          <p className="max-w-xl text-sm leading-7 text-white/80 md:text-base">{t("heroBody")}</p>
          <div className="flex flex-wrap gap-3 pt-1">
            <Button asChild size="lg" className="rounded-full bg-accent-gradient px-6 text-accent-foreground shadow-glow transition-transform hover:-translate-y-1">
              <Link to="/planner">{t("ctaPlanTrip")} <ArrowRight className="size-4" /></Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="rounded-full border-white/35 bg-white/10 px-6 text-white backdrop-blur-md hover:bg-white/20 hover:text-white">
              <Link to="/scan">{t("ctaScan")}</Link>
            </Button>
          </div>
          <p className="text-[11px] font-medium tracking-[0.2em] text-white/55">PETRA · WADI RUM · JERASH · AJLOUN · AQABA</p>
        </div>
        <div className="hero-orb pointer-events-none absolute end-[8%] top-[18%] hidden size-40 rounded-full border border-white/20 md:block" />
      </section>

      <section className="space-y-4 px-5" aria-labelledby="discover-jordan-heading">
        <div className="flex items-end justify-between gap-3">
          <div className="space-y-1">
            <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-accent">EXPLOREJO / DISCOVER</p>
            <h2 id="discover-jordan-heading" className="text-2xl font-bold md:text-3xl">{tr({ en: "Discover Jordan", ar: "اكتشف الأردن" })}</h2>
            <p className="text-xs leading-6 text-muted-foreground md:text-sm">{tr({ en: "Choose a feeling. We’ll help you find the place.", ar: "اختَر التجربة، وإحنا بنساعدك تلاقي المكان." })}</p>
          </div>
          <Link to="/explore" className="hidden shrink-0 items-center gap-1 text-xs font-semibold text-accent transition-colors hover:text-foreground sm:inline-flex">
            {tr({ en: "Explore places", ar: "استكشف الأماكن" })} <ArrowRight className="size-3.5" />
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-3 md:gap-4">
          {discoveries.map(({ title, subtitle, image, icon: Icon, size }, i) => (
            <Link key={title.en} to="/explore" className={"perspective-card group relative overflow-hidden rounded-2xl border border-white/10 shadow-elegant " + size} style={{ animationDelay: String(i * 70) + "ms" }}>
              <div className="card-3d absolute inset-0">
                <img src={image} alt={tr(title)} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 space-y-1.5 p-3.5 md:p-5">
                  <span className="mb-1 inline-flex size-8 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white backdrop-blur-md"><Icon className="size-4" /></span>
                  <h3 className="text-sm font-bold text-white md:text-lg">{tr(title)}</h3>
                  <p className="text-[10px] leading-relaxed text-white/75 md:text-xs">{tr(subtitle)}</p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <SafetyCard />
      <DailyFactCard />
      <TravelerStories />

      <section className="space-y-4" aria-labelledby="trending-heading">
        <div className="flex items-end justify-between gap-3 px-5">
          <div><p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-accent">PLACES TO REMEMBER</p><h2 id="trending-heading" className="text-xl font-bold">{t("trending")}</h2></div>
          <Link to="/scan" className="inline-flex items-center gap-1 text-xs font-semibold text-accent">{tr({ en: "Explore with Smart Scan", ar: "اكتشف بالمسح الذكي" })} <ArrowRight className="size-3.5" /></Link>
        </div>
        <div className="no-scrollbar flex gap-3 overflow-x-auto px-5 pb-3">
          {landmarks.map((l) => (
            <Link key={l.id} to="/scan" className="perspective-card group relative w-60 shrink-0 overflow-hidden rounded-2xl border border-border shadow-elegant">
              <div className="card-3d relative">
                <img src={l.image} alt={l.name.en + " — " + l.site.en} loading="lazy" width={800} height={1000} onError={(e) => { const img = e.currentTarget; if (l.imageFallback && img.src !== l.imageFallback) img.src = l.imageFallback; }} className="h-72 w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent" />
                <div className="absolute inset-x-3 bottom-3"><p className="text-sm font-semibold text-white">{tr(l.name)}</p><p className="text-[11px] text-white/70">{tr(l.site)}</p><span className="mt-1 inline-flex items-center gap-1 text-[11px] text-amber-300"><Star className="size-3 fill-current" /> {l.confidence.toFixed(1)}% {t("confidence")}</span></div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="px-5">
        <div className="brand-panel relative isolate overflow-hidden rounded-3xl border border-border p-6 shadow-elegant md:p-8">
          <div className="absolute inset-0 -z-10 bg-hero-gradient opacity-95" />
          <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-accent">EXPLOREJO</p>
          <p className="mt-2 text-xl font-bold text-white md:text-2xl">{t("brandTagline")}</p>
          <p className="mt-2 text-xs text-white/65">Petra · Wadi Rum · Dead Sea · Jerash · Aqaba · Amman Citadel</p>
        </div>
      </section>
    </div>
  );
}
