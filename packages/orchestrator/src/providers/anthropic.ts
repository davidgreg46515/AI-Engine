
import Anthropic from "anthropic";

export async function callAnthropic({ apiKey, model, prompt }: { apiKey: string; model: string; prompt: string; }) {
  const client = new Anthropic({ apiKey });
  const resp = await client.messages.create({
    model: model || "claude-3-5-sonnet-20240620",
    max_tokens: 1000,
    messages: [{ role: "user", content: prompt }]
  });
  const pieces = (resp.content as any[]).map(p => (typeof p === "string" ? p : p.text));
  const text = pieces.join("");
  return { text, costUSD: undefined };
}
