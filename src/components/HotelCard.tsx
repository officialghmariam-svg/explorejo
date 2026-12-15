import { BedDouble, MapPin } from "lucide-react";

import { PlaceMapButton, useVerifiedPlace, VerifiedNote } from "@/components/VerifiedPlace";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useApp } from "@/lib/app-state";
import { recommendHotel } from "@/lib/hotels";
import type { Tier } from "@/lib/itinerary-engine";

type AiHotel = { name: string; area: string; pricePerNight: number; blurb: { en: string; ar: string } };

/** "Recommended stay / أفضل مكان للإقامة" card added inside an itinerary day. */
export function HotelCard({
  place,
  tier,
  seed = 0,
  hotel: aiHotel,
}: {
  place: string;
  tier: Tier;
  seed?: number;
  /** The hotel the AI planned for this night; the curated list is the fallback. */
  hotel?: AiHotel;
}) {
  const { t, tr } = useApp();
  const curated = recommendHotel(place, tier, seed);
  const hotel = aiHotel ?? { name: curated.name, area: curated.area, pricePerNight: curated.pricePerNight, blurb: curated.blurb };
  const check = useVerifiedPlace(hotel.name, hotel.area);
  const bookingUrl = `https://www.booking.com/searchresults.html?ss=${encodeURIComponent(`${hotel.name} ${hotel.area} Jordan`)}`;

  return (
    <div className="space-y-1.5 rounded-xl border border-accent/25 bg-secondary/40 p-3 text-xs transition-colors hover:border-accent/50">
      <div className="flex items-start justify-between gap-2">
        <p className="flex items-center gap-1.5 font-semibold">
          <BedDouble className="size-3.5 text-accent" /> {t("hotelPick")}
        </p>
        <Badge variant="secondary" className="shrink-0">
          ~{hotel.pricePerNight} {t("jod")} / {t("perNight")}
        </Badge>
      </div>
      <p className="text-sm font-semibold">{check.place?.name ?? hotel.name}</p>
      {tr(hotel.blurb) && <p className="text-muted-foreground">{tr(hotel.blurb)}</p>}
      <p className="flex items-center gap-1 text-muted-foreground">
        <MapPin className="size-3" /> {hotel.area}
      </p>
      <VerifiedNote status={check.status} place={check.place} />
      <div className="flex flex-wrap gap-2 pt-1">
        <PlaceMapButton href={check.mapsUrl} label={t("viewOnMaps")} />
        <Button asChild size="sm" variant="ghost" className="h-7 rounded-full text-[11px]">
          <a href={bookingUrl} target="_blank" rel="noreferrer">
            {t("bookStay")}
          </a>
        </Button>
      </div>
      <p className="text-[10px] text-muted-foreground">{t("estimatedPrices")}</p>
    </div>
  );
}
