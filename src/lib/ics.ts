import type { Itinerary } from "@/lib/app-state";

function esc(v: string): string {
  return v.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
}

function stamp(iso: string, time: string): string {
  return `${iso.replace(/-/g, "")}T${time}00`;
}

function utcStamp(d = new Date()): string {
  return `${d.toISOString().replace(/[-:]/g, "").split(".")[0]}Z`;
}

/**
 * Builds an importable .ics file: one all-day-ish event per itinerary day plus a
 * 24h-before reminder alarm on each event.
 */
export function itineraryToIcs(it: Itinerary, dates: string[], lang: "en" | "ar"): string {
  const lines: string[] = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//ExploreJO//Trip Planner//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    `X-WR-CALNAME:${esc(lang === "ar" ? "رحلة ExploreJO" : "ExploreJO Jordan Trip")}`,
  ];

  it.plan.forEach((d, i) => {
    const date = dates[i];
    if (!date) return;
    const body = [
      ...d.items.map((x) => `• ${x[lang]}`),
      `🍽️ ${d.food.name} — ${d.food.dish[lang]} (~${d.food.price} JOD)`,
      `☕ ${d.rest[lang]}`,
      `💰 ~${d.cost} JOD`,
    ].join("\n");

    lines.push(
      "BEGIN:VEVENT",
      `UID:${it.id}-day${d.day}@explorejo`,
      `DTSTAMP:${utcStamp()}`,
      `DTSTART;TZID=Asia/Amman:${stamp(date, "0900")}`,
      `DTEND;TZID=Asia/Amman:${stamp(date, "1900")}`,
      `SUMMARY:${esc(`ExploreJO · Day ${d.day} — ${d.title[lang]}`)}`,
      `LOCATION:${esc(d.place)}`,
      `DESCRIPTION:${esc(body)}`,
      "BEGIN:VALARM",
      "TRIGGER:-P1D",
      "ACTION:DISPLAY",
      `DESCRIPTION:${esc(lang === "ar" ? `تذكير: غداً ${d.title.ar}` : `Reminder: tomorrow — ${d.title.en}`)}`,
      "END:VALARM",
      "END:VEVENT",
    );
  });

  lines.push("END:VCALENDAR");
  return lines.join("\r\n");
}

export function downloadIcs(filename: string, content: string): void {
  const blob = new Blob([content], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
