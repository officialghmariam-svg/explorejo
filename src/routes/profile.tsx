import { Link, createFileRoute } from "@tanstack/react-router";
import { LogOut, Moon, ScanLine, Sun, Trash2, UserRound, Volume2, VolumeX } from "lucide-react";

import { AuthDialog } from "@/components/AuthDialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { useApp } from "@/lib/app-state";

export const Route = createFileRoute("/profile")({
  head: () => ({
    meta: [
      { title: "Your Profile & Saved Trips — ExploreJO" },
      {
        name: "description",
        content:
          "Manage your ExploreJO account, saved Jordan itineraries, scanned landmarks, language and theme preferences.",
      },
      { property: "og:title", content: "Your Profile & Saved Trips — ExploreJO" },
      {
        property: "og:description",
        content: "Saved itineraries, scan history and app settings in one place.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:url", content: "/profile" },
    ],
    links: [{ rel: "canonical", href: "/profile" }],
  }),
  component: Profile,
});

function Profile() {
  const {
    t,
    lang,
    setLang,
    theme,
    toggleTheme,
    sfx,
    toggleSfx,
    user,
    logout,
    savedItineraries,
    removeItinerary,
    scans,
  } = useApp();

  return (
    <div className="mx-auto w-full max-w-3xl space-y-5 px-5 pt-5">
      <header className="flex items-center gap-3">
        <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-accent-gradient text-accent-foreground">
          <UserRound className="size-6" />
        </span>
        <div className="min-w-0">
          <h1 className="truncate text-xl font-bold">{user ? user.name : t("profile")}</h1>
          <p className="truncate text-xs text-muted-foreground">
            {user ? user.email || t("guestBadge") : t("authSub")}
          </p>
        </div>
        {user && (
          <Badge variant="secondary" className="ms-auto shrink-0">
            {user.guest ? t("guestBadge") : t("member")}
          </Badge>
        )}
      </header>

      {!user ? (
        <AuthDialog>
          <Button className="w-full rounded-full shadow-glow">{t("login")}</Button>
        </AuthDialog>
      ) : (
        <Button variant="outline" className="w-full rounded-full" onClick={logout}>
          <LogOut className="size-4" /> {t("logout")}
        </Button>
      )}

      <section className="space-y-3 rounded-2xl border border-border bg-card p-4">
        <h2 className="text-sm font-semibold">{t("accountSettings")}</h2>
        <div className="flex items-center justify-between">
          <span className="text-sm">{t("language")}</span>
          <div className="flex gap-1">
            {(["en", "ar"] as const).map((l) => (
              <Button key={l} size="sm" variant={lang === l ? "default" : "outline"} onClick={() => setLang(l)}>
                {l === "en" ? "English" : "العربية"}
              </Button>
            ))}
          </div>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-sm">{t("theme")}</span>
          <div className="flex items-center gap-2">
            <Sun className="size-4 text-muted-foreground" />
            <Switch checked={theme === "dark"} onCheckedChange={toggleTheme} />
            <Moon className="size-4 text-muted-foreground" />
          </div>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-sm">{t("sound")}</span>
          <div className="flex items-center gap-2">
            {sfx ? (
              <Volume2 className="size-4 text-accent" />
            ) : (
              <VolumeX className="size-4 text-muted-foreground" />
            )}
            <Switch checked={sfx} onCheckedChange={toggleSfx} aria-label={t("sound")} />
            <span className="text-[11px] text-muted-foreground">
              {sfx ? t("soundOn") : t("soundOff")}
            </span>
          </div>
        </div>
      </section>

      <section className="space-y-2 rounded-2xl border border-border bg-card p-4">
        <h2 className="text-sm font-semibold">{t("savedTrips")}</h2>
        {savedItineraries.length === 0 ? (
          <p className="text-xs text-muted-foreground">{t("none")}</p>
        ) : (
          <>
          <ul className="space-y-2">
            {savedItineraries.map((it) => (
              <li
                key={it.id}
                className="flex items-center justify-between gap-2 rounded-xl border border-border bg-secondary/40 p-3"
              >
                <div className="min-w-0">
                  <p className="truncate text-xs font-medium">
                    {it.days} {t("days")} · {it.budgetPerDay} {t("jod")}/{lang === "en" ? "day" : "يوم"}
                  </p>
                  <p className="truncate text-[11px] text-muted-foreground">{it.interests.join(" · ")}</p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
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
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-dashed border-accent/50 p-3">
            <div>
              <p className="text-xs font-semibold">
                {lang === "en" ? "How was your Jordan adventure? 🇯🇴" : "كيف كانت مغامرتك في الأردن؟ 🇯🇴"}
              </p>
              <p className="text-[11px] text-muted-foreground">
                {lang === "en"
                  ? "Share your experience with ExploreJO"
                  : "شاركنا تجربتك مع ExploreJO"}
              </p>
            </div>
            <Button asChild size="sm" variant="outline" className="rounded-full text-xs">
              <Link to="/feedback">{lang === "en" ? "Leave a Review" : "اترك تقييماً"}</Link>
            </Button>
          </div>
          </>
        )}
      </section>

      <section className="space-y-2 rounded-2xl border border-border bg-card p-4">
        <h2 className="text-sm font-semibold">{t("scanHistory")}</h2>
        {scans.length === 0 ? (
          <p className="text-xs text-muted-foreground">{t("noScans")}</p>
        ) : (
          <ul className="space-y-2">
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
    </div>
  );
}
