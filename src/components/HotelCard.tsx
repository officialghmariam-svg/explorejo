import { BedDouble, MapPin } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useApp } from "@/lib/app-state";
import { recommendHotel } from "@/lib/hotels";
import type { Tier } from "@/lib/itinerary-engine";

/** "Recommended stay / أفضل مكان للإقامة" card added inside an itinerary day. */
export function HotelCard({ place, tier, seed = 0 }: { place: string; tier: Tier; seed?: number }) {
  const { t, tr } = useApp();
  const hotel = recommendHotel(place, tier, seed);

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
      <p className="text-sm font-semibold">{hotel.name}</p>
      <p className="text-muted-foreground">{tr(hotel.blurb)}</p>
      <p className="flex items-center gap-1 text-muted-foreground">
        <MapPin className="size-3" /> {hotel.area}
      </p>
      <div className="flex flex-wrap gap-2 pt-1">
        <Button asChild size="sm" variant="outline" className="h-7 rounded-full text-[11px]">
          <a href={hotel.mapsUrl} target="_blank" rel="noreferrer">
            {t("viewOnMaps")}
          </a>
        </Button>
        <Button asChild size="sm" variant="ghost" className="h-7 rounded-full text-[11px]">
          <a href={hotel.bookingUrl} target="_blank" rel="noreferrer">
            {t("bookStay")}
          </a>
        </Button>
      </div>
      <p className="text-[10px] text-muted-foreground">{t("estimatedPrices")}</p>
    </div>
  );
}