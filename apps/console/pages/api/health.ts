
import type { NextApiRequest, NextApiResponse } from "next";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    const r = await fetch(process.env.ORCH_URL || "http://localhost:8080/health");
    const j = await r.json();
    res.status(200).json(j);
  } catch (e: any) {
    res.status(200).json({ ok: false, error: String(e) });
  }
}
