import { MessageSquarePlus, Star, Trash2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useApp } from "@/lib/app-state";
import { addReview, averageStars, removeReview, reviewsFor, type Review } from "@/lib/reviews";
import { reviewErrorMessage, reviewsInCloud, useReviewStore } from "@/lib/review-store";
import { playSfx } from "@/lib/sfx";

/** Interactive 1–5 star picker with hover preview and click feedback. */
export function StarRating({
  value,
  onChange,
  size = 20,
  readOnly = false,
}: {
  value: number;
  onChange?: (stars: 1 | 2 | 3 | 4 | 5) => void;
  size?: number;
  readOnly?: boolean;
}) {
  const [hover, setHover] = useState(0);
  const active = hover || value;
  return (
    <div className="flex items-center gap-1" onMouseLeave={() => setHover(0)}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          disabled={readOnly}
          aria-label={`${n}`}
          onMouseEnter={() => !readOnly && setHover(n)}
          onClick={() => {
            if (readOnly) return;
            playSfx("toggle");
            onChange?.(n as 1 | 2 | 3 | 4 | 5);
          }}
          className={`transition-transform ${readOnly ? "cursor-default" : "hover:scale-110 active:scale-95"}`}
        >
          <Star
            style={{ width: size, height: size }}
            className={n <= active ? "fill-accent text-accent" : "text-muted-foreground/50"}
          />
        </button>
      ))}
    </div>
  );
}

function timeAgo(at: number, lang: "en" | "ar") {
  const mins = Math.max(1, Math.round((Date.now() - at) / 60000));
  if (mins < 60) return lang === "en" ? `${mins} min ago` : `قبل ${mins} دقيقة`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return lang === "en" ? `${hours} h ago` : `قبل ${hours} ساعة`;
  const days = Math.round(hours / 24);
  return lang === "en" ? `${days} d ago` : `قبل ${days} يوم`;
}

/**
 * Review list + composer for any venue. Reviews persist locally, so a traveller
 * sees their own ratings again on the next visit.
 */
export function ReviewSection({
  venueId,
  venueName,
  baseRating,
  baseCount,
}: {
  venueId: string;
  venueName: string;
  baseRating?: number;
  baseCount?: number;
}) {
  const { t, lang, user } = useApp();
  const [list, setList] = useState<Review[]>([]);
  const [stars, setStars] = useState<1 | 2 | 3 | 4 | 5>(5);
  const [text, setText] = useState("");
  const [author, setAuthor] = useState("");
  const [composing, setComposing] = useState(false);
  const [saved, setSaved] = useState(false);

  const live = useReviewStore("reviews");
  const refresh = useCallback(() => setList(reviewsFor(venueId)), [venueId]);

  useEffect(() => {
    refresh();
  }, [refresh, live]);

  useEffect(() => {
    refresh();
    setComposing(false);
    setSaved(false);
    setText("");
  }, [refresh]);

  useEffect(() => {
    if (user?.name && !user.guest) setAuthor(user.name);
  }, [user]);

  const submit = async () => {
    if (!text.trim()) return;
    try {
      await addReview({
        venueId,
        venueName,
        author: author.trim() || (lang === "en" ? "Traveller" : "مسافر"),
        stars,
        text: text.trim(),
      });
    } catch (err) {
      toast.error(reviewErrorMessage(err)[lang]);
      return;
    }
    playSfx("success");
    setText("");
    setSaved(true);
    setComposing(false);
    refresh();
  };

  const mine = averageStars(list);
  const combinedCount = (baseCount ?? 0) + list.length;
  const combined =
    baseRating && baseCount
      ? (baseRating * baseCount + mine * list.length) / Math.max(1, baseCount + list.length)
      : mine;

  return (
    <div className="space-y-3 rounded-2xl border border-border bg-card p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-sm font-semibold">{t("reviews")}</p>
          <p className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <Star className="size-3 fill-accent text-accent" />
            {combined ? combined.toFixed(1) : "—"}
            {combinedCount ? ` · ${combinedCount} ${t("ratings")}` : ` · ${t("noReviewsYet")}`}
          </p>
        </div>
        <Button
          size="sm"
          variant={composing ? "secondary" : "outline"}
          className="rounded-full text-xs"
          onClick={() => {
            playSfx("open");
            setComposing((p) => !p);
          }}
        >
          <MessageSquarePlus className="size-3.5" /> {t("writeReview")}
        </Button>
      </div>

      {saved && <p className="text-xs text-accent">{t("reviewThanks")}</p>}

      {composing && (
        <div className="animate-rise space-y-2 rounded-xl border border-border bg-background p-3">
          <StarRating value={stars} onChange={setStars} />
          <Input
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            placeholder={t("yourName")}
            className="h-9 text-sm"
          />
          <Textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={t("reviewPlaceholder")}
            rows={3}
            className="text-sm"
          />
          <div className="flex justify-end gap-2">
            <Button size="sm" variant="ghost" className="text-xs" onClick={() => setComposing(false)}>
              {t("cancel")}
            </Button>
            <Button size="sm" className="rounded-full text-xs" disabled={!text.trim()} onClick={() => void submit()}>
              {t("postReview")}
            </Button>
          </div>
        </div>
      )}

      <ul className="space-y-2">
        {list.map((r) => (
          <li key={r.id} className="animate-rise rounded-xl border border-border bg-background p-3">
            <div className="flex items-start justify-between gap-2">
              <div className="space-y-1">
                <p className="text-xs font-semibold">{r.author}</p>
                <StarRating value={r.stars} size={13} readOnly />
              </div>
              <div className="flex items-center gap-1">
                <span className="text-[10px] text-muted-foreground">{timeAgo(r.at, lang)}</span>
                {(!reviewsInCloud || (user?.uid && r.userId === user.uid)) && (
                  <button
                    onClick={async () => {
                      playSfx("toggle");
                      await removeReview(r.id).catch(() => toast.error(reviewErrorMessage(null)[lang]));
                      refresh();
                    }}
                    aria-label={t("delete")}
                    className="text-muted-foreground transition-colors hover:text-destructive"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                )}
              </div>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{r.text}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
