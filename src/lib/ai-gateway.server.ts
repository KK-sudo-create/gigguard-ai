// Server-only AI Gateway provider helper.
import { createOpenAICompatible } from "@ai-sdk/openai-compatible";

export function createAiGatewayProvider(apiKey: string, baseURL?: string) {
  return createOpenAICompatible({
    name: "openai",
    baseURL: baseURL || "https://api.openai.com/v1",
    headers: {
      Authorization: `Bearer ${apiKey}`,
    },
  });
}
