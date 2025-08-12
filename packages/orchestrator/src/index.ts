
import Fastify from "fastify";
// @ts-ignore
import cors from "@fastify/cors";
import { z } from "zod";
import { upsertConnection, upsertFlow, getFlow } from "./engine/store.js";
import { runFlow } from "./engine/executor.js";

const app = Fastify({ logger: true });
await app.register(cors, { origin: true });

app.get("/health", async () => ({ ok: true, region: process.env.REGION || "unknown" }));

app.post("/connections", async (req, reply) => {
  const schema = z.object({
    name: z.string(),
    provider: z.enum(["openai", "anthropic", "postgres", "resend"]),
    model: z.string().optional(),
    apiKey: z.string().optional(),
    url: z.string().optional(),
    region: z.string().optional()
  });
  const body = schema.parse(req.body);
  upsertConnection(body as any);
  return reply.send({ ok: true });
});

app.post("/flows", async (req, reply) => {
  const body = req.body as any;
  if (!body?.name || !Array.isArray(body?.graph)) return reply.code(400).send({ error: "Invalid flow" });
  upsertFlow(body);
  return reply.send({ ok: true });
});

app.post("/run/:flow", async (req, reply) => {
  const flowName = (req.params as any).flow as string;
  const flow = getFlow(flowName);
  if (!flow) return reply.code(404).send({ error: "Flow not found" });
  try {
    const result = await runFlow(flow, (req.body as any) || {});
    return reply.send(result);
  } catch (e: any) {
    return reply.code(500).send({ flow: flowName, status: "error", error: e?.message || String(e) });
  }
});

const port = Number(process.env.PORT || 8080);
app.listen({ port, host: "0.0.0.0" }).then(() => {
  console.log(`Orchestrator listening on http://localhost:${port}`);
});
