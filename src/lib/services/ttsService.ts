import type { Lang } from "@/lib/ai-types";
import { getActiveUiLang, langDef } from "@/lib/languages";

/** Browser SpeechSynthesis wrapper with reliable Arabic voice selection. */
export function ttsSupported(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

const ARABIC = /[\u0600-\u06ff]/;

/** Detects the language of the text itself, so mixed replies still sound right. */
export function detectLang(text: string, uiLang: Lang): Lang {
  const arabic = (text.match(/[\u0600-\u06ff]/g) ?? []).length;
  const latin = (text.match(/[a-zA-Z]/g) ?? []).length;
  if (arabic > 4 && arabic >= latin) return "ar";
  if (latin > 4 && latin > arabic) return "en";
  return uiLang;
}

/** Voices load asynchronously in Chrome — wait for the first non-empty list. */
export function loadVoices(timeoutMs = 1500): Promise<SpeechSynthesisVoice[]> {
  return new Promise((resolve) => {
    if (!ttsSupported()) return resolve([]);
    const now = window.speechSynthesis.getVoices();
    if (now.length) return resolve(now);
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      resolve(window.speechSynthesis.getVoices());
    };
    window.speechSynthesis.addEventListener("voiceschanged", finish, { once: true });
    window.setTimeout(finish, timeoutMs);
  });
}

const arPreference = ["ar-jo", "ar-ps", "ar-sa", "ar-eg", "ar-lb", "ar-ae", "ar"];

/** Picks the closest Jordanian/Levantine Arabic voice, then any Arabic voice. */
export function pickVoice(lang: Lang, voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | undefined {
  const list = voices.filter((v) => v.lang);
  if (lang === "ar") {
    for (const tag of arPreference) {
      const hit =
        list.find((v) => v.lang.toLowerCase().replace("_", "-").startsWith(tag) && v.localService) ??
        list.find((v) => v.lang.toLowerCase().replace("_", "-").startsWith(tag));
      if (hit) return hit;
    }
    return list.find((v) => /arab|عربي/i.test(v.name));
  }
  return (
    list.find((v) => v.lang.toLowerCase().startsWith("en-us")) ??
    list.find((v) => v.lang.toLowerCase().startsWith("en"))
  );
}

/** True when the device has no Arabic voice installed at all. */
export async function hasVoiceFor(lang: Lang): Promise<boolean> {
  const voices = await loadVoices();
  return Boolean(pickVoice(lang, voices));
}

export function stripMarkdown(text: string): string {
  return text
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/\[(.*?)\]\(.*?\)/g, "$1")
    .replace(/[*_#>`|]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export type SpeakHandlers = {
  onEnd?: () => void;
  onError?: () => void;
  onBoundary?: (charIndex: number) => void;
  /** Fired when no voice for the requested language exists on the device. */
  onMissingVoice?: (lang: Lang) => void;
};

/** Long replies are split so mobile engines don't truncate mid-sentence. */
function chunk(text: string): string[] {
  const parts: string[] = [];
  let current = "";
  for (const sentence of text.split(/(?<=[.!?؟۔،]|\n)\s+/)) {
    if ((current + " " + sentence).trim().length > 220) {
      if (current.trim()) parts.push(current.trim());
      current = sentence;
    } else {
      current += ` ${sentence}`;
    }
  }
  if (current.trim()) parts.push(current.trim());
  return parts.length ? parts : [text];
}

export async function speak(text: string, uiLang: Lang, handlers: SpeakHandlers = {}): Promise<boolean> {
  if (!ttsSupported()) return false;
  stopSpeaking();
  const clean = stripMarkdown(text);
  const lang = detectLang(clean, uiLang);
  const voices = await loadVoices();
  let voice = pickVoice(lang, voices);
  let bcp = lang === "ar" ? (voice?.lang && ARABIC.test(clean) ? voice.lang : "ar-JO") : "en-US";

  // One of the extra UI languages: speak with that language's voice. Urdu and
  // Persian use Arabic script, so they must not fall through to the Arabic voice.
  const active = getActiveUiLang();
  if (active !== "en" && active !== "ar") {
    const def = langDef(active);
    if (def.dir === "rtl" || lang !== "ar") {
      const want = def.locale.toLowerCase();
      const norm = (v: SpeechSynthesisVoice) => v.lang.toLowerCase().replace("_", "-");
      voice = voices.find((v) => norm(v) === want) ?? voices.find((v) => norm(v).startsWith(want.slice(0, 2)));
      bcp = def.locale;
    }
  } else if (lang === "ar" && !voice) {
    handlers.onMissingVoice?.("ar");
  }
  const pieces = chunk(clean);
  let offset = 0;

  pieces.forEach((piece, i) => {
    const u = new SpeechSynthesisUtterance(piece);
    u.lang = bcp;
    if (voice) u.voice = voice;
    u.rate = lang === "ar" ? 0.92 : 0.98;
    u.pitch = 1;
    const base = offset;
    offset += piece.length + 1;
    u.onboundary = (e) => handlers.onBoundary?.(base + e.charIndex);
    u.onerror = () => handlers.onError?.();
    if (i === pieces.length - 1) u.onend = () => handlers.onEnd?.();
    window.speechSynthesis.speak(u);
  });
  return true;
}

export function pauseSpeaking() {
  if (ttsSupported()) window.speechSynthesis.pause();
}

export function resumeSpeaking() {
  if (ttsSupported()) window.speechSynthesis.resume();
}

export function stopSpeaking() {
  if (ttsSupported()) window.speechSynthesis.cancel();
}

/** Rough narration length used for the audio-guide progress bar. */
export function estimateDurationSeconds(text: string): number {
  const words = stripMarkdown(text).split(" ").filter(Boolean).length;
  return Math.max(20, Math.round((words / 150) * 60));
}
