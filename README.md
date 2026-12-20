# ExploreJO — AI-Powered Smart Tourism Platform for Jordan

<p align="center">
  <strong>Discover Jordan like never before.</strong><br/>
  AI trip planning, landmark recognition, local food & crafts discovery, public transit routing, and a bilingual voice travel companion — all in one mobile-first web application.
</p>

---

## Table of Contents

1. [Overview](#overview)
2. [System Architecture](#system-architecture)
3. [Tech Stack](#tech-stack)
4. [Features Breakdown](#features-breakdown)
5. [Project Structure](#project-structure)
6. [Setup Instructions](#setup-instructions)
7. [Environment Variables](#environment-variables)
8. [API Integration Guide](#api-integration-guide)
9. [Deployment](#deployment)
10. [Contributing](#contributing)

---

## Overview

ExploreJO is a modern, full-stack web application designed to help tourists plan, navigate, and experience Jordan. It combines a rich local knowledge base with a server-side AI gateway to deliver dynamic, context-aware travel assistance.

Key capabilities include:

- **AI Trip Planner**: generates unique, day-by-day itineraries based on duration, budget, interests, weather, and selected date range.
- **Smart Vision Scanner**: identifies Jordanian landmarks from camera photos or uploaded images and provides an audio guide-style narration.
- **Smart Mobility**: calculates public/private transit routes and fares between Jordanian cities and landmarks, with direct Google Maps navigation.
- **Local Food & Crafts Explorer**: searches for dishes, markets, and artisan workshops using a live AI-powered engine.
- **Voice & Text AI Assistant**: bilingual travel companion with speech recognition, text-to-speech, and persistent chat history.
- **Multi-Language Support**: UI and AI responses support 15+ global languages with a top-nav switcher.
- **User Profiles & Authentication**: guest and authenticated sessions with itinerary and scan history.
- **Calendar Export**: add generated itineraries to the device calendar via ICS files.

---

## System Architecture

ExploreJO is built on a **serverless, edge-ready architecture** using TanStack Start v1. The app is designed to run on a Vite-powered SSR/SSG pipeline with a Cloudflare Worker-compatible runtime.

```text
┌──────────────────────────────────────────────────────────────────┐
│                         Client Layer                              │
│  React 19 + TanStack Router + Tailwind CSS + shadcn/ui components │
│  ├─ Routes (planner, scan, explore, transit, assistant, profile) │
│  ├─ Global state (app-state.tsx) with localStorage persistence   │
│  ├─ Speech recognition / TTS (Web Speech API)                    │
│  └─ Camera/file capture for vision scanning                      │
├──────────────────────────────────────────────────────────────────┤
│                        Server Function Layer                      │
│  createServerFn RPC handlers (src/lib/*.functions.ts)             │
│  ├─ guideChat()        → AI travel companion                     │
│  ├─ recogniseLandmark() → Vision landmark recognition            │
│  ├─ planTrip()         → Dynamic itinerary generation            │
│  └─ searchLocal()      → Food, crafts & markets search           │
├──────────────────────────────────────────────────────────────────┤
│                        AI Gateway Layer                           │
│  Google Gemini API (gemini-3.8-flash, Flash-Lite backup)          │
│  Several keys, tried in turn when one hits its limit             │
│  Structured outputs via JSON Schema for trips, search, vision     │
├──────────────────────────────────────────────────────────────────┤
│                        Data & Service Layer                      │
│  Local knowledge bases: jordan-places, transit-engine, weather    │
│  Firebase: auth (email + Google), Firestore user data & reviews   │
│  External APIs: Google Maps URLs, Wikimedia Commons images        │
└──────────────────────────────────────────────────────────────────┘
```

### Data Flow

1. User action in the UI invokes a TanStack server function or client service.
2. Server functions validate input with Zod and call the AI gateway or local engine.
3. The AI gateway returns structured JSON; the server parses, sanitizes, and returns it.
4. The client renders the result, updates global state, and persists chat/history/itineraries to localStorage and Firestore.
5. Google Maps links and Wikimedia photos are composed client-side from shared utilities.

---

## Tech Stack

| Layer | Technology | Purpose |
|-------|------------|---------|
| Framework | [TanStack Start v1](https://tanstack.com/start) | Full-stack React framework with SSR/SSG, file-based routing, and server functions |
| UI Library | [React 19](https://react.dev) | Component model and concurrent features |
| Styling | [Tailwind CSS v4](https://tailwindcss.com) | Utility-first responsive design |
| Components | [shadcn/ui](https://ui.shadcn.com) | Accessible UI primitives (sheets, cards, dialogs, etc.) |
| Build Tool | [Vite 8](https://vitejs.dev) | Fast development and production bundling |
| Validation | [Zod](https://zod.dev) | Runtime input validation for server functions |
| AI | [Google Gemini API](https://ai.google.dev) | gemini-3.8-flash, with gemini-3.5-flash-lite as backup |
| Auth / Database | [Firebase](https://firebase.google.com) | Authentication and Firestore |
| Hosting | [Vercel](https://vercel.com) | Deployment from the `main` branch |
| Speech | [Web Speech API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API) | Browser-native STT and TTS |
| Maps | Google Maps URLs | Search and directions deep links |
| Calendar | ICS file generation | Export itineraries to calendar apps |

---

## Features Breakdown

### 1. AI Trip Planner

- Dynamic number inputs for trip duration and daily budget.
- Custom interest text input.
- Date range selector via `react-day-picker`.
- Weather-aware scheduling (indoor activities on hot/rainy days, sunrise/sunset desert trips).
- Budget tier logic (Shoestring → Luxury) affects transport, accommodation, and dining.
- Unique itineraries per generation using AI temperature and prompt variation.
- Direct Google Maps links and "Add to Calendar" ICS export for each day.

### 2. Smart Vision Scanner

- Native camera capture or file upload.
- Real landmark identification via the AI gateway using a structured JSON schema.
- Expanded landmark catalog (Petra, Jerash, Amman Citadel, Wadi Rum, Kerak Castle, etc.).
- Real Wikimedia Commons photos for sample images and results.
- Audio guide narration with bilingual text-to-speech.
- Scan history stored in app state.

### 3. Smart Mobility & Transit

- Free-form autocomplete for origin and destination using the local Jordan places database.
- Distance-based fare calculation for public/private transit options.
- Dynamic "Open Route in Google Maps" links.
- Route summaries with duration, cost, and mode recommendations.

### 4. Local Food & Crafts Explorer

- Live search bar for dishes (Mansaf, Knafeh, Zarb) and crafts (mosaics, keffiyehs, ceramics).
- AI-powered results with ratings, price level, city, and category.
- Map links for every result.
- Filtered by category: food, craft, or market.

### 5. Voice & Text AI Assistant

- Full-page travel assistant route (`/assistant`).
- Voice waveform animation during recording.
- Bilingual chat with memory (last 16 messages) and persistent history.
- Context-aware responses based on scanned landmark, current GPS, saved itinerary, and interests.
- Arabic text-to-speech with `ar-JO` locale fallback.
- Floating chat widget integrated across routes.

### 6. User Authentication & Profile

- Login / Sign Up modal and "Continue as Guest" option.
- Circular avatar profile trigger in the top navigation.
- Profile sheet with history, settings, and language preferences.
- Firebase Authentication (email/password, Google sign-in, and anonymous guest sign-in).

### 7. Multi-Language Support

- 15+ global languages with a top-nav switcher.
- Exported translation dictionary in `src/lib/app-state.tsx`.
- Auto-generated UI translations in `src/lib/i18n-generated.ts`.
- AI dialect instructions per language (e.g., authentic Jordanian Arabic for `ar`).

---

## Project Structure

```text
explorejo/
├── public/                     # Static assets
├── scripts/                    # Build and translation utilities
│   ├── fill-i18n.ts            # Batch-translate UI strings
│   └── gen-i18n.ts             # i18n generation helpers
├── src/
│   ├── assets/                 # Logo and brand assets
│   ├── components/             # Shared UI components
│   │   ├── AppShell.tsx        # Main layout + navigation
│   │   ├── AuthDialog.tsx      # Login/signup modal
│   │   ├── ChatWidget.tsx      # Floating assistant widget
│   │   ├── MapsLink.tsx        # Google Maps link buttons
│   │   ├── MapPreview.tsx      # Static map preview
│   │   ├── Markdown.tsx        # Render assistant markdown
│   │   └── ProfileSheet.tsx    # User profile drawer
│   ├── hooks/                  # Custom React hooks
│   │   └── useGuideChat.ts     # AI chat state + streaming
│   ├── lib/                    # Core business logic
│   │   ├── ai-gateway.server.ts # AI gateway client
│   │   ├── ai-types.ts         # Shared AI type definitions
│   │   ├── ai.functions.ts     # Server functions for AI
│   │   ├── app-state.tsx       # Global state + i18n dictionary
│   │   ├── error-capture.ts    # Error handling
│   │   ├── ics.ts              # Calendar export generator
│   │   ├── itinerary-engine.ts # Offline itinerary generator
│   │   ├── jordan-data.ts      # Landmark knowledge base
│   │   ├── jordan-places.ts    # 40+ Jordanian places DB
│   │   ├── languages.ts        # Language registry
│   │   ├── i18n-generated.ts   # Auto-generated translations
│   │   ├── landmark-catalog.ts # Landmark catalog for vision
│   │   ├── maps.ts             # Google Maps URL helpers
│   │   ├── transit-engine.ts   # Transit routing/fare logic
│   │   ├── weather.ts          # Weather forecast & advice
│   │   └── services/           # Client service wrappers
│   │       ├── aiService.ts
│   │       ├── locationService.ts
│   │       ├── plannerService.ts
│   │       ├── searchService.ts
│   │       ├── speechService.ts
│   │       ├── ttsService.ts
│   │       ├── transportService.ts
│   │       └── visionService.ts
│   ├── routes/                 # TanStack file-based routes
│   │   ├── __root.tsx          # Root layout + head metadata
│   │   ├── index.tsx           # Home / landing
│   │   ├── assistant.tsx       # Voice/text AI assistant
│   │   ├── explore.tsx         # Food & crafts search
│   │   ├── planner.tsx         # AI trip planner
│   │   ├── scan.tsx            # Landmark scanner
│   │   ├── transit.tsx         # Mobility/transit routing
│   │   └── profile.tsx         # Profile page
│   ├── router.tsx              # TanStack Router setup
│   ├── server.ts               # SSR error wrapper entry
│   ├── start.ts                # Client startup + auth middleware
│   └── styles.css              # Tailwind v4 + design tokens
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

---

## Setup Instructions

### Prerequisites

- Node.js 20 or later
- Bun (recommended) or npm
- A Firebase project (Authentication + Firestore)
- Gemini API keys from aistudio.google.com/apikey

### Install Dependencies

```bash
bun install
```

### Run the Development Server

```bash
bun run dev
```

The dev server will start on `http://localhost:8080` by default.

### Fill and Check All UI Translations

The app supports 15 UI languages. After changing dictionary entries in `src/lib/app-state.tsx`, run the translation generator locally with Gemini credentials in `.env.local`:

```bash
bun run i18n:fill
bun run i18n:check
```

The fill script resumes from existing translations, includes Turkish, and refuses to overwrite the generated file if any keys remain missing. Never put a Gemini key in a `VITE_` variable.

### Build for Production

```bash
bun run build
```

The TanStack Start/Vite pipeline produces an edge-ready bundle. Do not add `ssr.external` or `resolve.external` in `vite.config.ts`; the serverless Worker runtime has no runtime module resolution.

### Lint and Format

```bash
bun run lint
bun run format
```

---

## Environment Variables

Create a `.env` file in the project root with the following keys. Values are read inside server-function handlers, not at module scope.

| Variable | Required | Description |
|----------|----------|-------------|
| `GEMINI_API_KEY` | Yes | Gemini API key (server-only). |
| `GEMINI_API_KEY_2` … `_10` | No | Backup keys, ideally each from a different Google Cloud project. |
| `GEMINI_MODEL` | No | Main model (default `gemini-3.8-flash`). |
| `GEMINI_FALLBACK_MODEL` | No | Backup model (default `gemini-3.5-flash-lite`). |
| `GOOGLE_PLACES_API_KEY` | Recommended | Server-side Places lookup used to ground AI venue suggestions. |
| `VITE_GOOGLE_PLACES_API_KEY` | Recommended | Browser Places search, map cards and direct place verification. Restrict by HTTP referrer and API. |
| `GEMINI_TRANSLATION_MODEL` | No | Translation batch model (default `gemini-3.5-flash-lite`). |
| `VITE_FIREBASE_*` | No | Override the Firebase web config in `src/lib/firebase.ts`. |

See `.env.example` for the full list.

### Security Notes

- Gemini keys are read on the server only; never prefix them with `VITE_`.
- Firestore access is controlled by `firestore.rules`.

---

## API Integration Guide

### Server Functions (Internal RPC)

ExploreJO uses `createServerFn` from `@tanstack/react-start` for internal client-server communication. These functions are imported from client-safe modules (`*.functions.ts`) and never from `src/server/` or `*.server.ts`.

#### `guideChat`

```typescript
import { guideChat } from "@/lib/ai.functions";

const result = await guideChat({
  data: {
    messages: [{ role: "user", content: "What is the best time to visit Petra?" }],
    context: {
      lang: "en",
      landmark: { id: "petra", name: "Petra", site: "Archaeological Park" },
      itinerary: null,
      location: { lat: 30.328, lng: 35.444 },
      interests: ["history", "hiking"],
    },
  },
});
// result: { text: string, source: "ai" | "fallback" }
```

#### `recogniseLandmark`

```typescript
import { recogniseLandmark } from "@/lib/ai.functions";

const result = await recogniseLandmark({
  data: {
    image: "data:image/jpeg;base64,/9j/4AAQ...", // max 6 MB
    lang: "en",
  },
});
// result: VisionResult with description, tips, audio narration text
```

#### `planTrip`

```typescript
import { planTrip } from "@/lib/ai.functions";

const result = await planTrip({
  data: {
    days: 5,
    budgetPerDay: 120,
    interests: ["history", "food", "nature"],
    weather: "Sunny, 36°C. Extreme heat warning.",
  },
});
// result: { summary: {en, ar}, total: number, plan: PlanDay[], source: "ai" }
```

#### `searchLocal`

```typescript
import { searchLocal } from "@/lib/ai.functions";

const result = await searchLocal({
  data: { query: "Mansaf", city: "Amman" },
});
// result: { results: LocalFind[], source: "ai" }
```

### Gemini API (Raw)

If you need to call the model directly from server code, use the pattern in `src/lib/ai-gateway.server.ts`:

```typescript
const res = await fetch("https://generativelanguage.googleapis.com/v1beta/openai/chat/completions", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    Authorization: `Bearer ${process.env["GEMINI_API_KEY"]}`,
  },
  body: JSON.stringify({
    model: "gemini-3.8-flash",
    messages: [{ role: "user", content: "Hello from Jordan" }],
  }),
});
```

### Public API Endpoints

For external webhooks or cron jobs, add routes under `src/routes/api/public/*`. This prefix bypasses site auth on published deployments, so always verify signatures or tokens inside the handler.

Example:

```typescript
// src/routes/api/public/webhook.ts
import { createFileRoute } from "@tanstack/react-router";
import { createHmac, timingSafeEqual } from "crypto";

export const Route = createFileRoute("/api/public/webhook")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const signature = request.headers.get("x-webhook-signature");
        const body = await request.text();
        const expected = createHmac("sha256", process.env["WEBHOOK_SECRET"]!)
          .update(body)
          .digest("hex");
        if (!signature || !timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) {
          return new Response("Invalid signature", { status: 401 });
        }
        // process payload
        return new Response("ok");
      },
    },
  },
});
```

### Google Maps Links

Use `src/lib/maps.ts` to build consistent URLs:

```typescript
import { mapsSearchUrl, mapsDirectionsUrl } from "@/lib/maps";

// Search a place
const searchUrl = mapsSearchUrl("Petra, Jordan");

// Directions from current location
const directionsUrl = mapsDirectionsUrl("Petra, Jordan", "Amman Citadel");
```

### Adding a New Language

1. Add the language definition to `src/lib/languages.ts`.
2. Add the language code to the `LangCode` type in `src/lib/app-state.tsx`.
3. Run `scripts/fill-i18n.ts` to generate missing UI translations in `src/lib/i18n-generated.ts`.
4. Update the `aiName` / dialect prompt so the AI gateway responds in the correct register.

---

## Deployment

ExploreJO is deployed on Vercel at **https://explorejo.vercel.app**. Every push to `main` deploys automatically (see "Deploy on Vercel with Firebase" below).

### Build-time Checks

Before deploying, ensure:

- `bun run build` succeeds.
- No imports from `src/server/` or `*.server.ts` exist in client components.
- All `createServerFn` modules are thin wrappers; helpers live in separate imported files.
- `firestore.rules` is published in the Firebase console.

---

## Contributing

1. Create a feature branch from `main`.
2. Follow the existing TanStack Start conventions in `src/routes/`.
3. Keep server functions thin and place runtime logic in `src/lib/` or `src/lib/services/`.
4. Use Tailwind CSS semantic tokens and shadcn/ui components; avoid hardcoded colors.
5. Add runtime validation (Zod) to every new server function.
6. Run the build and typecheck before opening a pull request.

---

<p align="center">
  Built with ❤️ for Jordan.
</p>

## Deploy on Vercel with Firebase

1. **Firebase** (console.firebase.google.com): create a project → add a **Web app** and copy its config →
   **Authentication → Sign-in method**: enable **Email/Password**, **Google**, and **Anonymous** (required for Guest cloud history) → **Firestore Database → Create database** →
   paste `firestore.rules` into **Firestore → Rules** and **Publish**.
2. **Vercel** (vercel.com): **Add New → Project** → import this GitHub repo (branch with these changes) →
   add `GEMINI_API_KEY`, `GOOGLE_PLACES_API_KEY`, and `VITE_GOOGLE_PLACES_API_KEY` under **Environment Variables** → **Deploy**. Set `GEMINI_MODEL=gemini-3.8-flash` unless intentionally using another model, then redeploy after changes.
   Then add the Vercel domain in Firebase → **Authentication → Settings → Authorized domains**.
3. **AI**: set `GEMINI_API_KEY` from aistudio.google.com/apikey.
   For more capacity add `GEMINI_API_KEY_2`, `GEMINI_API_KEY_3` … (each from a different Google Cloud project):
   when a key hits its limit (429) the next one is used automatically.

User data lives in Firestore under `users/{uid}/data/{prefs|trips|scans|chats}`.
