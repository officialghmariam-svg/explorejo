import { dict } from "../src/lib/app-state";

const langs: Record<string, string> = {
  es: "Spanish (Spain)",
  fr: "French (France)",
  de: "German",
  it: "Italian",
  zh: "Chinese (Simplified, Mandarin)",
  ru: "Russian",
  hi: "Hindi (India)",
  ur: "Urdu (Pakistan)",
  ms: "Malay (Bahasa Melayu, Malaysia)",
  id: "Indonesian (Bahasa Indonesia)",
  sw: "Swahili (Kiswahili, Kenya)",
  fa: "Persian (Farsi, Iran)",
  tr: "Turkish",
};

const entries = Object.entries(dict).map(([k, v]) => [k, v.en] as const);
const chunks: (readonly [string, string])[][] = [];
for (let i = 0; i < entries.length; i += 60) chunks.push(entries.slice(i, i + 60));

async function translate(code: string, name: string, part: (readonly [string, string])[]) {
  const src = Object.fromEntries(part);
  const res = await fetch("https://generativelanguage.googleapis.com/v1beta/openai/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env["GEMINI_API_KEY"]}`,
    },
    body: JSON.stringify({
      model: process.env["GEMINI_TRANSLATION_MODEL"] || "gemini-3.5-flash-lite",
      messages: [
        {
          role: "user",
          content:
            `Translate the VALUES of this JSON UI string map into ${name} for a Jordan travel app. Keep the keys identical. Keep it short and natural for mobile UI, keep product names like ExploreJO, JETT, BRT, JOD, Petra, Jerash, Amman, Mansaf as-is (transliterate names only when that is standard in the language). Return ONLY JSON.\n\n` +
            JSON.stringify(src),
        },
      ],
      response_format: { type: "json_object" },
    }),
  });
  if (!res.ok) throw new Error(`${code} ${res.status} ${await res.text()}`);
  const json: any = await res.json();
  const text = json.choices?.[0]?.message?.content ?? "";
  const cleaned = text.replace(/^```(?:json)?/i, "").replace(/```$/, "").trim();
  return JSON.parse(cleaned) as Record<string, string>;
}

const out: Record<string, Record<string, string>> = {};
await Promise.all(
  Object.entries(langs).map(async ([code, name]) => {
    const merged: Record<string, string> = {};
    for (const part of chunks) {
      for (let attempt = 0; attempt < 3; attempt++) {
        try {
          Object.assign(merged, await translate(code, name, part));
          break;
        } catch (e) {
          if (attempt === 2) console.error("FAIL", code, String(e).slice(0, 200));
          await new Promise((r) => setTimeout(r, 1500 * (attempt + 1)));
        }
      }
    }
    out[code] = merged;
    console.error(code, Object.keys(merged).length, "/", entries.length);
  }),
);

const body = `/**
 * Auto-generated UI translations for ExploreJO's global language switcher.
 * English and Arabic live in \`dict\` inside app-state; these fill the rest.
 */
export const generatedTranslations: Record<string, Record<string, string>> = ${JSON.stringify(out, null, 2)};
`;
await Bun.write("src/lib/i18n-generated.ts", body);
console.error("written");
