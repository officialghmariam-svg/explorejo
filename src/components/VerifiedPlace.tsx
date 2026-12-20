import { BadgeCheck, LoaderCircle, MapPin, TriangleAlert } from "lucide-react";
import { useEffect, useState } from "react";

import { useApp } from "@/lib/app-state";
import { mapsSearchUrl } from "@/lib/maps";
import { verifyPlace, type VerifiedPlace } from "@/lib/services/placesService";

type State = { status: "unchecked" | "unavailable" | "checking" | "found" | "missing"; place?: VerifiedPlace };

/** Checks a suggested restaurant/hotel on Google Places and gives the exact map link. */
export function useVerifiedPlace(name: string, area: string): State & { mapsUrl: string } {
  const [state, setState] = useState<State>({ status: "unchecked" });
  useEffect(() => {
    let alive = true;
    const job = verifyPlace(name, area);
    if (!job) {
      setState({ status: "unavailable" });
      return;
    }
    setState({ status: "checking" });
    void job
      .then((place) => alive && setState(place ? { status: "found", place } : { status: "missing" }))
      .catch(() => alive && setState({ status: "unavailable" }));
    return () => {
      alive = false;
    };
  }, [name, area]);
  return { ...state, mapsUrl: state.place?.mapsUrl ?? mapsSearchUrl(`${name}, ${area}`) };
}

export function VerifiedNote({ status, place }: State) {
  const { t } = useApp();
  if (status === "found" && place) {
    return (
      <p className="flex items-start gap-1 text-[11px] text-muted-foreground">
        <BadgeCheck className="mt-0.5 size-3.5 shrink-0 text-primary" />
        <span>{t("verifiedGoogleListing")}{place.rating ? ` · ★ ${place.rating.toFixed(1)}` : ""} · {place.address}</span>
      </p>
    );
  }
  if (status === "checking") {
    return (
      <p className="flex items-center gap-1 text-[11px] text-muted-foreground">
        <LoaderCircle className="size-3.5 animate-spin" /> {t("checkingGooglePlace")}
      </p>
    );
  }
  if (status === "unavailable") {
    return (
      <p className="flex items-center gap-1 text-[11px] text-amber-600 dark:text-amber-400">
        <TriangleAlert className="size-3.5 shrink-0" /> {t("googlePlacesNotConfigured")}
      </p>
    );
  }
  if (status === "missing") {
    return (
      <p className="flex items-center gap-1 text-[11px] text-amber-600 dark:text-amber-400">
        <TriangleAlert className="size-3.5 shrink-0" /> {t("googlePlaceNotConfirmed")}
      </p>
    );
  }
  return null;
}

export function PlaceMapButton({ href, label }: { href: string; label: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex h-7 items-center gap-1 rounded-full border border-border px-3 text-[11px] transition-colors hover:bg-secondary"
    >
      <MapPin className="size-3" /> {label}
    </a>
  );
}
