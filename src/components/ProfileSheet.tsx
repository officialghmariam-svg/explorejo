import { Link } from "@tanstack/react-router";
import { CalendarRange, LogOut, ScanLine, Trash2, UserRound } from "lucide-react";
import { useState, type ReactNode } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useApp } from "@/lib/app-state";

/** Profile drawer shown when the user is signed in (tapping the circular avatar). */
export function ProfileSheet({ children }: { children: ReactNode }) {
  const { t, lang, user, logout, savedItineraries, removeItinerary, scans } = useApp();
  const [open, setOpen] = useState(false);
  if (!user) return null;

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>{children}</SheetTrigger>
      <SheetContent side="right" className="w-[88%] max-w-sm overflow-y-auto">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-3">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-accent-gradient text-base font-bold text-accent-foreground">
              {user.name.slice(0, 1).toUpperCase()}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate">{user.name}</span>
              <span className="block truncate text-xs font-normal text-muted-foreground">
                {user.email || t("guestBadge")}
              </span>
            </span>
            <Badge variant="secondary" className="shrink-0">
              {user.guest ? t("guestBadge") : t("member")}
            </Badge>
          </SheetTitle>
          <SheetDescription className="sr-only">{t("myProfile")}</SheetDescription>
        </SheetHeader>

        <div className="space-y-5 px-4 pb-6">
          <section className="space-y-2">
            <h3 className="flex items-center gap-2 text-sm font-semibold">
              <CalendarRange className="size-4 text-accent" /> {t("savedTrips")}
            </h3>
            {savedItineraries.length === 0 ? (
              <p className="text-xs text-muted-foreground">{t("none")}</p>
            ) : (
              <ul className="space-y-2">
                {savedItineraries.map((it) => (
                  <li
                    key={it.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-border bg-secondary/40 p-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-medium">
                        {it.days} {t("days")} · {it.budgetPerDay} {t("jod")}/
                        {lang === "en" ? "day" : "يوم"}
                      </p>
                      <p className="truncate text-[11px] text-muted-foreground">
                        {it.startDate
                          ? `${it.startDate} → ${it.endDate ?? ""}`
                          : it.interests.join(" · ")}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <Badge variant="secondary">
                        {it.total} {t("jod")}
                      </Badge>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="size-8 rounded-full"
                        aria-label={t("remove")}
                        onClick={() => removeItinerary(it.id)}
                      >
                        <Trash2 className="size-3.5" />
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="space-y-2">
            <h3 className="flex items-center gap-2 text-sm font-semibold">
              <ScanLine className="size-4 text-accent" /> {t("scanHistory")}
            </h3>
            {scans.length === 0 ? (
              <p className="text-xs text-muted-foreground">{t("noScans")}</p>
            ) : (
              <ul className="space-y-1.5">
                {scans.map((s) => (
                  <li key={s.id} className="flex items-center gap-2 text-xs">
                    <ScanLine className="size-3.5 shrink-0 text-accent" />
                    <span className="truncate">{s.name}</span>
                    <span className="ms-auto shrink-0 text-[11px] text-muted-foreground">
                      {new Date(s.at).toLocaleDateString(lang === "ar" ? "ar-JO" : "en-GB")}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <div className="space-y-2">
            <Button asChild variant="outline" className="w-full rounded-full">
              <Link to="/profile" onClick={() => setOpen(false)}>
                <UserRound className="size-4" /> {t("fullProfile")}
              </Link>
            </Button>
            <Button
              variant="secondary"
              className="w-full rounded-full"
              onClick={() => {
                logout();
                setOpen(false);
              }}
            >
              <LogOut className="size-4" /> {t("logout")}
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
