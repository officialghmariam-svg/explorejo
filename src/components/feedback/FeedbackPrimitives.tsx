import { Star } from "lucide-react";
import { useState } from "react";

import { useApp } from "@/lib/app-state";
import type { Rating } from "@/lib/feedback";
import { playSfx } from "@/lib/sfx";

const ratingWords: Record<Rating, { en: string; ar: string }> = {
  1: { en: "Very Poor", ar: "سيئ جداً" },
  2: { en: "Poor", ar: "سيئ" },
  3: { en: "Good", ar: "جيد" },
  4: { en: "Very Good", ar: "جيد جداً" },
  5: { en: "Excellent", ar: "ممتاز" },
};

/** Accessible 1–5 star picker with a soft scale micro-animation. */
export function StarPicker({
  value,
  onChange,
  size = 34,
  showLabel = true,
  label,
}: {
  value: number;
  onChange: (rating: Rating) => void;
  size?: number;
  showLabel?: boolean;
  label?: string;
}) {
  const { tr, lang } = useApp();
  const [hover, setHover] = useState(0);
  const active = hover || value;

  return (
    <div className="space-y-2">
      <div
        className="flex items-center gap-1.5"
        role="radiogroup"
        aria-label={label ?? (lang === "en" ? "Star rating" : "التقييم بالنجوم")}
        onMouseLeave={() => setHover(0)}
      >
        {([1, 2, 3, 4, 5] as Rating[]).map((n) => (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={value === n}
            aria-label={`${n} — ${tr(ratingWords[n])}`}
            onMouseEnter={() => setHover(n)}
            onFocus={() => setHover(n)}
            onBlur={() => setHover(0)}
            onClick={() => {
              playSfx("toggle");
              onChange(n);
            }}
            className="rounded-full p-1 transition-transform duration-200 hover:scale-125 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent active:scale-90"
          >
            <Star
              style={{ width: size, height: size }}
              className={
                n <= active
                  ? "fill-accent text-accent drop-shadow-[0_2px_10px_color-mix(in_oklab,var(--color-accent)_45%,transparent)]"
                  : "text-muted-foreground/45"
              }
            />
          </button>
        ))}
      </div>
      {showLabel && (
        <p className="min-h-5 text-xs font-medium text-accent" aria-live="polite">
          {active ? `${active}/5 · ${tr(ratingWords[active as Rating])}` : ""}
        </p>
      )}
    </div>
  );
}

/** Read-only star row for review cards. */
export function StarsRead({ value, size = 14 }: { value: number; size?: number }) {
  const rounded = Math.round(value);
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${value.toFixed(1)} / 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          aria-hidden
          style={{ width: size, height: size }}
          className={n <= rounded ? "fill-accent text-accent" : "text-muted-foreground/35"}
        />
      ))}
    </span>
  );
}

/** Selectable chip used for interests, destinations and feature answers. */
export function Chip({
  selected,
  onClick,
  children,
  role = "checkbox",
}: {
  selected: boolean;
  onClick: () => void;
  children: React.ReactNode;
  role?: "checkbox" | "radio";
}) {
  return (
    <button
      type="button"
      role={role}
      aria-checked={selected}
      onClick={() => {
        playSfx("toggle");
        onClick();
      }}
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
        selected
          ? "border-accent bg-secondary text-accent shadow-elegant scale-[1.02]"
          : "border-border bg-card text-muted-foreground hover:border-accent/60 hover:text-foreground"
      }`}
    >
      {selected && <span aria-hidden>✓</span>}
      {children}
    </button>
  );
}

/** Small badge marking prototype seed content so it is never mistaken for a real review. */
export function DemoBadge() {
  const { tr } = useApp();
  return (
    <span className="rounded-full border border-dashed border-accent/60 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-accent">
      {tr({ en: "Demo Review", ar: "تقييم تجريبي" })}
    </span>
  );
}
