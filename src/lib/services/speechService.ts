import type { Lang } from "@/lib/ai-types";
import { getActiveUiLang, langDef } from "@/lib/languages";

type RecognitionLike = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start: () => void;
  stop: () => void;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((e: { error?: string }) => void) | null;
  onend: (() => void) | null;
};

type SpeechWindow = Window & {
  SpeechRecognition?: new () => RecognitionLike;
  webkitSpeechRecognition?: new () => RecognitionLike;
};

function ctor(): (new () => RecognitionLike) | undefined {
  if (typeof window === "undefined") return undefined;
  const w = window as SpeechWindow;
  return w.SpeechRecognition ?? w.webkitSpeechRecognition;
}

export function speechRecognitionSupported(): boolean {
  return Boolean(ctor());
}

export type DictationHandlers = {
  onTranscript: (text: string, isFinal: boolean) => void;
  onEnd?: () => void;
  onError?: (code: string) => void;
};

/** Starts browser dictation and returns a stop() handle, or null if unsupported. */
export function startDictation(lang: Lang, handlers: DictationHandlers): (() => void) | null {
  const Ctor = ctor();
  if (!Ctor) return null;
  const rec = new Ctor();
  const active = getActiveUiLang();
  rec.lang = lang === "ar" ? "ar-JO" : active !== "en" ? langDef(active).locale : "en-US";
  rec.continuous = false;
  rec.interimResults = true;

  rec.onresult = (event) => {
    let text = "";
    for (let i = 0; i < event.results.length; i += 1) text += event.results[i][0].transcript;
    handlers.onTranscript(text.trim(), false);
  };
  rec.onerror = (e) => handlers.onError?.(e.error ?? "unknown");
  rec.onend = () => handlers.onEnd?.();

  try {
    rec.start();
  } catch {
    handlers.onError?.("start_failed");
    return null;
  }
  return () => {
    try {
      rec.stop();
    } catch {
      /* already stopped */
    }
  };
}
