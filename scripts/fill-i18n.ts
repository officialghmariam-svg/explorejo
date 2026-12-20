import { dict } from "../src/lib/app-state";
import { generatedTranslations } from "../src/lib/i18n-generated";

const langs: Record<string, string> = {
  es: "Spanish (Spain)", fr: "French (France)", de: "German", it: "Italian",
  zh: "Chinese (Simplified, Mandarin)", ru: "Russian", hi: "Hindi (India)",
  ur: "Urdu (Pakistan)", ms: "Malay (Bahasa Melayu, Malaysia)",
  id: "Indonesian (Bahasa Indonesia)", sw: "Swahili (Kiswahili, Kenya)", fa: "Persian (Farsi, Iran)",
};

async function translate(name: string, src: Record<string, string>) {
  const res = await fetch("https://generativelanguage.googleapis.com/v1beta/openai/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env["GEMINI_API_KEY"]}` },
    body: JSON.stringify({
      model: "gemini-3.6-flash",
      messages: [{ role: "user", content:
        `Translate the VALUES of this JSON UI string map into ${name} for a Jordan travel app. Keep keys identical. Short, natural mobile UI wording. Keep ExploreJO, JETT, BRT, JOD, Petra, Jerash, Amman, Mansaf as proper names. Return ONLY JSON.\n\n` + JSON.stringify(src) }],
      response_format: { type: "json_object" },
    }),
  });
  if (!res.ok) throw new Error(`${res.status}`);
  const json: any = await res.json();
  const text = (json.choices?.[0]?.message?.content ?? "").replace(/^```(?:json)?/i, "").replace(/```$/, "").trim();
  return JSON.parse(text) as Record<string, string>;
}

const out = { ...generatedTranslations };
const keys = Object.keys(dict);
for (const [code, name] of Object.entries(langs)) {
  out[code] = { ...(out[code] ?? {}) };
  for (let pass = 0; pass < 8; pass++) {
    const missing = keys.filter((k) => !out[code]![k]);
    if (!missing.length) break;
    const part = missing.slice(0, 60);
    const src = Object.fromEntries(part.map((k) => [k, dict[k]!.en]));
    try {
      Object.assign(out[code]!, await translate(name, src));
    } catch (e) {
      await new Promise((r) => setTimeout(r, 6000));
    }
    await new Promise((r) => setTimeout(r, 1200));
  }
  console.error(code, Object.keys(out[code]!).length, "/", keys.length);
}
await Bun.write("src/lib/i18n-generated.ts", `/**
 * Auto-generated UI translations for ExploreJO's global language switcher.
 * English and Arabic live in \`dict\` inside app-state; these fill the rest.
 */
export const generatedTranslations: Record<string, Record<string, string>> = ${JSON.stringify(out, null, 2)};
`);
console.error("written");
