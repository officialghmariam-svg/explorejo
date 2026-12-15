import { searchLocal } from "@/lib/ai.functions";
import type { LocalFind } from "@/lib/ai-types";
import { merchantKeywords, merchants } from "@/lib/jordan-data";
import { getActiveUiLang } from "@/lib/languages";

const norm = (s: string) =>
  s
    .toLowerCase()
    .replace(/[أإآ]/g, "ا")
    .replace(/[^a-z\u0600-\u06ff0-9 ]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

/** Fuzzy match over the curated directory — used instantly while AI results load. */
export function searchDirectory(query: string): LocalFind[] {
  const q = norm(query);
  if (!q) return merchants;
  const tokens = q.split(" ").filter(Boolean);
  return merchants.filter((m) => {
    const hay = norm(
      [m.name.en, m.name.ar, m.type.en, m.type.ar, m.blurb.en, m.blurb.ar, m.city, m.category, merchantKeywords[m.id] ?? ""].join(" "),
    );
    return tokens.some((tk) => hay.includes(tk) || (tk.length > 4 && hay.includes(tk.slice(0, -1))));
  });
}

/**
 * Live search for ANY dish, craft or market query. Falls back to the curated
 * directory when the AI finder can't be reached.
 */
export async function findLocalSpots(
  query: string,
  city?: string,
): Promise<{ results: LocalFind[]; source: "ai" | "fallback" }> {
  try {
    const res = await searchLocal({ data: { query, city, uiLang: getActiveUiLang() } });
    if (res.results.length) return res;
    return { results: [], source: "ai" };
  } catch {
    return { results: searchDirectory(query), source: "fallback" };
  }
}
