
import { renderTemplate } from "./template.js";
import type { FlowDef, NodeDef, RunResult, TimelineItem } from "./types.js";
import { route } from "./router.js";
import { callOpenAI } from "../providers/openai.js";
import { callAnthropic } from "../providers/anthropic.js";
import { pgSearch } from "../providers/pgvector.js";
import { sendEmail } from "../providers/resend.js";

function topoSort(nodes: NodeDef[]): NodeDef[] {
  const indeg = new Map(nodes.map(n => [n.id, (n.requires || []).length]));
  const byId = new Map(nodes.map(n => [n.id, n] as const));
  const q = nodes.filter(n => (n.requires || []).length === 0);
  const out: NodeDef[] = [];
  while (q.length) {
    const n = q.shift()!;
    out.push(n);
    for (const m of nodes) {
      if ((m.requires || []).includes(n.id)) {
        indeg.set(m.id, (indeg.get(m.id) || 0) - 1);
        if ((indeg.get(m.id) || 0) === 0) q.push(m);
      }
    }
  }
  if (out.length !== nodes.length) throw new Error("Cycle detected");
  return out;
}

async function execNode(node: NodeDef, ctx: Record<string, any>): Promise<{ value: any; costUSD?: number }> {
  switch (node.kind) {
    case "Decision": {
      const cond = node.condition || "false";
      const ok = Boolean(new Function("ctx", `return (${cond});`)(ctx));
      return { value: { ok } };
    }
    case "Merge": {
      const from = node.merge?.from || [];
      const strategy = node.merge?.strategy || "concat";
      const vals = from.map(id => ctx[id]);
      if (strategy === "pickFirst") return { value: vals[0] };
      if (strategy === "jsonMerge") return { value: Object.assign({}, ...vals) };
      return { value: vals.join("\n\n") };
    }
    case "Retrieval": {
      const r = node.retrieval || {};
      const query = renderTemplate(r.query || "{{input.query}}", ctx);
      const res = await pgSearch({ query, topK: r.topK || 5 });
      return { value: res };
    }
    case "Guardrail": {
      // lightweight guardrail: simple PII/unsafe checks (placeholder)
      const text = String(node.inputs?.text || "");
      const bad = /(\b\d{16}\b)|(\b\d{3}-\d{2}-\d{4}\b)/.test(text);
      if (bad) throw new Error("Guardrail: detected sensitive pattern");
      return { value: { ok: true } };
    }
    case "Notifier": {
      const n = node.notify!;
      const to = Array.isArray(n.to) ? n.to : [n.to];
      await sendEmail({ to, subject: n.subject || "Notification", html: renderTemplate(n.body || "", ctx) });
      return { value: { sent: true, to } };
    }
    case "Evaluator": {
      const target = node.eval?.targetPath ? node.eval?.targetPath.split(".").reduce((a,k)=>a?.[k], ctx) : "";
      const candidate = String(node.inputs?.text || "");
      let score = 0;
      if (node.eval?.metric === "contains") score = candidate.includes(String(target || "")) ? 1 : 0;
      return { value: { score } };
    }
    case "LLM": {
      if (!node.uses || !node.prompt) throw new Error(`LLM node ${node.id} missing uses/prompt`);
      const routed = route(node.uses);
      const prompt = renderTemplate(node.prompt, ctx);
      if (routed.provider === "openai") {
        const res = await callOpenAI({ apiKey: routed.apiKey!, model: routed.model || "gpt-4o-mini", prompt });
        return { value: res.text, costUSD: res.costUSD };
      } else if (routed.provider === "anthropic") {
        const res = await callAnthropic({ apiKey: routed.apiKey!, model: routed.model || "claude-3-5-sonnet", prompt });
        return { value: res.text, costUSD: res.costUSD };
      }
      throw new Error(`Unknown provider for LLM: ${routed.provider}`);
    }
  }
}

export async function runFlow(flow: FlowDef, input: Record<string, any>): Promise<RunResult> {
  const ctx: Record<string, any> = { input };
  const timeline: TimelineItem[] = [];
  const order = topoSort(flow.graph);
  const finished = new Set<string>();
  let totalCost = 0;

  while (finished.size < order.length) {
    const ready = order.filter(n => !finished.has(n.id) && (n.requires || []).every(r => finished.has(r)));
    if (!ready.length) throw new Error("Deadlock");
    await Promise.all(ready.map(async (node) => {
      const started = Date.now();
      let status: "ok" | "error" = "ok";
      let error: string | undefined;
      let costUSD = 0;
      try {
        const { value, costUSD: c } = await execNode(node, ctx);
        if (typeof c === "number") { totalCost += c; costUSD = c; }
        ctx[node.id] = value;
        finished.add(node.id);
      } catch (e: any) {
        status = "error"; error = e?.message || String(e);
        if (node.onError === "skip") finished.add(node.id);
        else throw e;
      } finally {
        const ended = Date.now();
        timeline.push({ id: node.id, kind: node.kind, started, ended, costUSD, status, error });
      }
    }));
  }

  return { flow: flow.name, version: flow.version, status: "ok", ctx, timeline, costUSD: totalCost };
}
