import { guideChat } from "@/lib/ai.functions";
import type { ChatMessage, ChatResult, GuideContext } from "@/lib/ai-types";
import { answerQuestion } from "@/lib/jordan-data";
import { getActiveUiLang } from "@/lib/languages";

/**
 * Single entry point the UI uses to talk to the AI travel companion.
 * Falls back to the offline knowledge base if the network/provider fails so the
 * chat never dead-ends.
 */
export async function askGuide(messages: ChatMessage[], context: GuideContext): Promise<ChatResult> {
  try {
    return await guideChat({ data: { messages, context: { ...context, uiLang: context.uiLang ?? getActiveUiLang() } } });
  } catch {
    const lastUser = [...messages].reverse().find((m) => m.role === "user");
    return { text: answerQuestion(lastUser?.content ?? "", context.lang), source: "fallback" };
  }
}
