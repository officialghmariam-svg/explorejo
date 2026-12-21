import { Link, createFileRoute } from "@tanstack/react-router";
import { Heart, Plus, Send } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Chip, StarPicker } from "@/components/feedback/FeedbackPrimitives";
import { TravelerStories } from "@/components/feedback/TravelerStories";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useApp } from "@/lib/app-state";
import {
  addGeneralFeedback,
  countries,
  featureOptions,
  helpedWithOptions,
  jordanDestinations,
  travelInterests,
  type Rating,
} from "@/lib/feedback";
import { reviewErrorMessage } from "@/lib/review-store";
import { playSfx } from "@/lib/sfx";

export const Route = createFileRoute("/feedback")({
  head: () => ({
    meta: [
      { title: "Share Your ExploreJO Experience — Traveler Feedback" },
      {
        name: "description",
        content:
          "Rate your journey through Jordan, review the places you visited and tell us how ExploreJO helped you travel better.",
      },
      { property: "og:title", content: "Share Your ExploreJO Experience — Traveler Feedback" },
      {
        property: "og:description",
        content: "Rate your Jordan journey and help other travelers with your review.",
      },
      { property: "og:url", content: "/feedback" },
    ],
    links: [{ rel: "canonical", href: "/feedback" }],
  }),
  component: FeedbackPage,
});

function toggle(list: string[], id: string) {
  return list.includes(id) ? list.filter((x) => x !== id) : [...list, id];
}

function Section({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="animate-rise space-y-3 rounded-2xl border border-border bg-card p-4 shadow-elegant">
      <div>
        <h2 className="text-sm font-semibold">{title}</h2>
        {subtitle && <p className="text-[11px] text-muted-foreground">{subtitle}</p>}
      </div>
      {children}
    </section>
  );
}

function FeedbackPage() {
  const { tr } = useApp();
  const [rating, setRating] = useState<Rating | 0>(0);
  const [interests, setInterests] = useState<string[]>([]);
  const [places, setPlaces] = useState<string[]>([]);
  const [customPlace, setCustomPlace] = useState("");
  const [extraPlaces, setExtraPlaces] = useState<string[]>([]);
  const [helped, setHelped] = useState<string[]>([]);
  const [feature, setFeature] = useState<string | null>(null);
  const [review, setReview] = useState("");
  const [improvement, setImprovement] = useState("");
  const [score, setScore] = useState<number | null>(null);
  const [country, setCountry] = useState("");
  const [anonymous, setAnonymous] = useState(true);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  const addCustomPlace = () => {
    const v = customPlace.trim();
    if (!v) return;
    setExtraPlaces((p) => (p.includes(v) ? p : [...p, v]));
    setPlaces((p) => (p.includes(v) ? p : [...p, v]));
    setCustomPlace("");
  };

  const submit = async () => {
    if (!rating) {
      setError(
        tr({
          en: "Please select a rating before submitting your experience.",
          ar: "الرجاء اختيار تقييم قبل إرسال تجربتك.",
        }),
      );
      return;
    }
    try {
      await addGeneralFeedback({
        rating,
        visitedPlaces: places,
        travelInterests: interests,
        helpedWith: helped,
        mostUsefulFeature: feature,
        review: review.trim(),
        improvementSuggestion: improvement.trim(),
        recommendationScore: score,
        country: country || null,
        isAnonymous: anonymous,
      });
    } catch (err) {
      toast.error(tr(reviewErrorMessage(err)));
      return;
    }
    playSfx("success");
    setError("");
    setSent(true);
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (sent) {
    return (
      <div className="space-y-8 px-5 py-10">
        <section className="animate-rise gold-line-top mx-auto max-w-md space-y-4 rounded-3xl border border-gold-line bg-card p-8 text-center shadow-card">
          <span className="mx-auto flex size-16 items-center justify-center rounded-full border border-gold-line bg-gold-soft text-3xl">
            💛
          </span>
          <h1 className="text-2xl font-bold">{tr({ en: "Thank You! 💛", ar: "شكرًا لك! 💛" })}</h1>
          <p className="text-sm text-muted-foreground">
            {tr({
              en: "Your experience helps us make Jordan easier and more exciting to explore.",
              ar: "تجربتك تساعدنا في جعل استكشاف الأردن أسهل وأكثر متعة.",
            })}
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            <Button asChild className="rounded-full">
              <Link to="/">{tr({ en: "Keep Exploring Jordan 🇯🇴", ar: "تابع استكشاف الأردن 🇯🇴" })}</Link>
            </Button>
            <Button
              variant="outline"
              className="rounded-full"
              onClick={() => {
                setSent(false);
                setRating(0);
                setInterests([]);
                setPlaces([]);
                setHelped([]);
                setFeature(null);
                setReview("");
                setImprovement("");
                setScore(null);
              }}
            >
              {tr({ en: "Share another experience", ar: "شارك تجربة أخرى" })}
            </Button>
          </div>
        </section>
        <TravelerStories />
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-6">
      <header className="space-y-2 px-5 pt-6">
        <p className="inline-flex items-center gap-1.5 rounded-full border border-gold-line bg-gold-soft px-3 py-1 text-[11px] font-medium text-accent">
          <Heart className="size-3.5" /> ExploreJO
        </p>
        <h1 className="text-2xl font-bold leading-tight">
          {tr({ en: "Share Your ExploreJO Experience", ar: "شاركنا تجربتك مع ExploreJO" })}
        </h1>
        <p className="text-sm text-muted-foreground">
          {tr({
            en: "Tell us about your journey and help us make exploring Jordan even better.",
            ar: "احكِ لنا عن رحلتك وساعدنا في جعل استكشاف الأردن تجربة أفضل.",
          })}
        </p>
      </header>

      <div className="space-y-4 px-5">
        <Section
          title={tr({
            en: "How would you rate your ExploreJO experience?",
            ar: "كيف تقيّم تجربتك مع ExploreJO؟",
          })}
          subtitle={tr({ en: "Required", ar: "مطلوب" })}
        >
          <StarPicker value={rating} onChange={setRating} />
        </Section>

        <Section title={tr({ en: "How was your journey?", ar: "كيف كانت رحلتك؟" })}>
          <div className="flex flex-wrap gap-2">
            {travelInterests.map((o) => (
              <Chip
                key={o.id}
                selected={interests.includes(o.id)}
                onClick={() => setInterests((p) => toggle(p, o.id))}
              >
                <span aria-hidden>{o.icon}</span> {tr(o.label)}
              </Chip>
            ))}
          </div>
        </Section>

        <Section
          title={tr({ en: "Where did you go?", ar: "أين ذهبت؟" })}
          subtitle={tr({
            en: "Confirm only the places you actually visited.",
            ar: "أكّد فقط الأماكن التي زرتها فعلاً.",
          })}
        >
          <div className="flex flex-wrap gap-2">
            {jordanDestinations.map((o) => (
              <Chip key={o.id} selected={places.includes(o.id)} onClick={() => setPlaces((p) => toggle(p, o.id))}>
                <span aria-hidden>{o.icon}</span> {tr(o.label)}
              </Chip>
            ))}
            {extraPlaces.map((p) => (
              <Chip key={p} selected={places.includes(p)} onClick={() => setPlaces((s) => toggle(s, p))}>
                📍 {p}
              </Chip>
            ))}
          </div>
          <div className="flex gap-2">
            <Input
              value={customPlace}
              onChange={(e) => setCustomPlace(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addCustomPlace();
                }
              }}
              aria-label={tr({ en: "Add another place", ar: "أضف مكاناً آخر" })}
              placeholder={tr({ en: "Other place…", ar: "مكان آخر…" })}
              className="h-9 text-sm"
            />
            <Button variant="outline" size="sm" className="rounded-full" onClick={addCustomPlace}>
              <Plus className="size-3.5" /> {tr({ en: "Add another place", ar: "أضف مكاناً" })}
            </Button>
          </div>
        </Section>

        <Section title={tr({ en: "What did ExploreJO help you with?", ar: "بماذا ساعدك ExploreJO؟" })}>
          <div className="flex flex-wrap gap-2">
            {helpedWithOptions.map((o) => (
              <Chip key={o.id} selected={helped.includes(o.id)} onClick={() => setHelped((p) => toggle(p, o.id))}>
                <span aria-hidden>{o.icon}</span> {tr(o.label)}
              </Chip>
            ))}
          </div>
        </Section>

        <Section
          title={tr({
            en: "Which ExploreJO feature was most useful to you?",
            ar: "أي ميزة في ExploreJO كانت الأكثر فائدة لك؟",
          })}
        >
          <div className="flex flex-wrap gap-2">
            {featureOptions.map((o) => (
              <Chip
                key={o.id}
                role="radio"
                selected={feature === o.id}
                onClick={() => setFeature(feature === o.id ? null : o.id)}
              >
                <span aria-hidden>{o.icon}</span> {tr(o.label)}
              </Chip>
            ))}
          </div>
        </Section>

        <Section title={tr({ en: "Tell us about your experience", ar: "أخبرنا عن تجربتك" })}>
          <Textarea
            value={review}
            onChange={(e) => setReview(e.target.value)}
            rows={4}
            aria-label={tr({ en: "Tell us about your experience", ar: "أخبرنا عن تجربتك" })}
            placeholder={tr({
              en: "What did you enjoy most about your journey with ExploreJO?",
              ar: "ما أكثر ما استمتعت به في رحلتك مع ExploreJO؟",
            })}
          />
        </Section>

        <Section
          title={tr({ en: "What could we improve?", ar: "ما الذي يمكننا تحسينه؟" })}
          subtitle={tr({ en: "Optional", ar: "اختياري" })}
        >
          <Textarea
            value={improvement}
            onChange={(e) => setImprovement(e.target.value)}
            rows={3}
            aria-label={tr({ en: "What could we improve?", ar: "ما الذي يمكننا تحسينه؟" })}
            placeholder={tr({
              en: "Tell us what we could do better to make your next journey even better.",
              ar: "أخبرنا كيف نجعل رحلتك القادمة أفضل.",
            })}
          />
        </Section>

        <Section
          title={tr({
            en: "Would you recommend ExploreJO to another traveler?",
            ar: "هل توصي بـ ExploreJO لمسافر آخر؟",
          })}
        >
          <div
            role="radiogroup"
            aria-label={tr({ en: "Recommendation score", ar: "درجة التوصية" })}
            className="no-scrollbar flex gap-1.5 overflow-x-auto pb-1"
          >
            {Array.from({ length: 11 }, (_, n) => (
              <button
                key={n}
                type="button"
                role="radio"
                aria-checked={score === n}
                onClick={() => setScore(n)}
                className={`size-10 shrink-0 rounded-xl border text-sm font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                  score === n
                    ? "border-accent bg-accent-gradient text-accent-foreground scale-105"
                    : "border-border bg-card text-muted-foreground hover:border-gold-line"
                }`}
              >
                {n}
              </button>
            ))}
          </div>
          <div className="flex justify-between text-[10px] text-muted-foreground">
            <span>{tr({ en: "0 — Not at all likely", ar: "٠ — غير محتمل إطلاقاً" })}</span>
            <span>{tr({ en: "10 — Extremely likely", ar: "١٠ — محتمل جداً" })}</span>
          </div>
        </Section>

        <Section
          title={tr({ en: "About you", ar: "عنك" })}
          subtitle={tr({
            en: "Optional — we never ask for your name, phone or address.",
            ar: "اختياري — لا نطلب اسمك أو هاتفك أو عنوانك.",
          })}
        >
          <label className="block space-y-1 text-[11px] text-muted-foreground">
            {tr({ en: "Where are you from?", ar: "من أين أنت؟" })}
            <select
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              className="h-10 w-full rounded-md border border-input bg-input-bg px-2 text-sm text-foreground focus:border-ring focus:outline-none focus:ring-1 focus:ring-ring"
            >
              <option value="">{tr({ en: "Prefer not to say", ar: "أفضل عدم الإفصاح" })}</option>
              {countries.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
          <label className="flex items-center gap-2 text-xs text-muted-foreground">
            <input
              type="checkbox"
              checked={anonymous}
              onChange={(e) => setAnonymous(e.target.checked)}
              className="size-4 accent-[var(--color-accent)]"
            />
            {tr({ en: "Share my review anonymously", ar: "شارك تقييمي بدون اسم" })}
          </label>
        </Section>

        {error && (
          <p role="alert" className="rounded-xl border border-destructive/40 bg-destructive/10 p-3 text-xs text-destructive">
            {error}
          </p>
        )}

        <Button size="lg" className="w-full rounded-full" onClick={submit}>
          <Send className="size-4" /> {tr({ en: "Submit Review", ar: "إرسال التقييم" })}
        </Button>
      </div>

      <TravelerStories />
    </div>
  );
}
