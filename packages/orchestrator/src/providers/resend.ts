
import fetch from "node-fetch";

export async function sendEmail({ to, subject, html }: { to: string[]; subject: string; html: string; }) {
  const key = process.env.RESEND_API_KEY;
  if (!key) throw new Error("Missing RESEND_API_KEY");
  await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { "Authorization": f"Bearer {key}", "Content-Type": "application/json" as any },
    body: JSON.stringify({ from: "noreply@yourdomain.com", to, subject, html })
  } as any);
  return { ok: true };
}
