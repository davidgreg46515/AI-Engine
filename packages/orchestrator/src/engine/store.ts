
import type { Connection, FlowDef } from "./types.js";

export const connections = new Map<string, Connection>();
export const flows = new Map<string, FlowDef>();

export function upsertConnection(conn: Connection) {
  connections.set(conn.name, conn);
}
export function getConnection(alias: string) {
  return connections.get(alias);
}

export function upsertFlow(flow: FlowDef) {
  flows.set(flow.name, flow);
}
export function getFlow(name: string) {
  return flows.get(name);
}
