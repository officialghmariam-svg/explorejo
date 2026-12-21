import { Link } from "@tanstack/react-router";
import { Phone, ShieldCheck } from "lucide-react";

import { useApp } from "@/lib/app-state";

/** Professional footer with quick links, team page and emergency shortcut. */
export function SiteFooter() {
  const { tr } = useApp();

  const links = [
    { to: "/planner" as const, label: { en: "Trip Planner", ar: "مخطط الرحلات" } },
    { to: "/scan" as const, label: { en: "Vision Scan", ar: "المسح البصري" } },
    { to: "/transit" as const, label: { en: "Bus & Transit", ar: "الباصات والتنقل" } },
    { to: "/explore" as const, label: { en: "Local Crafts", ar: "الحرف المحلية" } },
    { to: "/safety" as const, label: { en: "Safety & Emergency", ar: "السلامة والطوارئ" } },
    { to: "/about" as const, label: { en: "About Us", ar: "من نحن" } },
  ];

  return (
    <footer className="mt-10 border-t border-border bg-surface-footer">
      <div className="gold-line w-full" aria-hidden="true" />
      <div className="mx-auto w-full max-w-[520px] space-y-5 px-5 py-8 md:max-w-3xl lg:max-w-7xl">
        <div className="grid gap-5 md:grid-cols-3">
          <div className="space-y-2">
            <p className="flex items-center gap-2 text-sm font-bold">
              ExploreJO
              <span className="gold-rule" aria-hidden="true" />
            </p>
            <p className="text-xs leading-relaxed text-muted-foreground">
              {tr({
                en: "An AI travel companion for Jordan — built by Waood Al-Khazaleh, Mariam Ghazzawi and Hala Abushendi.",
                ar: "رفيق سفر ذكي في الأردن — من إعداد وعود الخزاعلة ومريم الغزاوي وهالة أبوشندي.",
              })}
            </p>
          </div>

          <nav aria-label={tr({ en: "Footer", ar: "تذييل" })}>
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              {tr({ en: "Explore", ar: "استكشف" })}
            </p>
            <ul className="mt-2 grid grid-cols-2 gap-1.5">
              {links.map((l) => (
                <li key={l.to}>
                  <Link to={l.to} className="text-xs text-muted-foreground transition-colors hover:text-accent">
                    {tr(l.label)}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="space-y-2">
            <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              <ShieldCheck className="size-3.5" aria-hidden="true" />
              {tr({ en: "Emergency", ar: "الطوارئ" })}
            </p>
            <a
              href="tel:911"
              className="inline-flex items-center gap-2 rounded-full bg-destructive px-4 py-2 text-xs font-bold text-destructive-foreground"
            >
              <Phone className="size-3.5" aria-hidden="true" />
              {tr({ en: "Call 911", ar: "اتصل 911" })}
            </a>
            <p className="text-[11px] text-muted-foreground">
              {tr({
                en: "Tourist Police: +962 6 500 0080 · Ministry of Tourism: 080022200",
                ar: "الشرطة السياحية: ٠٠٨٠ ٥٠٠ ٦ ٩٦٢+ · وزارة السياحة: 080022200",
              })}
            </p>
          </div>
        </div>

        <p className="border-t border-border pt-4 text-[11px] text-muted-foreground">
          © {new Date().getFullYear()} ExploreJO. {tr({ en: "All rights reserved.", ar: "جميع الحقوق محفوظة." })}
        </p>
      </div>
    </footer>
  );
}
