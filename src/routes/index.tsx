import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowRight, ArrowUpLeft, Compass, MapPin, Mountain, ScanLine, Sparkles, Star, Trees, UtensilsCrossed } from "lucide-react";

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
  { titleKey: "historyHeritage", subtitleKey: "discoveryHistorySubtitle", image: petra, icon: Compass, size: "home-discovery-featured" },
  { titleKey: "natureAdventure", subtitleKey: "discoveryNatureSubtitle", image: ajloun, icon: Trees, size: "home-discovery-tall" },
  { titleKey: "localFoodCulture", subtitleKey: "discoveryFoodSubtitle", image: romanTheater, icon: UtensilsCrossed, size: "home-discovery-tall" },
  { titleKey: "desertWonders", subtitleKey: "discoveryDesertSubtitle", image: wadirumBridge, icon: Mountain, size: "home-discovery-wide" },
] as const;

function Index() {
  const { t, tr } = useApp();

  return (
    <div className="explore-home space-y-12 pb-8 md:space-y-16">
      <section className="home-hero relative isolate overflow-hidden" aria-labelledby="home-hero-title">
        <img src={hero} alt="Wadi Rum desert at dusk in Jordan" width={1400} height={1200} fetchPriority="high" className="home-hero-image absolute inset-0 h-full w-full object-cover" />
        <div className="home-hero-shade absolute inset-0" />
        <div className="home-hero-content relative z-10 flex min-h-[min(78svh,720px)] flex-col justify-end px-5 pb-8 pt-24 md:min-h-[650px] md:px-10 md:pb-12">
          <div className="mb-auto flex items-center justify-between gap-3 pt-3">
            <Badge className="home-kicker border border-white/20 bg-white/10 px-3 py-1.5 text-white backdrop-blur-xl">
              <Sparkles className="me-1.5 size-3.5" /> {t("heroKicker")}
            </Badge>
            <span className="hidden items-center gap-2 text-[10px] font-semibold tracking-[0.22em] text-white/70 sm:inline-flex">
              <span className="size-1.5 rounded-full bg-[#d9b879]" /> JORDAN / 2026
            </span>
          </div>

          <div className="max-w-3xl space-y-5">
            <p className="home-overline flex items-center gap-2 text-xs font-semibold tracking-[0.2em] text-[#e8c98e]">
              <span className="h-px w-8 bg-[#e8c98e]" /> {tr({ en: "A COUNTRY FULL OF STORIES", ar: "أَرْضٌ تَحْمِلُ حِكَايَاتٍ لَا تُنْسَى" })}
            </p>
            <h1 id="home-hero-title" className="max-w-3xl text-4xl font-semibold leading-[1.12] tracking-tight text-white md:text-6xl">
              {t("heroTitle")}
            </h1>
            <p className="max-w-xl text-sm leading-7 text-white/80 md:text-base">{t("heroBody")}</p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Button asChild size="lg" className="home-primary-button h-12 rounded-full px-6 text-sm font-semibold">
                <Link to="/planner">{t("ctaPlanTrip")} <ArrowRight className="ms-2 size-4" /></Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="home-secondary-button h-12 rounded-full px-6 text-sm font-semibold">
                <Link to="/scan"><ScanLine className="me-2 size-4" />{t("ctaScan")}</Link>
              </Button>
            </div>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-white/20 pt-5 text-[10px] font-medium tracking-[0.13em] text-white/65 md:text-[11px]">
              <span className="inline-flex items-center gap-1.5"><MapPin className="size-3.5 text-[#e8c98e]" /> PETRA</span>
              <span>WADI RUM</span><span>JERASH</span><span>AJLOUN</span><span>DEAD SEA</span>
            </div>
          </div>
        </div>
        <div className="home-hero-index pointer-events-none absolute bottom-7 end-5 z-10 hidden select-none text-[10px] font-medium tracking-[0.3em] text-white/50 lg:block">01 — EXPLORE</div>
      </section>

      <section className="home-section space-y-5 px-5" aria-labelledby="discover-jordan-heading">
        <div className="home-section-heading flex items-end justify-between gap-4">
          <div className="max-w-2xl space-y-2">
            <p className="home-section-label">{tr({ en: "THE MANY SIDES OF JORDAN", ar: "وُجُوهُ الْأُرْدُنِّ الْمُتَعَدِّدَة" })}</p>
            <h2 id="discover-jordan-heading" className="text-3xl font-semibold tracking-tight md:text-4xl">{t("discoverJordan")}</h2>
            <p className="max-w-xl text-sm leading-7 text-muted-foreground">{t("discoveryIntro")}</p>
          </div>
          <Link to="/explore" className="home-text-link hidden shrink-0 items-center gap-2 pb-1 text-sm font-semibold sm:inline-flex">
            {t("exploreTitle")} <ArrowUpLeft className="size-4" />
          </Link>
        </div>
        <div className="home-discovery-grid">
          {discoveries.map(({ titleKey, subtitleKey, image, icon: Icon, size }, i) => (
            <Link key={titleKey} to="/explore" className={"home-discovery-card group relative isolate overflow-hidden " + size} style={{ animationDelay: String(i * 70) + "ms" }}>
              <img src={image} alt={t(titleKey)} loading="lazy" className="home-discovery-image absolute inset-0 h-full w-full object-cover" />
              <div className="home-discovery-shade pointer-events-none absolute inset-0" />
              <div className="home-discovery-copy pointer-events-none absolute inset-x-0 bottom-0 z-10 space-y-2 p-4 md:p-6">
                <span className="home-discovery-icon inline-flex size-9 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white backdrop-blur-md"><Icon className="size-4" /></span>
                <h3 className="text-base font-semibold text-white md:text-xl">{t(titleKey)}</h3>
                <p className="max-w-sm text-xs leading-relaxed text-white/75 md:text-sm">{t(subtitleKey)}</p>
              </div>
              <span className="home-card-arrow pointer-events-none absolute end-4 top-4 z-10 grid size-9 place-items-center rounded-full border border-white/25 bg-black/15 text-white backdrop-blur-md"><ArrowUpLeft className="size-4" /></span>
            </Link>
          ))}
        </div>
        <Link to="/explore" className="home-mobile-link inline-flex items-center gap-2 text-sm font-semibold sm:hidden">
          {t("exploreTitle")} <ArrowRight className="size-4" />
        </Link>
      </section>

      <section className="home-manifesto mx-5 overflow-hidden rounded-3xl px-5 py-8 md:px-10 md:py-12" aria-label="ExploreJO promise">
        <div className="relative z-10 max-w-4xl">
          <p className="home-section-label mb-4">{tr({ en: "MORE THAN A DESTINATION", ar: "أَكْثَرُ مِنْ مُجَرَّدِ وِجْهَة" })}</p>
          <p className="text-2xl font-semibold leading-snug tracking-tight text-white md:text-4xl">{t("brandTagline")}</p>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-white/65">{tr({ en: "Find the places, stories and local details that make every journey your own.", ar: "اكتشف الأماكن والحكايات والتفاصيل المحلية التي تجعل كل رحلة تحمل بصمتك." })}</p>
        </div>
        <div className="home-manifesto-mark pointer-events-none absolute -bottom-16 end-0 select-none" aria-hidden="true">J</div>
      </section>

      <div className="home-feature-stack space-y-12 md:space-y-16">
        <SafetyCard />
        <DailyFactCard />
        <TravelerStories />
      </div>

      <section className="home-trending space-y-5" aria-labelledby="trending-heading">
        <div className="flex items-end justify-between gap-3 px-5">
          <div className="space-y-2"><p className="home-section-label">{t("placesToRemember").toUpperCase()}</p><h2 id="trending-heading" className="text-2xl font-semibold tracking-tight md:text-3xl">{t("trending")}</h2></div>
          <Link to="/scan" className="home-text-link inline-flex items-center gap-2 text-xs font-semibold sm:text-sm">{t("discoverWithScan")} <ArrowRight className="size-4" /></Link>
        </div>
        <div className="no-scrollbar flex gap-4 overflow-x-auto px-5 pb-4">
          {landmarks.map((l) => (
            <Link key={l.id} to="/scan" className="home-trending-card group relative w-64 shrink-0 overflow-hidden rounded-2xl">
              <img src={l.image} alt={l.name.en + " — " + l.site.en} loading="lazy" width={800} height={1000} onError={(e) => { const img = e.currentTarget; if (l.imageFallback && img.src !== l.imageFallback) img.src = l.imageFallback; }} className="home-trending-image h-80 w-full object-cover" />
              <div className="home-trending-shade pointer-events-none absolute inset-0" />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 space-y-1 p-4">
                <p className="text-base font-semibold text-white">{tr(l.name)}</p>
                <p className="text-xs text-white/70">{tr(l.site)}</p>
                <span className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/20 px-2.5 py-1 text-[10px] text-[#f0ce8d] backdrop-blur-md"><Star className="size-3 fill-current" /> {l.confidence.toFixed(1)}% {t("confidence")}</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="home-last-cta mx-5 flex flex-col gap-5 rounded-3xl p-6 md:flex-row md:items-center md:justify-between md:p-8">
        <div className="max-w-xl space-y-2">
          <p className="home-section-label">{tr({ en: "YOUR JORDAN STORY STARTS HERE", ar: "حِكَايَتُكَ مَعَ الْأُرْدُنِّ تَبْدَأُ هُنَا" })}</p>
          <h2 className="text-2xl font-semibold leading-snug text-white md:text-3xl">{tr({ en: "Ready to find your way around Jordan?", ar: "مُسْتَعِدٌّ لِاكْتِشَافِ الْأُرْدُنِّ عَلَى طَرِيقَتِكَ؟" })}</h2>
        </div>
        <Button asChild size="lg" className="home-primary-button h-12 shrink-0 rounded-full px-6">
          <Link to="/planner">{t("ctaPlanTrip")} <ArrowRight className="ms-2 size-4" /></Link>
        </Button>
      </section>
    </div>
  );
}
