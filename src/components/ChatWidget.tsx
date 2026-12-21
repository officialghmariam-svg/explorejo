import { Loader2, MessageSquareText, Send, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { Markdown } from "@/components/Markdown";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useGuideChat } from "@/hooks/useGuideChat";
import { useApp } from "@/lib/app-state";

/**
 * Floating Smart Q&A guide available on every screen. Shares the same
 * conversation engine (useGuideChat) as the full assistant page.
 */
export function ChatWidget() {
  const { t, lang } = useApp();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const greeting =
    lang === "en"
      ? "**Marhaba! 👋** Ask me anything about Jordan — places, buses, food or safety."
      : "**مرحبا! 👋** اسألني أي شي عن الأردن — أماكن، باصات، أكل أو السلامة.";
  const { messages, thinking, send } = useGuideChat(greeting);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) endRef.current?.scrollIntoView({ block: "end" });
  }, [messages, thinking, open]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const text = input;
    setInput("");
    void send(text);
  };

  return (
    <>
      {open && (
        <div className="fixed inset-x-3 bottom-[5.5rem] z-50 flex max-h-[70vh] flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-elegant sm:inset-x-auto sm:end-5 sm:w-[380px] lg:bottom-24">
          <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-3">
            <div>
              <p className="text-sm font-semibold">{t("chatTitle")}</p>
              <p className="text-[11px] text-muted-foreground">{t("chatSub")}</p>
            </div>
            <Button
              variant="ghost"
              size="icon"
              aria-label={t("close")}
              className="size-8 rounded-full"
              onClick={() => setOpen(false)}
            >
              <X className="size-4" />
            </Button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto px-4 py-3">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm ${
                  m.role === "user"
                    ? "ms-auto bg-accent-gradient text-accent-foreground"
                    : "border border-border bg-secondary/50"
                }`}
              >
                {m.role === "user" ? m.content : <Markdown>{m.content}</Markdown>}
              </div>
            ))}
            {thinking && (
              <p className="flex items-center gap-2 text-xs text-muted-foreground">
                <Loader2 className="size-3.5 animate-spin" /> …
              </p>
            )}
            <div ref={endRef} />
          </div>

          <form onSubmit={submit} className="flex items-center gap-2 border-t border-border p-3">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t("chatPlaceholder")}
              aria-label={t("chatPlaceholder")}
              className="rounded-full"
            />
            <Button type="submit" size="icon" aria-label={t("send")} className="size-10 shrink-0 rounded-full">
              <Send className="size-4" />
            </Button>
          </form>
        </div>
      )}

      <Button
        onClick={() => setOpen((v) => !v)}
        aria-label={t("chatTitle")}
        aria-expanded={open}
        className="fixed bottom-[5.5rem] end-4 z-50 size-12 rounded-full bg-accent-gradient text-accent-foreground shadow-elegant lg:bottom-6"
      >
        {open ? <X className="size-5" /> : <MessageSquareText className="size-5" />}
      </Button>
    </>
  );
}
