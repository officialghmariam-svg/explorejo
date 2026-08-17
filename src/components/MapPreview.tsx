import { MapPin, Navigation } from "lucide-react";

import { useApp } from "@/lib/app-state";

export function MapPreview({ place, coords }: { place: string; coords: string }) {
  const { t } = useApp();
  return (
    <div className="relative h-28 overflow-hidden rounded-xl border border-border bg-secondary/40">
      <div className="bedouin-pattern absolute inset-0 opacity-60" />
      <div
        className="absolute inset-0 opacity-70"
        style={{
          backgroundImage:
            "linear-gradient(color-mix(in oklab, var(--color-border) 90%, transparent) 1px, transparent 1px), linear-gradient(90deg, color-mix(in oklab, var(--color-border) 90%, transparent) 1px, transparent 1px)",
          backgroundSize: "26px 26px",
        }}
      />
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
        <span className="flex size-9 animate-pulse-ring items-center justify-center rounded-full bg-accent-gradient text-accent-foreground">
          <MapPin className="size-4" />
        </span>
      </div>
      <div className="absolute inset-x-2 bottom-2 flex items-center justify-between rounded-lg bg-card/85 px-2.5 py-1.5 backdrop-blur">
        <span className="text-[11px] font-medium">{place}</span>
        <span className="flex items-center gap-1 text-[10px] text-muted-foreground">
          <Navigation className="size-3" /> {coords}
        </span>
      </div>
      <span className="absolute start-2 top-2 rounded-md bg-card/80 px-2 py-0.5 text-[10px] text-muted-foreground backdrop-blur">
        {t("mapPreview")}
      </span>
    </div>
  );
}