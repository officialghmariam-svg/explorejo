import { Lightbulb, RefreshCw, Share2 } from "lucide-react";
import { useCallback, useMemo, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useApp } from "@/lib/app-state";
import { factOfTheDay, jordanFacts } from "@/lib/jordan-facts";
import { playSfx } from "@/lib/sfx";

/**
 * "Fact of the day" (معلومة اليوم). The first fact shown is deterministic per
 * calendar day so every visitor sees the same one, then travellers can shuffle
 * through the rest of the catalogue.
 */
export function DailyFactCard() {
  const { t, tr } = useApp();
  const todays = useMemo(() => factOfTheDay(), []);
  const [index, setIndex] = useState(() => jordanFacts.findIndex((f) => f.id === todays.id));
  const [shuffled, setShuffled] = useState(false);
  const fact = jordanFacts[index] ?? todays;

  const shuffle = useCallback(() => {
    playSfx("click");
    setShuffled(true);
    setIndex((prev) => {
      if (jordanFacts.length < 2) return prev;
      let next = prev;
      while (next === prev) next = Math.floor(Math.random() * jordanFacts.length);
      return next;
    });
  }, []);

  const share = useCallback(async () => {
    const text = `${tr(fact.topic)} — ${tr(fact.text)} · ExploreJO`;
    playSfx("success");
    try {
      if (typeof navigator !== "undefined" && navigator.share) {
        await navigator.share({ title: "ExploreJO", text });
      } else {
        await navigator.clipboard?.writeText(text);
      }
    } catch {
      /* user dismissed the share sheet */
    }
  }, [fact, tr]);

  return (
    <section className="px-5">
      <article className="glass-panel gold-line-top animate-rise relative overflow-hidden rounded-2xl p-5">
        <div className="bedouin-pattern pointer-events-none absolute inset-0 opacity-20" />
        <div className="relative space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-gold-line bg-gold-soft text-accent">
                <Lightbulb className="size-5" />
              </span>
              <div>
                <p className="text-sm font-semibold">{t("dailyFact")}</p>
                <p className="text-[11px] text-muted-foreground">
                  {shuffled ? t("dailyFactMore") : t("dailyFactToday")}
                </p>
              </div>
            </div>
            <Badge variant="secondary" className="shrink-0 text-[10px] uppercase tracking-wide">
              {tr(fact.topic)}
            </Badge>
          </div>

          <p className="text-sm leading-relaxed">{tr(fact.text)}</p>


          <div className="flex flex-wrap gap-2 pt-1">
            <Button variant="outline" size="sm" className="rounded-full text-xs" onClick={shuffle}>
              <RefreshCw className="size-3.5" /> {t("anotherFact")}
            </Button>
            <Button variant="ghost" size="sm" className="rounded-full text-xs" onClick={share}>
              <Share2 className="size-3.5" /> {t("share")}
            </Button>
          </div>
        </div>
      </article>
    </section>
  );
}
