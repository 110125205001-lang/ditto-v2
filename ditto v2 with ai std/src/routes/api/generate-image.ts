import { createFileRoute } from "@tanstack/react-router";

type Body = {
  prompt: string;
  stream?: boolean;
  /** Optional base64 PNG (no data URL prefix) to edit instead of generating from scratch. */
  baseImage?: string;
};

export const Route = createFileRoute("/api/generate-image")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const { prompt, stream = true, baseImage } = (await request.json()) as Body;
        if (!prompt || typeof prompt !== "string") {
          return new Response("Prompt is required", { status: 400 });
        }

        const key = process.env["LOVABLE_API_KEY"];
        if (!key) return new Response("Missing LOVABLE_API_KEY", { status: 500 });

        const content = baseImage
          ? [
              { type: "text", text: prompt },
              { type: "image_url", image_url: { url: `data:image/png;base64,${baseImage}` } },
            ]
          : prompt;

        const upstream = await fetch("https://ai.gateway.lovable.dev/v1/images/generations", {
          method: "POST",
          headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
          body: JSON.stringify({
            model: "google/gemini-3.1-flash-image",
            messages: [{ role: "user", content }],
            modalities: ["image", "text"],
            ...(stream ? { stream: true } : {}),
          }),
        });

        if (!upstream.ok || !upstream.body) {
          return new Response(await upstream.text(), { status: upstream.status });
        }
        if (!stream) {
          return new Response(upstream.body, { headers: { "Content-Type": "application/json" } });
        }
        return new Response(upstream.body, {
          headers: { "Content-Type": "text/event-stream", "Cache-Control": "no-cache" },
        });
      },
    },
  },
});
