import { Link } from "@tanstack/react-router";
import { Quote, Sparkles } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { DemoBadge, StarsRead } from "@/components/feedback/FeedbackPrimitives";
import { Button } from "@/components/ui/button";
import { useApp } from "@/lib/app-state";
import { useReviewStore } from "@/lib/review-store";
import {
  featureOptions,
  featuredStory,
  optionLabel,
  storiesForCarousel,
  type GeneralFeedback,
} from "@/lib/feedback";

function StoryCard({ story }: { story: GeneralFeedback }) {
  const { tr } = useApp();
  const feature = optionLabel(featureOptions, story.mostUsefulFeature);
  return (
    <article className="w-[280px] shrink-0 space-y-2.5 rounded-2xl border border-border bg-card p-4 shadow-card transition-all duration-300 hover:-translate-y-0.5 hover:border-gold-line sm:w-[320px]">
      <div className="flex items-center justify-between gap-2">
        <StarsRead value={story.rating} />
        {story.isDemo && <DemoBadge />}
      </div>
      <p className="line-clamp-4 text-sm leading-relaxed text-muted-foreground">“{story.review}”</p>
      {story.visitedPlaces.length > 0 && (
        <p className="text-[11px] text-foreground">
          {tr({ en: "Places", ar: "الأماكن" })}: {story.visitedPlaces.join(" • ")}
        </p>
      )}
      {feature && (
        <p className="text-[11px] text-accent">
          {tr({ en: "Most useful", ar: "الأكثر فائدة" })}: {tr(feature.label)}
        </p>
      )}
      <p className="text-[11px] text-muted-foreground">
        {tr({ en: "Traveler", ar: "المسافر" })}:{" "}
        {story.isAnonymous
          ? tr({ en: "Anonymous", ar: "مجهول" })
          : (story.country ?? tr({ en: "Traveler", ar: "مسافر" }))}
      </p>
    </article>
  );
}

/**
 * Traveler Stories: featured story + an infinite, pause-on-hover marquee of
 * traveler reviews. Real submissions are used as soon as they exist; otherwise
 * clearly-labelled demo entries fill the prototype.
 */
export function TravelerStories() {
  const { tr } = useApp();
  const [stories, setStories] = useState<GeneralFeedback[]>([]);
  const [featured, setFeatured] = useState<GeneralFeedback | null>(null);

  const live = useReviewStore("feedback", "placeReviews", "reviews");

  useEffect(() => {
    setStories(storiesForCarousel());
    setFeatured(featuredStory());
  }, [live]);

  const loop = useMemo(() => (stories.length ? [...stories, ...stories] : []), [stories]);
  if (!stories.length) return null;

  return (
    <section className="space-y-4" aria-labelledby="traveler-stories-heading">
      <header className="space-y-1 px-5">
        <h2 id="traveler-stories-heading" className="text-lg font-semibold">
          {tr({ en: "Traveler Stories", ar: "تجارب المسافرين" })}
        </h2>
        <p className="text-xs text-muted-foreground">
          {tr({
            en: "See how travelers experienced Jordan with ExploreJO.",
            ar: "اكتشف تجارب المسافرين أثناء استكشافهم للأردن مع ExploreJO.",
          })}
        </p>
      </header>

      {featured && (
        <div className="px-5">
          <div className="gold-line-top relative overflow-hidden rounded-2xl border border-gold-line bg-card p-5 shadow-card">
            <div className="absolute inset-0 bg-hero-gradient opacity-95" />
            <div className="relative space-y-2.5">
              <p className="flex flex-wrap items-center gap-2 text-[11px] uppercase tracking-widest text-accent">
                <Sparkles className="size-3.5" />
                {tr({ en: "Featured Traveler Story", ar: "قصة مسافر مميزة" })}
                {featured.isDemo && <DemoBadge />}
              </p>
              <StarsRead value={featured.rating} size={16} />
              <p className="flex gap-2 text-sm leading-relaxed">
                <Quote className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden />
                {featured.review}
              </p>
              <p className="text-[11px] text-muted-foreground">
                {featured.visitedPlaces.join(" • ")}
                {featured.mostUsefulFeature && (
                  <>
                    {" · "}
                    {tr({ en: "Used", ar: "استخدم" })}:{" "}
                    {tr(optionLabel(featureOptions, featured.mostUsefulFeature)?.label ?? { en: "", ar: "" })}
                  </>
                )}
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="marquee group relative overflow-hidden">
        <ul
          className="marquee-track flex gap-3 px-5 py-2"
          style={{ animationDuration: `${Math.max(28, loop.length * 6)}s` }}
        >
          {loop.map((s, i) => (
            <li key={`${s.id}-${i}`} aria-hidden={i >= stories.length}>
              <StoryCard story={s} />
            </li>
          ))}
        </ul>
      </div>

      <div className="px-5">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4">
          <div>
            <p className="text-sm font-semibold">
              {tr({ en: "Enjoyed your journey?", ar: "استمتعت برحلتك؟" })}
            </p>
            <p className="text-xs text-muted-foreground">
              {tr({
                en: "Tell us what you discovered in Jordan and help improve ExploreJO.",
                ar: "احكِ لنا عمّا اكتشفته في الأردن وساعدنا في تطوير ExploreJO.",
              })}
            </p>
          </div>
          <Button asChild size="sm" className="rounded-full">
            <Link to="/feedback">{tr({ en: "Share Feedback", ar: "شارك رأيك" })}</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
