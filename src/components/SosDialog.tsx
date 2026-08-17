import { AlertTriangle, Copy, MapPin, Phone, Share2, ShieldAlert } from "lucide-react";
import { useState, type ReactNode } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useApp } from "@/lib/app-state";
import { emergencyContacts } from "@/lib/safety-data";
import { requestLocation } from "@/lib/services/locationService";

/**
 * Two-step SOS flow: consent first, then real device actions only
 * (tel: calls, geolocation, Web Share / clipboard). ExploreJO never claims
 * to transmit coordinates to authorities — no such integration exists.
 */
export function SosDialog({ children }: { children?: ReactNode }) {
  const { tr } = useApp();
  const [open, setOpen] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [locating, setLocating] = useState(false);
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);

  const mapsUrl = coords ? `https://www.google.com/maps?q=${coords.lat},${coords.lng}` : null;

  const getLocation = async () => {
    setLocating(true);
    try {
      const c = await requestLocation();
      setCoords(c);
      toast.success(tr({ en: "Location found on this device.", ar: "تم تحديد موقعك على هذا الجهاز." }));
    } catch (err) {
      const denied = (err as Error).message === "denied";
      toast.error(
        denied
          ? tr({ en: "Location permission denied.", ar: "تم رفض إذن الموقع." })
          : tr({ en: "Location unavailable right now.", ar: "الموقع غير متاح حالياً." }),
      );
    } finally {
      setLocating(false);
    }
  };

  const shareLocation = async () => {
    if (!mapsUrl) return;
    const text = tr({ en: "My current location: ", ar: "موقعي الحالي: " }) + mapsUrl;
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ title: "ExploreJO", text });
        return;
      } catch {
        /* user dismissed the share sheet */
      }
    }
    await navigator.clipboard.writeText(text);
    toast.success(tr({ en: "Location link copied.", ar: "تم نسخ رابط الموقع." }));
  };

  const reset = (next: boolean) => {
    setOpen(next);
    if (!next) setConfirmed(false);
  };

  return (
    <Dialog open={open} onOpenChange={reset}>
      <DialogTrigger asChild>
        {children ?? (
          <Button
            className="h-12 gap-2 rounded-full bg-destructive px-6 text-base font-bold text-destructive-foreground shadow-elegant hover:bg-destructive/90"
            aria-label={tr({ en: "SOS emergency help", ar: "SOS طلب مساعدة طارئة" })}
          >
            <ShieldAlert className="size-5" aria-hidden="true" />
            SOS
          </Button>
        )}
      </DialogTrigger>

      <DialogContent className="max-w-md rounded-3xl">
        {!confirmed ? (
          <>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-destructive">
                <AlertTriangle className="size-5" aria-hidden="true" />
                {tr({ en: "Are you sure you need emergency assistance?", ar: "هل أنت متأكد أنك بحاجة لمساعدة طارئة؟" })}
              </DialogTitle>
              <DialogDescription className="leading-relaxed">
                {tr({
                  en: "Emergency assistance may involve sharing your current location and opening your device's emergency calling or sharing functionality.",
                  ar: "قد تتطلب المساعدة الطارئة مشاركة موقعك الحالي وفتح وظائف الاتصال أو المشاركة في جهازك.",
                })}
              </DialogDescription>
            </DialogHeader>
            <DialogFooter className="gap-2 sm:gap-2">
              <Button variant="outline" className="h-11 flex-1 rounded-full" onClick={() => reset(false)}>
                {tr({ en: "Cancel", ar: "إلغاء" })}
              </Button>
              <Button
                className="h-11 flex-1 rounded-full bg-destructive text-destructive-foreground hover:bg-destructive/90"
                onClick={() => setConfirmed(true)}
              >
                {tr({ en: "Continue", ar: "متابعة" })}
              </Button>
            </DialogFooter>
          </>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle>{tr({ en: "Emergency actions", ar: "إجراءات الطوارئ" })}</DialogTitle>
              <DialogDescription>
                {tr({
                  en: "These actions run on your device only. ExploreJO does not send your location to authorities.",
                  ar: "تعمل هذه الإجراءات على جهازك فقط. لا يرسل ExploreJO موقعك إلى الجهات الرسمية.",
                })}
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-2">
              {emergencyContacts.map((c) => (
                <Button
                  key={c.id}
                  asChild
                  className={`h-12 w-full justify-start gap-3 rounded-2xl text-sm ${
                    c.id === "911"
                      ? "bg-destructive text-destructive-foreground hover:bg-destructive/90"
                      : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
                  }`}
                >
                  <a href={`tel:${c.dial}`}>
                    <Phone className="size-4" aria-hidden="true" />
                    <span className="truncate">
                      {tr({ en: "Call", ar: "اتصل" })} {tr(c.name)} · {c.phone}
                    </span>
                  </a>
                </Button>
              ))}

              <Button
                variant="outline"
                className="h-12 w-full justify-start gap-3 rounded-2xl"
                onClick={getLocation}
                disabled={locating}
              >
                <MapPin className="size-4" aria-hidden="true" />
                {locating
                  ? tr({ en: "Getting location…", ar: "جارٍ تحديد الموقع…" })
                  : tr({ en: "Get my current location", ar: "حدد موقعي الحالي" })}
              </Button>

              {coords && (
                <div className="space-y-2 rounded-2xl border border-border bg-secondary/40 p-3">
                  <p className="text-xs text-muted-foreground">
                    {coords.lat.toFixed(5)}, {coords.lng.toFixed(5)}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <Button size="sm" className="h-10 rounded-full gap-2" onClick={shareLocation}>
                      <Share2 className="size-4" aria-hidden="true" />
                      {tr({ en: "Share location", ar: "شارك الموقع" })}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-10 rounded-full gap-2"
                      onClick={async () => {
                        await navigator.clipboard.writeText(mapsUrl!);
                        toast.success(tr({ en: "Copied.", ar: "تم النسخ." }));
                      }}
                    >
                      <Copy className="size-4" aria-hidden="true" />
                      {tr({ en: "Copy link", ar: "انسخ الرابط" })}
                    </Button>
                    <Button asChild size="sm" variant="outline" className="h-10 rounded-full gap-2">
                      <a href={mapsUrl!} target="_blank" rel="noopener noreferrer">
                        <MapPin className="size-4" aria-hidden="true" />
                        {tr({ en: "Open in Maps", ar: "افتح في الخرائط" })}
                      </a>
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
