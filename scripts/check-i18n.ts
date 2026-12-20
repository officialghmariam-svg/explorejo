import { dict } from "../src/lib/app-state";
import { generatedTranslations } from "../src/lib/i18n-generated";
import { LANGUAGES } from "../src/lib/languages";

const keys = Object.keys(dict);
const incomplete = LANGUAGES
  .filter((language) => language.code !== "en" && language.code !== "ar")
  .flatMap((language) => {
    const translations = generatedTranslations[language.code] ?? {};
    const missing = keys.filter((keyName) => !translations[keyName]?.trim());
    return missing.length ? [{ language: language.code, missing }] : [];
  });

if (incomplete.length) {
  for (const entry of incomplete) {
    console.error(entry.language + ": missing " + entry.missing.length + "/" + keys.length + " keys");
  }
  throw new Error("UI translations are incomplete. Run bun run i18n:fill.");
}

console.log("All " + LANGUAGES.length + " languages cover all " + keys.length + " dictionary entries.");
}
