import { createFileRoute } from "@tanstack/react-router";

/**
 * AI relay for copies of the site hosted outside Lovable (e.g. Vercel).
 *
 * The Lovable-hosted site has the project's LOVABLE_API_KEY. Another deployment
 * sends its AI request here with the shared AI_PROXY_SECRET, and this route
 * forwards it to the Lovable AI Gateway with the key, so the key never leaves Lovable.
 * Without AI_PROXY_SECRET set on Lovable, the relay is switched off.
 */
const GATEWAY = "https://ai.gateway.lovable.dev/v1/chat/completions";

export const Route = createFileRoute("/api/ai-proxy")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const secret = process.env["AI_PROXY_SECRET"];
        const key = process.env["LOVABLE_API_KEY"];
        if (!secret || !key) return new Response("relay disabled", { status: 404 });
        if (request.headers.get("x-ai-proxy-secret") !== secret) {
          return new Response("forbidden", { status: 403 });
        }
        const body = await request.text();
        if (body.length > 8_000_000) return new Response("too large", { status: 413 });
        const res = await fetch(GATEWAY, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Lovable-API-Key": key,
            "X-Lovable-AIG-SDK": "fetch",
          },
          body,
        });
        return new Response(await res.text(), {
          status: res.status,
          headers: { "Content-Type": res.headers.get("Content-Type") ?? "application/json" },
        });
      },
    },
  },
});
