
import { getConnection } from "./store.js";

export type Routed = { provider: string; model?: string; apiKey?: string; url?: string; };

export function route(uses?: string): Routed {
  if (!uses) throw new Error("uses is required for this node");
  if (uses.includes(":")) {
    const [provider, model] = uses.split(":");
    const apiKey = provider === "openai" ? process.env.OPENAI_API_KEY : provider === "anthropic" ? process.env.ANTHROPIC_API_KEY : undefined;
    return { provider, model, apiKey };
  }
  const conn = getConnection(uses);
  if (!conn) throw new Error(`Unknown connection alias: ${uses}`);
  if (conn.provider === "postgres") return { provider: conn.provider, url: conn.url };
  return { provider: conn.provider, model: conn.model, apiKey: conn.apiKey };
}
