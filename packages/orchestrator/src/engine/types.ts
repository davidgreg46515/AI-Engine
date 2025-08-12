
import { z } from "zod";

export type NodeKind =
  | "LLM"
  | "Retrieval"
  | "Decision"
  | "Merge"
  | "Guardrail"
  | "Notifier"
  | "Evaluator";

export interface NodeDef {
  id: string;
  kind: NodeKind;
  name?: string;
  uses?: string;              // provider:model or connection alias
  prompt?: string;            // template with {{ctx.var}}
  inputs?: Record<string, unknown>;
  requires?: string[];        // dependencies
  condition?: string;         // JS expression over ctx for Decision
  merge?: { from: string[]; strategy: "concat" | "pickFirst" | "jsonMerge" };
  retrieval?: { topK?: number; query?: string; source?: string };
  guard?: { policy?: "default" | "strict" | "custom"; customRule?: string };
  notify?: { channel: "resend"; to: string | string[]; subject?: string; body?: string };
  eval?: { metric: "exact" | "rouge" | "contains"; targetPath?: string; };
  timeoutMs?: number;
  retries?: number;
  onError?: "fail" | "skip" | "fallback";
}

export interface FlowDef {
  name: string;
  version?: string;
  inputs?: Record<string, string>;
  graph: NodeDef[];
  policy?: string;
  region?: string;
}

export type Connection = {
  name: string;
  provider: "openai" | "anthropic" | "postgres" | "resend";
  model?: string;
  apiKey?: string;
  url?: string;        // for postgres
  region?: string;
  metadata?: Record<string, any>;
};

export type TimelineItem = { id: string; kind: NodeKind; started: number; ended: number; costUSD?: number; status: "ok" | "error"; error?: string; };

export type RunResult = {
  flow: string;
  version?: string;
  status: "ok" | "error";
  ctx: Record<string, unknown>;
  error?: string;
  costUSD?: number;
  timeline: TimelineItem[];
};
