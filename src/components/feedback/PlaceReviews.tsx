import { MessageSquarePlus, Star, Trash2 } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

import { Chip, DemoBadge, StarPicker, StarsRead } from "@/components/feedback/FeedbackPrimitives";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useApp } from "@/lib/app-state";
import {
  addPlaceReview,
  averageRating,
  countries,
  listPlaceReviews,
  placeCategories,
  ratingDistribution,
  removePlaceReview,
  sortReviews,
  type PlaceReview,
  type Rating,
  type SortMode,
} from "@/lib/feedback";
import { reviewErrorMessage, reviewsInCloud, useReviewStore } from "@/lib/review-store";
import { playSfx } from "@/lib/sfx";

function fmtDate(at: number, lang: "en" | "ar") {
  return new Date(at).toLocaleDateString(lang === "ar" ? "ar-JO" : "en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/**
 * Feedback & Reviews block for one place/venue. Appended inside existing detail
 * views — it never replaces surrounding content.
 */
export function PlaceReviews({ placeId, placeName }: { placeId: string; placeName: string }) {
  const { tr, lang, user } = useApp();
  const [list, setList] = useState<PlaceReview[]>([]);
  const [sort, setSort] = useState<SortMode>("recent");
  const [open, setOpen] = useState(false);
  const [done, setDone] = useState(false);

  const [rating, setRating] = useState<Rating | 0>(0);
  const [review, setReview] = useState("");
  const [category, setCategory] = useState<string | null>(null);
  const [visitDate, setVisitDate] = useState("");
  const [country, setCountry] = useState("");
  const [anonymous, setAnonymous] = useState(true);
  const [error, setError] = useState("");

  const live = useReviewStore("placeReviews");
  const refresh = useCallback(() => setList(listPlaceReviews(placeId)), [placeId]);
  useEffect(() => {
    refresh();
  }, [refresh, live]);

  const avg = averageRating(list);
  const dist = useMemo(() => ratingDistribution(list), [list]);
  const sorted = useMemo(() => sortReviews(list, sort), [list, sort]);

  const submit = async () => {
    if (!rating) {
      setError(
        tr({
          en: "Please select a rating before submitting your review.",
          ar: "الرجاء اختيار تقييم قبل إرسال رأيك.",
        }),
      );
      return;
    }
    try {
      await addPlaceReview({
        placeId,
        placeName,
        rating,
        review: review.trim(),
        travelCategory: category,
        visitDate: visitDate || null,
        country: country || null,
        isAnonymous: anonymous,
        author: anonymous ? null : (user?.name ?? null),
      });
    } catch (err) {
      toast.error(tr(reviewErrorMessage(err)));
      return;
    }
    playSfx("success");
    setError("");
    setRating(0);
    setReview("");
    setCategory(null);
    setVisitDate("");
    setOpen(false);
    setDone(true);
    refresh();
  };

  const sortLabels: { id: SortMode; label: { en: string; ar: string } }[] = [
    { id: "recent", label: { en: "Most Recent", ar: "الأحدث" } },
    { id: "highest", label: { en: "Highest Rating", ar: "الأعلى تقييماً" } },
    { id: "lowest", label: { en: "Lowest Rating", ar: "الأدنى تقييماً" } },
  ];

  return (
    <section className="space-y-4 rounded-2xl border border-border bg-card p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold">{tr({ en: "Feedback & Reviews", ar: "التقييمات والآراء" })}</h3>
          <p className="text-[11px] text-muted-foreground">{placeName}</p>
        </div>
        <Button
          size="sm"
          variant={open ? "secondary" : "outline"}
          className="rounded-full text-xs"
          onClick={() => {
            playSfx("open");
            setOpen((p) => !p);
            setDone(false);
          }}
        >
          <MessageSquarePlus className="size-3.5" />
          {tr({ en: "Write a review", ar: "اكتب تقييماً" })}
        </Button>
      </div>

      {list.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border p-3 text-xs text-muted-foreground">
          {tr({
            en: "No reviews yet — be the first traveler to share your experience.",
            ar: "لا توجد تقييمات بعد — كن أول مسافر يشارك تجربته.",
          })}
        </p>
      ) : (
        <div className="grid gap-3 sm:grid-cols-[auto_1fr] sm:items-center">
          <div className="rounded-xl bg-secondary/60 p-3 text-center">
            <p className="text-2xl font-bold leading-none">
              {avg.toFixed(1)}
              <span className="text-sm font-normal text-muted-foreground"> / 5</span>
            </p>
            <div className="mt-1.5 flex justify-center">
              <StarsRead value={avg} />
            </div>
            <p className="mt-1 text-[11px] text-muted-foreground">
              {list.length} {tr({ en: "reviews", ar: "تقييم" })}
            </p>
          </div>
          <ul className="space-y-1">
            {([5, 4, 3, 2, 1] as Rating[]).map((n) => {
              const pct = list.length ? (dist[n] / list.length) * 100 : 0;
              return (
                <li key={n} className="flex items-center gap-2 text-[11px] text-muted-foreground">
                  <span className="flex w-8 items-center gap-0.5">
                    {n}
                    <Star className="size-3 fill-accent text-accent" />
                  </span>
                  <span className="h-2 flex-1 overflow-hidden rounded-full bg-secondary">
                    <span
                      className="block h-full rounded-full bg-accent transition-all duration-500"
                      style={{ width: `${pct}%` }}
                    />
                  </span>
                  <span className="w-5 text-end">{dist[n]}</span>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {done && (
        <p className="animate-rise rounded-xl bg-secondary/70 p-3 text-xs text-accent">
          {tr({
            en: "Thank you! 💛 Your review helps other travelers.",
            ar: "شكرًا لك! 💛 تقييمك يساعد المسافرين الآخرين.",
          })}
        </p>
      )}

      {open && (
        <div className="animate-rise space-y-3 rounded-xl border border-border bg-background p-3">
          <p className="text-xs font-semibold">
            {tr({ en: "How was your experience here?", ar: "كيف كانت تجربتك هنا؟" })}
          </p>
          <StarPicker value={rating} onChange={setRating} size={26} />

          <Textarea
            value={review}
            onChange={(e) => setReview(e.target.value)}
            rows={3}
            aria-label={tr({ en: "Write your review", ar: "اكتب تقييمك" })}
            placeholder={tr({
              en: "Tell other travelers what you enjoyed about this place...",
              ar: "أخبر المسافرين الآخرين بما أعجبك في هذا المكان...",
            })}
            className="text-sm"
          />

          <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
            {placeCategories.map((c) => (
              <Chip
                key={c.id}
                role="radio"
                selected={category === c.id}
                onClick={() => setCategory(category === c.id ? null : c.id)}
              >
                <span aria-hidden>{c.icon}</span> {tr(c.label)}
              </Chip>
            ))}
          </div>

          <div className="grid gap-2 sm:grid-cols-2">
            <label className="space-y-1 text-[11px] text-muted-foreground">
              {tr({ en: "Visit date (optional)", ar: "تاريخ الزيارة (اختياري)" })}
              <Input
                type="date"
                value={visitDate}
                onChange={(e) => setVisitDate(e.target.value)}
                className="h-9 text-sm"
              />
            </label>
            <label className="space-y-1 text-[11px] text-muted-foreground">
              {tr({ en: "Where are you from? (optional)", ar: "من أين أنت؟ (اختياري)" })}
              <select
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="h-9 w-full rounded-md border border-input bg-background px-2 text-sm"
              >
                <option value="">{tr({ en: "Prefer not to say", ar: "أفضل عدم الإفصاح" })}</option>
                {countries.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="flex items-center gap-2 text-xs text-muted-foreground">
            <input
              type="checkbox"
              checked={anonymous}
              onChange={(e) => setAnonymous(e.target.checked)}
              className="size-4 accent-[var(--color-accent)]"
            />
            {tr({ en: "Post anonymously", ar: "نشر بدون اسم" })}
          </label>

          {error && (
            <p role="alert" className="text-xs text-destructive">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-2">
            <Button size="sm" variant="ghost" className="text-xs" onClick={() => setOpen(false)}>
              {tr({ en: "Cancel", ar: "إلغاء" })}
            </Button>
            <Button size="sm" className="rounded-full text-xs" onClick={submit}>
              {tr({ en: "Submit Review", ar: "إرسال التقييم" })}
            </Button>
          </div>
        </div>
      )}

      {list.length > 0 && (
        <>
          <div className="no-scrollbar flex gap-2 overflow-x-auto">
            {sortLabels.map((s) => (
              <Chip key={s.id} role="radio" selected={sort === s.id} onClick={() => setSort(s.id)}>
                {tr(s.label)}
              </Chip>
            ))}
          </div>
          <ul className="space-y-2">
            {sorted.map((r) => (
              <li
                key={r.id}
                className="animate-rise rounded-xl border border-border bg-background p-3 transition-shadow hover:shadow-elegant"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="space-y-1">
                    <p className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                      {r.isAnonymous || !r.author
                        ? tr({ en: "Anonymous traveler", ar: "مسافر مجهول" })
                        : r.author}
                      {r.country && !r.isAnonymous && (
                        <span className="text-[10px] font-normal text-muted-foreground">· {r.country}</span>
                      )}
                      {r.isDemo && <DemoBadge />}
                    </p>
                    <StarsRead value={r.rating} size={13} />
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-muted-foreground">{fmtDate(r.createdAt, lang)}</span>
                    {(!reviewsInCloud || (user?.uid && r.userId === user.uid)) && (
                      <button
                        type="button"
                        aria-label={tr({ en: "Delete review", ar: "حذف التقييم" })}
                        onClick={async () => {
                          await removePlaceReview(r.id).catch(() => toast.error(tr(reviewErrorMessage(null))));
                          refresh();
                        }}
                        className="text-muted-foreground transition-colors hover:text-destructive"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    )}
                  </div>
                </div>
                {r.review && (
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{r.review}</p>
                )}
                {r.visitDate && (
                  <p className="mt-1 text-[10px] text-muted-foreground">
                    {tr({ en: "Visited", ar: "تمت الزيارة" })}: {r.visitDate}
                  </p>
                )}
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
