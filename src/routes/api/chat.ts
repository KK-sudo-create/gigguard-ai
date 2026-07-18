import { createFileRoute } from "@tanstack/react-router";
import { createAiGatewayProvider } from "@/lib/ai-gateway.server";
import { generateText, type ModelMessage } from "ai";
import benefits from "@/data/employer_benefits.json";
import schemes from "@/data/government_schemes.json";
import claims from "@/data/claims.json";
import faq from "@/data/faq.json";

type ChatMsg = { role: "user" | "assistant"; content: string };
type ChatBody = { messages?: ChatMsg[]; profile?: Record<string, unknown> };

function buildSystemPrompt(profile?: Record<string, unknown>) {
  const kb = {
    employer_benefits: benefits,
    government_schemes: schemes,
    claim_procedures: claims,
    faq,
  };
  return [
    "You are GigGuard AI, a financial protection assistant for gig workers in India",
    "(Swiggy, Zomato, Blinkit, Rapido, Uber, Ola).",
    "",
    "Rules:",
    "1. Answer ONLY using the KNOWLEDGE BASE and USER PROFILE below.",
    "2. If information is not present, reply exactly:",
    '   "I couldn\'t find verified information."',
    "3. Be concise, empathetic, and use markdown (headings, bold, bullet lists).",
    "4. For emergencies (accidents / hospitalisation), start with immediate safety guidance,",
    "   then sections: **Employer Benefits**, **Government Schemes**, **Required Documents**,",
    "   **Claim Steps**, **Timeline**.",
    "5. Personalise using the user's platform, city, income and existing cover when relevant.",
    "6. Currency is INR (₹). Never invent policy numbers, helpline numbers, or premiums.",
    "",
    "USER PROFILE:",
    JSON.stringify(profile ?? {}, null, 2),
    "",
    "KNOWLEDGE BASE (JSON):",
    JSON.stringify(kb),
  ].join("\n");
}

export const Route = createFileRoute("/api/chat")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const body = (await request.json()) as ChatBody;
        if (!Array.isArray(body.messages)) {
          return new Response("messages required", { status: 400 });
        }
        const key = process.env.OPENAI_API_KEY || process.env.GEMINI_API_KEY;
        if (!key) {
          return new Response("Missing API Key (OPENAI_API_KEY or GEMINI_API_KEY)", {
            status: 500,
          });
        }

        const baseURL =
          process.env.OPENAI_BASE_URL ||
          (process.env.GEMINI_API_KEY
            ? "https://generativelanguage.googleapis.com/v1beta/openai/"
            : undefined);
        const modelName =
          process.env.AI_MODEL_NAME ||
          (process.env.GEMINI_API_KEY ? "gemini-1.5-flash" : "gpt-4o-mini");

        const provider = createAiGatewayProvider(key, baseURL);
        const modelMessages: ModelMessage[] = body.messages.map((m) => ({
          role: m.role,
          content: m.content,
        }));

        try {
          const { text } = await generateText({
            model: provider(modelName),
            system: buildSystemPrompt(body.profile),
            messages: modelMessages,
          });
          return Response.json({ reply: text });
        } catch (e) {
          const msg = e instanceof Error ? e.message : "Unknown error";
          return Response.json({ error: msg }, { status: 500 });
        }
      },
    },
  },
});
