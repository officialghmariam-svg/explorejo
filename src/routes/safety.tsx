import { createFileRoute } from "@tanstack/react-router";
import {
  AlertTriangle,
  Building2,
  CloudSun,
  Compass,
  Headset,
  HeartPulse,
  Info,
  Landmark,
  Mountain,
  Phone,
  Search,
  ShieldAlert,
  ShieldCheck,
  Siren,
  Sun,
  Waves,
  WifiOff,
} from "lucide-react";
import { useMemo, useState } from "react";

import { SosDialog } from "@/components/SosDialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useOfflineSafety } from "@/hooks/useOfflineSafety";
import { useApp } from "@/lib/app-state";
import {
  adventureDisclaimer,
  adventureGuides,
  embassyCountries,
  emergencyContacts,
  findEmbassy,
  generalSafetyInfo,
  liveAlerts,
  medicalFacilities,
  medicalTypes,
} from "@/lib/safety-data";

export const Route = createFileRoute("/safety")({
  head: () => ({
    meta: [
      { title: "Safety & Emergency in Jordan — ExploreJO" },
      {
        name: "description",
        content:
          "Emergency numbers, Tourist Police, embassy directory, medical assistance and adventure safety guidance for travelers in Jordan.",
      },
      { property: "og:title", content: "Safety & Emergency in Jordan — ExploreJO" },
      {
        property: "og:description",
        content: "Call 911, reach the Tourist Police and follow safety guidance while exploring Jordan.",
      },
      { property: "og:url", content: "/safety" },
    ],
    links: [{ rel: "canonical", href: "/safety" }],
  }),
  component: Safety,
});

const contactIcons = { siren: Siren, shield: ShieldCheck, headset: Headset };
const guideIcons = { hiking: Mountain, canyon: Waves, mountain: Compass, desert: Sun };

const severityStyles: Record<string, string> = {
  info: "border-border bg-secondary/50",
  advisory: "border-gold-line bg-gold-soft/70",
  warning: "border-chart-1/40 bg-chart-1/10",
  danger: "border-destructive/40 bg-destructive/10",
};

function Safety() {
  const { tr } = useApp();
  const { online, contacts: offlineContacts, instructions } = useOfflineSafety();
  const [country, setCountry] = useState("");
  const [medQuery, setMedQuery] = useState("");
  const [medType, setMedType] = useState<string>("all");

  const embassy = country ? findEmbassy(country) : null;
  const selectedCountry = embassyCountries.find((c) => c.code === country) ?? null;

  const medResults = useMemo(
    () =>
      medicalFacilities.filter(
        (f) =>
          (medType === "all" || f.type === medType) &&
          (medQuery.trim() === "" ||
            `${f.name.en} ${f.name.ar}`.toLowerCase().includes(medQuery.trim().toLowerCase())),
      ),
    [medQuery, medType],
  );

  const alerts = liveAlerts.length > 0 ? liveAlerts : generalSafetyInfo;

  return (
    <div className="space-y-8 pb-10">
      {/* Hero + SOS */}
      <section className="px-5 pt-6">
        <div className="glass-panel gold-line-top space-y-4 rounded-3xl p-6">
          <Badge className="bg-accent-gradient text-accent-foreground">
            {tr({ en: "Safety & Emergency", ar: "السلامة والطوارئ" })}
          </Badge>
          <h1 className="text-2xl font-bold tracking-tight">
            {tr({ en: "Explore Jordan safely", ar: "استكشف الأردن بأمان" })}
          </h1>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {tr({
              en: "Official hotlines, embassy guidance, medical help and field safety advice — reachable in one tap, and the essentials stay available offline.",
              ar: "أرقام رسمية، إرشاد للسفارات، مساعدة طبية ونصائح سلامة ميدانية — بلمسة واحدة، والأساسيات تبقى متاحة دون إنترنت.",
            })}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <SosDialog />
            <Button asChild variant="outline" className="h-12 gap-2 rounded-full px-5">
              <a href="tel:911">
                <Phone className="size-4" aria-hidden="true" />
                {tr({ en: "Call 911", ar: "اتصل 911" })}
              </a>
            </Button>
          </div>
          {!online && (
            <p className="flex items-center gap-2 rounded-2xl border border-chart-1/40 bg-chart-1/10 p-3 text-xs">
              <WifiOff className="size-4 shrink-0" aria-hidden="true" />
              {tr({
                en: "You are offline. Emergency numbers and instructions below still work.",
                ar: "أنت دون اتصال. أرقام الطوارئ والتعليمات أدناه لا تزال تعمل.",
              })}
            </p>
          )}
        </div>
      </section>

      {/* Emergency contacts */}
      <section className="space-y-3 px-5" aria-labelledby="contacts-title">
        <h2 id="contacts-title" className="text-lg font-semibold">
          {tr({ en: "Emergency contacts", ar: "أرقام الطوارئ" })}
        </h2>
        <ul className="grid gap-3 md:grid-cols-3">
          {emergencyContacts.map((c) => {
            const Icon = contactIcons[c.icon];
            const urgent = c.category === "emergency";
            return (
              <li key={c.id} className="glass-panel rounded-2xl p-4">
                <div className="flex items-start gap-3">
                  <span
                    className={`grid size-10 shrink-0 place-items-center rounded-xl ${
                      urgent ? "bg-destructive/15 text-destructive" : "border border-gold-line bg-gold-soft text-accent"
                    }`}
                  >
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 space-y-1">
                    <p className="text-sm font-semibold leading-snug">{tr(c.name)}</p>
                    <p className="text-xs text-muted-foreground">{tr(c.description)}</p>
                  </div>
                </div>
                <Button
                  asChild
                  className={`mt-3 h-11 w-full gap-2 rounded-full ${
                    urgent ? "bg-destructive text-destructive-foreground hover:bg-destructive/90" : ""
                  }`}
                  variant={urgent ? "default" : "outline"}
                >
                  <a href={`tel:${c.dial}`} dir="ltr">
                    <Phone className="size-4" aria-hidden="true" />
                    {c.phone}
                  </a>
                </Button>
              </li>
            );
          })}
        </ul>
      </section>

      {/* Embassy directory */}
      <section className="space-y-3 px-5" aria-labelledby="embassy-title">
        <h2 id="embassy-title" className="flex items-center gap-2 text-lg font-semibold">
          <Landmark className="size-5 text-accent" aria-hidden="true" />
          {tr({ en: "Embassy directory", ar: "دليل السفارات" })}
        </h2>
        <div className="glass-panel space-y-3 rounded-2xl p-4">
          <label htmlFor="embassy-country" className="text-xs font-medium text-muted-foreground">
            {tr({ en: "Select your country", ar: "اختر بلدك" })}
          </label>
          <select
            id="embassy-country"
            value={country}
            onChange={(e) => setCountry(e.target.value)}
            className="h-11 w-full rounded-xl border border-input bg-input-bg px-3 text-sm text-foreground focus:border-ring focus:outline-none focus:ring-1 focus:ring-ring"
          >
            <option value="">{tr({ en: "— Choose a country —", ar: "— اختر بلداً —" })}</option>
            {embassyCountries.map((c) => (
              <option key={c.code} value={c.code}>
                {tr(c.name)}
              </option>
            ))}
          </select>

          {selectedCountry && !embassy && (
            <div className="space-y-2 rounded-xl border border-border bg-secondary/40 p-3 text-sm">
              <p className="font-medium">
                {tr({ en: "Embassy details not connected yet", ar: "بيانات السفارة غير متصلة بعد" })}
              </p>
              <p className="text-xs leading-relaxed text-muted-foreground">
                {tr({
                  en: "ExploreJO does not publish unverified embassy contacts. Search the official embassy of",
                  ar: "لا ينشر ExploreJO بيانات سفارات غير موثّقة. ابحث عن السفارة الرسمية لـ",
                })}{" "}
                {tr(selectedCountry.name)} {tr({ en: "in Jordan:", ar: "في الأردن:" })}
              </p>
              <Button asChild variant="outline" size="sm" className="h-10 rounded-full">
                <a
                  href={`https://www.google.com/search?q=${encodeURIComponent(`${selectedCountry.name.en} embassy in Jordan official`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {tr({ en: "Find official embassy", ar: "ابحث عن السفارة الرسمية" })}
                </a>
              </Button>
            </div>
          )}

          {embassy && (
            <div className="space-y-1 rounded-xl border border-border bg-secondary/40 p-3 text-sm">
              <p className="font-semibold">{tr(embassy.embassyName)}</p>
              {embassy.address && <p className="text-xs text-muted-foreground">{tr(embassy.address)}</p>}
              {embassy.emergencyPhone && (
                <Button asChild size="sm" className="mt-2 h-10 rounded-full gap-2">
                  <a href={`tel:${embassy.emergencyPhone}`} dir="ltr">
                    <Phone className="size-4" aria-hidden="true" />
                    {embassy.emergencyPhone}
                  </a>
                </Button>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Medical assistance */}
      <section className="space-y-3 px-5" aria-labelledby="medical-title">
        <h2 id="medical-title" className="flex items-center gap-2 text-lg font-semibold">
          <HeartPulse className="size-5 text-accent" aria-hidden="true" />
          {tr({ en: "Medical assistance", ar: "المساعدة الطبية" })}
        </h2>
        <div className="glass-panel space-y-3 rounded-2xl p-4">
          <div className="relative">
            <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={medQuery}
              onChange={(e) => setMedQuery(e.target.value)}
              placeholder={tr({ en: "Search hospitals or clinics", ar: "ابحث عن مستشفيات أو عيادات" })}
              className="h-11 rounded-xl ps-9"
              aria-label={tr({ en: "Search medical facilities", ar: "ابحث عن مرافق طبية" })}
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {medicalTypes.map((m) => (
              <button
                key={m.value}
                type="button"
                onClick={() => setMedType(m.value)}
                aria-pressed={medType === m.value}
                className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                  medType === m.value
                    ? "border-gold-line bg-gold-soft text-accent"
                    : "border-border text-muted-foreground hover:border-gold-line hover:text-foreground"
                }`}
              >
                {tr(m.label)}
              </button>
            ))}
          </div>

          {medResults.length === 0 ? (
            <div className="space-y-2 rounded-xl border border-border bg-secondary/40 p-3">
              <p className="flex items-center gap-2 text-sm font-medium">
                <Info className="size-4" aria-hidden="true" />
                {tr({ en: "Facility directory not connected yet", ar: "دليل المرافق غير متصل بعد" })}
              </p>
              <p className="text-xs leading-relaxed text-muted-foreground">
                {tr({
                  en: "For any medical emergency call 911 — ambulance and Civil Defense respond nationwide. For non-urgent care, search nearby facilities on Maps.",
                  ar: "لأي طارئ طبي اتصل بـ 911 — الإسعاف والدفاع المدني يغطيان جميع المناطق. للحالات غير العاجلة ابحث عن المرافق القريبة على الخرائط.",
                })}
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                <Button
                  asChild
                  size="sm"
                  className="h-10 rounded-full gap-2 bg-destructive text-destructive-foreground hover:bg-destructive/90"
                >
                  <a href="tel:911">
                    <Siren className="size-4" aria-hidden="true" />
                    911
                  </a>
                </Button>
                <Button asChild size="sm" variant="outline" className="h-10 rounded-full gap-2">
                  <a
                    href="https://www.google.com/maps/search/hospital+near+me"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Building2 className="size-4" aria-hidden="true" />
                    {tr({ en: "Hospitals near me", ar: "مستشفيات قريبة" })}
                  </a>
                </Button>
                <Button asChild size="sm" variant="outline" className="h-10 rounded-full gap-2">
                  <a
                    href="https://www.google.com/maps/search/pharmacy+near+me"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {tr({ en: "Pharmacies near me", ar: "صيدليات قريبة" })}
                  </a>
                </Button>
              </div>
            </div>
          ) : (
            <ul className="space-y-2">
              {medResults.map((f) => (
                <li key={f.id} className="rounded-xl border border-border bg-card p-3 text-sm">
                  <p className="font-medium">{tr(f.name)}</p>
                  {f.address && <p className="text-xs text-muted-foreground">{tr(f.address)}</p>}
                  {f.phone && (
                    <Button asChild size="sm" variant="outline" className="mt-2 h-10 rounded-full gap-2">
                      <a href={`tel:${f.phone}`} dir="ltr">
                        <Phone className="size-4" aria-hidden="true" />
                        {f.phone}
                      </a>
                    </Button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* Safety alerts */}
      <section className="space-y-3 px-5" aria-labelledby="alerts-title">
        <h2 id="alerts-title" className="flex items-center gap-2 text-lg font-semibold">
          <CloudSun className="size-5 text-accent" aria-hidden="true" />
          {tr({ en: "Safety alerts & conditions", ar: "تنبيهات السلامة والظروف" })}
        </h2>
        <p className="text-xs text-muted-foreground">
          {liveAlerts.length > 0
            ? tr({ en: "Live alerts from connected sources.", ar: "تنبيهات مباشرة من مصادر متصلة." })
            : tr({
                en: "General safety information — not a live government feed. Always follow official instructions on the ground.",
                ar: "معلومات سلامة عامة — وليست تغذية رسمية مباشرة. اتبع دائماً التعليمات الرسمية في الموقع.",
              })}
        </p>
        <ul className="grid gap-3 md:grid-cols-2">
          {alerts.map((a) => (
            <li key={a.id} className={`rounded-2xl border p-4 ${severityStyles[a.severity]}`}>
              <div className="flex items-start gap-3">
                <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                <div className="space-y-1">
                  <p className="text-sm font-semibold">{tr(a.title)}</p>
                  <p className="text-xs leading-relaxed text-muted-foreground">{tr(a.description)}</p>
                  <p className="text-[11px] text-muted-foreground">
                    {tr({ en: "Area:", ar: "المنطقة:" })} {tr(a.affectedArea)} · {tr(a.source)}
                  </p>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* Adventure safety */}
      <section className="space-y-3 px-5" aria-labelledby="adventure-title">
        <h2 id="adventure-title" className="flex items-center gap-2 text-lg font-semibold">
          <Mountain className="size-5 text-accent" aria-hidden="true" />
          {tr({ en: "Adventure safety", ar: "سلامة المغامرات" })}
        </h2>
        <ul className="grid gap-3 md:grid-cols-2">
          {adventureGuides.map((g) => {
            const Icon = guideIcons[g.icon];
            return (
              <li key={g.id} className="glass-panel rounded-2xl p-4">
                <p className="flex items-center gap-2 text-sm font-semibold">
                  <Icon className="size-4 text-accent" aria-hidden="true" />
                  {tr(g.title)}
                </p>
                <ul className="mt-2 space-y-1.5">
                  {g.tips.map((tip) => (
                    <li key={tip.en} className="flex gap-2 text-xs text-muted-foreground">
                      <span aria-hidden="true" className="text-accent">
                        •
                      </span>
                      {tr(tip)}
                    </li>
                  ))}
                </ul>
              </li>
            );
          })}
        </ul>
        <p className="rounded-2xl border border-border bg-secondary/40 p-3 text-xs leading-relaxed text-muted-foreground">
          {tr(adventureDisclaimer)}
        </p>
      </section>

      {/* Offline essentials */}
      <section className="space-y-3 px-5" aria-labelledby="offline-title">
        <h2 id="offline-title" className="flex items-center gap-2 text-lg font-semibold">
          <ShieldAlert className="size-5 text-accent" aria-hidden="true" />
          {tr({ en: "If you have no connection", ar: "إذا لم يتوفر اتصال" })}
        </h2>
        <div className="glass-panel space-y-3 rounded-2xl p-4">
          <ol className="space-y-2">
            {instructions.map((i, idx) => (
              <li key={i.en} className="flex gap-3 text-xs leading-relaxed text-muted-foreground">
                <span className="grid size-5 shrink-0 place-items-center rounded-full border border-gold-line bg-gold-soft text-[10px] font-bold text-accent">
                  {idx + 1}
                </span>
                {tr(i)}
              </li>
            ))}
          </ol>
          <div className="flex flex-wrap gap-2 border-t border-border pt-3">
            {offlineContacts.map((c) => (
              <a
                key={c.id}
                href={`tel:${c.dial}`}
                dir="ltr"
                className="rounded-full border border-border px-3 py-1.5 text-xs font-semibold text-accent"
              >
                {c.phone}
              </a>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
