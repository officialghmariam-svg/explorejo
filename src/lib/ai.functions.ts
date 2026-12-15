import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { runGuideChat, runLocalSearch, runTransitAdvice, runTripPlan, runVision } from "@/lib/ai-gateway.server";

const ChatInput = z.object({
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().min(1).max(4000),
      }),
    )
    .min(1)
    .max(40),
  context: z.object({
    lang: z.enum(["en", "ar"]),
    uiLang: z.string().max(8).optional(),
    landmark: z
      .object({ id: z.string(), name: z.string(), site: z.string() })
      .nullable()
      .optional(),
    itinerary: z.string().max(4000).nullable().optional(),
    location: z.object({ lat: z.number(), lng: z.number() }).nullable().optional(),
    interests: z.array(z.string()).max(12).optional(),
  }),
});

const VisionInput = z.object({
  image: z
    .string()
    .startsWith("data:image/")
    .max(8_000_000, "Image is too large — please use a photo under 6 MB."),
  lang: z.enum(["en", "ar"]),
  uiLang: z.string().max(8).optional(),
});

export const guideChat = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => ChatInput.parse(input))
  .handler(async ({ data }) => runGuideChat(data.messages, data.context));

export const recogniseLandmark = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => VisionInput.parse(input))
  .handler(async ({ data }) => runVision(data.image, data.lang, data.uiLang));

const PlanInput = z.object({
  days: z.number().int().min(1).max(21),
  budgetPerDay: z.number().min(10).max(2000),
  interests: z.array(z.string().max(60)).max(12),
  weather: z.string().max(1200).optional(),
  uiLang: z.string().max(8).optional(),
});

const SearchInput = z.object({
  query: z.string().min(2).max(120),
  city: z.string().max(60).optional(),
  uiLang: z.string().max(8).optional(),
});

export const planTrip = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => PlanInput.parse(input))
  .handler(async ({ data }) => runTripPlan(data.days, data.budgetPerDay, data.interests, data.weather, data.uiLang));

export const searchLocal = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => SearchInput.parse(input))
  .handler(async ({ data }) => runLocalSearch(data.query, data.city, data.uiLang));

const TransitInput = z.object({
  from: z.string().min(2).max(120),
  to: z.string().min(2).max(120),
  lang: z.enum(["en", "ar"]),
  uiLang: z.string().max(8).optional(),
  when: z.string().max(60).optional(),
});

export const transitAdvice = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => TransitInput.parse(input))
  .handler(async ({ data }) => runTransitAdvice(data.from, data.to, data.lang, data.uiLang, data.when));
