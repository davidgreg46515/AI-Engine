
import OpenAI from "openai";

export async function callOpenAI({ apiKey, model, prompt }: { apiKey: string; model: string; prompt: string; }) {
  const client = new OpenAI({ apiKey });
  const resp = await client.chat.completions.create({
    model: model || "gpt-4o-mini",
    messages: [{ role: "user", content: prompt }],
    temperature: 0.2
  });
  const text = resp.choices[0]?.message?.content || "";
  return { text, costUSD: undefined };
}
