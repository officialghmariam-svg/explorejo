import { dict } from "../src/lib/app-state";
import { generatedTranslations } from "../src/lib/i18n-generated";

const languages: Record<string, string> = {
  es: "Spanish (Spain)", fr: "French (France)", de: "German", it: "Italian",
  zh: "Chinese (Simplified, Mandarin)", ru: "Russian", hi: "Hindi (India)",
  ur: "Urdu (Pakistan)", ms: "Malay (Bahasa Melayu, Malaysia)", id: "Indonesian (Bahasa Indonesia)",
  sw: "Swahili (Kiswahili, Kenya)", fa: "Persian (Farsi, Iran)", tr: "Turkish",
};

const keys = Object.keys(dict);
const apiKeys = [
  process.env["GEMINI_API_KEY"],
  ...Array.from({ length: 9 }, (_, index) => process.env[`GEMINI_API_KEY_${index + 2}`]),
].filter((value): value is string => Boolean(value?.trim()));
const model = process.env["GEMINI_TRANSLATION_MODEL"] || "gemini-3.5-flash-lite";

if (!apiKeys.length) {
  throw new Error("Set GEMINI_API_KEY (and optionally GEMINI_API_KEY_2 … _10) before running i18n:fill.");
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function translate(language: string, source: Record<string, string>): Promise<Record<string, string>> {
  let lastError: unknown;
  for (const key of apiKeys) {
    try {
      const response = await fetch("https://generativelanguage.googleapis.com/v1beta/openai/chat/completions", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
        body: JSON.stringify({
          model,
          messages: [{
            role: "user",
            content:
              `Translate every JSON value into ${language} for ExploreJO, a Jordan travel app. Preserve every key exactly and return every key. Use short, natural mobile UI wording. Keep ExploreJO, JETT, BRT, JOD and official place/business names unchanged where appropriate. Do not leave untranslated English unless it is a proper name. Return ONLY valid JSON.\\n\\n` +
              JSON.stringify(source),
          }],
          response_format: { type: "json_object" },
        }),
        signal: AbortSignal.timeout(30_000),
      });
      if (!response.ok) {
        lastError = new Error(`Gemini translation failed: ${response.status} ${await response.text()}`);
        if (response.status === 429 || response.status >= 500) continue;
        throw lastError;
      }
      const body = await response.json() as { choices?: { message?: { content?: string } }[] };
      const raw = (body.choices?.[0]?.message?.content ?? "").replace(/^```(?:json)?/i, "").replace(/```$/, "").trim();
      const parsed = JSON.parse(raw) as Record<string, unknown>;
      const output = Object.fromEntries(
        Object.entries(parsed).filter(
          (entry): entry is [string, string] => typeof entry[1] === "string" && entry[1].trim().length > 0,
        ),
      );
      const missing = Object.keys(source).filter((keyName) => !output[keyName]);
      if (missing.length) throw new Error(`Gemini omitted ${missing.length} keys: ${missing.slice(0, 8).join(", ")}`);
      return Object.fromEntries(Object.keys(source).map((keyName) => [keyName, output[keyName]!]));
    } catch (error) {
      lastError = error;
      if (error instanceof Error && !/429|5\d\d/.test(error.message)) break;
    }
  }
  throw lastError instanceof Error ? lastError : new Error("Translation failed with every configured Gemini key.");
}

const output: Record<string, Record<string, string>> = Object.fromEntries(
  Object.entries(generatedTranslations).map(([code, values]) => [code, { ...values }]),
);

for (const [code, language] of Object.entries(languages)) {
  output[code] ??= {};
  let pass = 0;
  while (keys.some((keyName) => !output[code]![keyName]?.trim()) && pass < 12) {
    const missing = keys.filter((keyName) => !output[code]![keyName]?.trim());
    const batch = missing.slice(0, 50);
    const source = Object.fromEntries(batch.map((keyName) => [keyName, dict[keyName]!.en]));
    try {
      Object.assign(output[code]!, await translate(language, source));
      const completed = keys.length - keys.filter((keyName) => !output[code]![keyName]?.trim()).length;
      console.error(`${code}: ${completed}/${keys.length}`);
    } catch (error) {
      console.error(`Translation failed for ${code} (pass ${pass + 1}): ${String(error).slice(0, 250)}`);
      await sleep(2000 * (pass + 1));
    }
    pass += 1;
    await sleep(700);
  }
}

const incomplete = Object.entries(languages)
  .map(([code]) => ({ code, missing: keys.filter((keyName) => !output[code]?.[keyName]?.trim()) }))
  .filter((entry) => entry.missing.length > 0);

if (incomplete.length) {
  for (const entry of incomplete) {
    console.error(`${entry.code}: still missing ${entry.missing.length} keys: ${entry.missing.slice(0, 20).join(", ")}`);
  }
  throw new Error("Translations are incomplete. The existing generated file was not overwritten.");
}

const file = `/**
 * Auto-generated complete UI translations for ExploreJO.
 * Run bun run i18n:fill after changing the UI dictionary.
 */
export const generatedTranslations: Record<string, Record<string, string>> = ${JSON.stringify(output, null, 2)};
`;
await Bun.write("src/lib/i18n-generated.ts", file);
console.error("All 15 UI languages now cover every dictionary key.");
