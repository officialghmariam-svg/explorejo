import { createFileRoute } from "@tanstack/react-router";
import {
  History as HistoryIcon,
  Plus,
  AlertCircle,
  Loader2,
  MapPin,
  Mic,
  Route as RouteIcon,
  ScanLine,
  Send,
  Square,
  Trash2,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { Markdown } from "@/components/Markdown";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useGuideChat } from "@/hooks/useGuideChat";
import { useApp } from "@/lib/app-state";
import { promptChips } from "@/lib/jordan-data";
import { requestLocation } from "@/lib/services/locationService";
import { speak, stopSpeaking, ttsSupported } from "@/lib/services/ttsService";
import { speechRecognitionSupported, startDictation } from "@/lib/services/speechService";

export const Route = createFileRoute("/assistant")({
  validateSearch: (search: Record<string, unknown>) => ({
    q: typeof search.q === "string" ? search.q : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Smart Voice & Text Travel Assistant — ExploreJO" },
      {
        name: "description",
        content:
          "Ask ExploreJO's bilingual AI travel companion about Petra, buses, food, costs and the Jordan Pass by voice or text.",
      },
      { property: "og:title", content: "Smart Voice & Text Travel Assistant — ExploreJO" },
      {
        property: "og:description",
        content: "A bilingual Jordan travel companion with voice input and spoken answers.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:url", content: "/assistant" },
    ],
    links: [{ rel: "canonical", href: "/assistant" }],
  }),
  component: Assistant,
});

function Waveform({ active }: { active: boolean }) {
  return (
    <div className="flex h-10 items-end justify-center gap-1">
      {Array.from({ length: 22 }).map((_, i) => (
        <span
          key={i}
          className={`w-1 rounded-full bg-accent transition-all ${active ? "animate-wave" : "opacity-30"}`}
          style={{ height: active ? undefined : "6px", animationDelay: `${i * 60}ms` }}
        />
      ))}
    </div>
  );
}

function ContextPanel() {
  const { t, tr, activeScan, activeItinerary, coords, locationStatus, setLocation } = useApp();
  const [pending, setPending] = useState(false);

  const share = async () => {
    setPending(true);
    try {
      const c = await requestLocation();
      setLocation(c, "granted");
    } catch (err) {
      setLocation(null, (err as Error).message === "denied" ? "denied" : "unavailable");
    } finally {
      setPending(false);
    }
  };

  return (
    <aside className="space-y-3 rounded-3xl border border-border bg-card/60 p-4">
      <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        {t("tripContext")}
      </h2>

      <div className="space-y-1.5 rounded-2xl border border-border bg-secondary/40 p-3">
        <p className="flex items-center gap-1.5 text-xs font-semibold">
          <ScanLine className="size-3.5 text-accent" /> {t("lastScanned")}
        </p>
        <p className="text-xs text-muted-foreground">{activeScan ? activeScan.name : t("noScans")}</p>
      </div>

      <div className="space-y-1.5 rounded-2xl border border-border bg-secondary/40 p-3">
        <p className="flex items-center gap-1.5 text-xs font-semibold">
          <RouteIcon className="size-3.5 text-accent" /> {t("activePlan")}
        </p>
        {activeItinerary ? (
          <ul className="space-y-0.5">
            {activeItinerary.plan.map((d) => (
              <li key={d.day} className="text-xs text-muted-foreground">
                {t("step")} {d.day} · {tr(d.title)}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-xs text-muted-foreground">{t("noPlan")}</p>
        )}
      </div>

      <div className="space-y-2 rounded-2xl border border-border bg-secondary/40 p-3">
        <p className="flex items-center gap-1.5 text-xs font-semibold">
          <MapPin className="size-3.5 text-accent" /> {t("useMyLocation")}
        </p>
        <p className="text-[11px] leading-relaxed text-muted-foreground">
          {locationStatus === "denied" ? t("locationDenied") : t("locationWhy")}
        </p>
        {coords ? (
          <Badge variant="secondary" className="text-[10px]">
            {t("locationOn")} · {coords.lat.toFixed(2)}, {coords.lng.toFixed(2)}
          </Badge>
        ) : (
          <Button size="sm" variant="outline" className="h-8 rounded-full text-xs" onClick={share} disabled={pending}>
            {pending ? <Loader2 className="size-3.5 animate-spin" /> : <MapPin className="size-3.5" />}
            {t("useMyLocation")}
          </Button>
        )}
      </div>
    </aside>
  );
}

function Assistant() {
  const { t, tr, lang, deleteChat, recordSearch } = useApp();
  const { q } = Route.useSearch();
  const greeting =
    lang === "en"
      ? "**Marhaba! 👋** I'm your ExploreJO travel companion. Ask me anything about Jordan — itineraries, Petra tickets, buses, food or customs — by text or voice."
      : "**مرحبا! 👋** أنا رفيقك في ExploreJO. اسألني أي شي عن الأردن — برامج، تذاكر البتراء، الباصات، الأكل أو العادات — كتابةً أو صوتاً.";

  const { messages, thinking, error, setError, send, reset, newChat, loadSession, sessions, sessionId } =
    useGuideChat(greeting, { persist: true });
  const [historyOpen, setHistoryOpen] = useState(false);
  const [input, setInput] = useState("");
  const [listening, setListening] = useState(false);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [autoSpeak, setAutoSpeak] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const stopDictation = useRef<(() => void) | null>(null);
  const prefilled = useRef<string | null>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, thinking]);

  useEffect(() => {
    if (!q || prefilled.current === q) return;
    prefilled.current = q;
    void send(q);
  }, [q, send]);

  useEffect(() => () => stopSpeaking(), []);

  const lastAssistant = messages.filter((m) => m.role === "assistant").at(-1);
  useEffect(() => {
    if (!autoSpeak || !lastAssistant || thinking) return;
    if (speakingId === lastAssistant.id) return;
    if (!ttsSupported()) return;
    setSpeakingId(lastAssistant.id);
    speak(lastAssistant.content, lang, { onEnd: () => setSpeakingId(null), onError: () => setSpeakingId(null) });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lastAssistant?.id, autoSpeak, thinking]);

  const toggleSpeech = (id: string, text: string) => {
    if (speakingId === id) {
      stopSpeaking();
      setSpeakingId(null);
      return;
    }
    if (!ttsSupported()) {
      setError(t("ttsUnsupported"));
      return;
    }
    setSpeakingId(id);
    speak(text, lang, { onEnd: () => setSpeakingId(null), onError: () => setSpeakingId(null) });
  };

  const toggleMic = () => {
    if (listening) {
      stopDictation.current?.();
      stopDictation.current = null;
      setListening(false);
      return;
    }
    if (!speechRecognitionSupported()) {
      setError(t("micUnsupported"));
      return;
    }
    setError(null);
    setListening(true);
    stopDictation.current = startDictation(lang, {
      onTranscript: (text) => setInput(text),
      onEnd: () => {
        setListening(false);
        stopDictation.current = null;
        inputRef.current?.focus();
      },
      onError: (code) => {
        setListening(false);
        stopDictation.current = null;
        setError(code === "not-allowed" || code === "service-not-allowed" ? t("micDenied") : t("micUnsupported"));
      },
    });
    if (!stopDictation.current) setListening(false);
  };

  const submit = (text: string) => {
    const clean = text.trim();
    if (!clean) return;
    recordSearch(clean, "assistant");
    setInput("");
    void send(clean);
  };

  return (
    <div className="mx-auto grid w-full max-w-6xl gap-4 px-5 pt-5 lg:grid-cols-[1fr_20rem]">
      <div className="flex min-h-[calc(100vh-11rem)] flex-col gap-4">
        <header className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-2xl font-bold">{t("assistantTitle")}</h1>
            <p className="text-sm text-muted-foreground">{t("assistantSub")}</p>
          </div>
          <div className="flex shrink-0 gap-1">
            <Button
              variant="ghost"
              size="icon"
              className="size-9 rounded-full border border-border"
              onClick={() => setHistoryOpen((o) => !o)}
              aria-label={t("chatHistory")}
            >
              <HistoryIcon className="size-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="size-9 rounded-full border border-border"
              onClick={() => {
                stopSpeaking();
                setSpeakingId(null);
                newChat();
                setHistoryOpen(false);
              }}
              aria-label={t("newChat")}
            >
              <Plus className="size-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="size-9 rounded-full border border-border"
              onClick={() => {
                setAutoSpeak((s) => !s);
                stopSpeaking();
                setSpeakingId(null);
              }}
              aria-label={t("voiceOutput")}
            >
              {autoSpeak ? <Volume2 className="size-4 text-accent" /> : <VolumeX className="size-4" />}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="size-9 rounded-full border border-border"
              onClick={() => {
                stopSpeaking();
                setSpeakingId(null);
                reset();
              }}
              aria-label={t("clearChat")}
            >
              <Trash2 className="size-4" />
            </Button>
          </div>
        </header>

        {historyOpen && (
          <div className="animate-rise space-y-2 rounded-3xl border border-border bg-card/60 p-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              {t("chatHistory")}
            </p>
            {sessions.length === 0 ? (
              <p className="text-xs text-muted-foreground">{t("noHistory")}</p>
            ) : (
              <ul className="max-h-56 space-y-1.5 overflow-y-auto">
                {sessions.map((c) => (
                  <li key={c.id} className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        stopSpeaking();
                        setSpeakingId(null);
                        loadSession(c.id);
                        setHistoryOpen(false);
                      }}
                      className={`min-w-0 flex-1 truncate rounded-xl border px-3 py-2 text-start text-xs transition-colors ${
                        c.id === sessionId ? "border-accent bg-secondary text-accent" : "border-border hover:bg-secondary/60"
                      }`}
                    >
                      {c.title || t("newChat")}
                    </button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="size-8 shrink-0 rounded-full"
                      aria-label={t("deleteChat")}
                      onClick={() => deleteChat(c.id)}
                    >
                      <Trash2 className="size-3.5" />
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        <div
          ref={scrollRef}
          className="flex-1 space-y-3 overflow-y-auto rounded-3xl border border-border bg-card/50 p-4"
        >
          {messages.map((m) => (
            <div key={m.id} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
              <div
                className={`max-w-[85%] animate-rise rounded-2xl px-3.5 py-2.5 ${
                  m.role === "user" ? "bg-primary text-primary-foreground" : "border border-border bg-secondary/50"
                }`}
              >
                {m.role === "user" ? (
                  <p className="text-sm">{m.content}</p>
                ) : (
                  <>
                    <Markdown>{m.content}</Markdown>
                    <div className="mt-2 flex items-center gap-2">
                      <button
                        onClick={() => toggleSpeech(m.id, m.content)}
                        className="flex items-center gap-1 rounded-full border border-border px-2 py-0.5 text-[10px] text-muted-foreground transition-colors hover:text-accent"
                      >
                        {speakingId === m.id ? <Square className="size-3" /> : <Volume2 className="size-3" />}
                        {speakingId === m.id ? t("stopAudio") : t("listen")}
                      </button>
                      {m.fallback && (
                        <span className="text-[10px] text-muted-foreground">{t("offlineAnswer")}</span>
                      )}
                    </div>
                  </>
                )}
              </div>
            </div>
          ))}
          {thinking && (
            <div className="flex w-fit items-center gap-2 rounded-2xl border border-border bg-secondary/50 px-3 py-2.5">
              <Loader2 className="size-3.5 animate-spin text-accent" />
              <span className="text-xs text-muted-foreground">{t("aiThinking")}</span>
            </div>
          )}
        </div>

        {error && (
          <p className="flex items-center gap-2 rounded-2xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive">
            <AlertCircle className="size-3.5 shrink-0" /> {error}
          </p>
        )}

        <div className="rounded-3xl border border-border bg-card p-3">
          <Waveform active={listening} />
          <p className="mt-1 text-center text-[11px] text-muted-foreground">
            {listening ? t("listening") : t("holdToTalk")}
          </p>
        </div>

        <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
          {promptChips.map((c) => (
            <button
              key={c.en}
              onClick={() => submit(tr(c))}
              className="shrink-0 rounded-full border border-border bg-secondary/60 px-3 py-1.5 text-[11px] transition-colors hover:border-accent hover:text-accent"
            >
              {tr(c)}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            submit(input);
          }}
          className="sticky bottom-2 flex items-center gap-2 rounded-full border border-border bg-background/90 p-2 backdrop-blur"
        >
          <Button
            type="button"
            variant={listening ? "default" : "outline"}
            size="icon"
            className={`size-10 shrink-0 rounded-full ${listening ? "animate-pulse-ring" : ""}`}
            onClick={toggleMic}
            aria-label={t("voiceInput")}
          >
            <Mic className="size-4" />
          </Button>
          <Input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={listening ? t("listening") : t("chatPlaceholder")}
            className="h-10 rounded-full border-0 bg-transparent"
          />
          <Button type="submit" size="icon" className="size-10 shrink-0 rounded-full" disabled={thinking}>
            {thinking ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
          </Button>
        </form>
      </div>

      <div className="hidden lg:block">
        <ContextPanel />
      </div>
    </div>
  );
}
