import { ExternalLink, MapPin, Navigation } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useApp } from "@/lib/app-state";
import { mapsDirectionsUrl, mapsSearchUrl } from "@/lib/maps";

type Props = {
  /** Place name, e.g. "Ajloun Castle" or "Hashem Restaurant, Amman". */
  query: string;
  /** Optional "30.32° N, 35.44° E" string for a pin-accurate link. */
  coords?: string | null;
  /** Directions instead of a place search. */
  directions?: boolean;
  label?: string;
  variant?: "default" | "outline" | "secondary" | "ghost";
  size?: "sm" | "default" | "icon";
  className?: string;
};

/** Prominent "View on Google Maps" action — always opens in a new tab. */
export function MapsLink({
  query,
  coords,
  directions = false,
  label,
  variant = "outline",
  size = "sm",
  className,
}: Props) {
  const { t } = useApp();
  const href = directions ? mapsDirectionsUrl(query) : mapsSearchUrl(query, coords);
  const text = label ?? (directions ? t("navigateThere") : t("viewOnMaps"));
  const Icon = directions ? Navigation : MapPin;

  if (size === "icon") {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${text} — ${query}`}
        title={`${text} — ${query}`}
        className={`inline-flex size-8 shrink-0 items-center justify-center rounded-full border border-border bg-card text-accent transition-colors hover:border-gold-line hover:bg-gold-soft ${className ?? ""}`}
      >
        <Icon className="size-3.5" />
      </a>
    );
  }

  return (
    <Button asChild variant={variant} size={size} className={`rounded-full gap-1.5 ${className ?? ""}`}>
      <a href={href} target="_blank" rel="noopener noreferrer">
        <Icon className="size-3.5" />
        <span className="truncate">{text}</span>
        <ExternalLink className="size-3 opacity-60" />
      </a>
    </Button>
  );
}
