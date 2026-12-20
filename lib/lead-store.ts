import { appendFile, mkdir } from "node:fs/promises";
import path from "node:path";
import type { LeadInput } from "./leads";

/**
 * Lead storage (server-only).
 *
 * Primary store: append-only JSON Lines file (LEADS_FILE env, default
 * ./data/leads.jsonl, gitignored). That is real, inspectable storage with no
 * third-party account needed; on an ephemeral-filesystem host it must be
 * paired with LEAD_WEBHOOK_URL, which forwards each lead as JSON to any
 * endpoint (CRM, form backend, Slack workflow…) for durable capture.
 * The webhook is best-effort: the file write is the record of truth and a
 * webhook failure never loses the lead or errors the visitor.
 */
export async function storeLead(lead: LeadInput): Promise<void> {
  const record = { ...lead, receivedAt: new Date().toISOString() };
  const file = process.env.LEADS_FILE ?? path.join(process.cwd(), "data", "leads.jsonl");
  await mkdir(path.dirname(file), { recursive: true });
  await appendFile(file, JSON.stringify(record) + "\n", "utf8");

  const webhook = process.env.LEAD_WEBHOOK_URL;
  if (webhook) {
    try {
      await fetch(webhook, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(record),
        signal: AbortSignal.timeout(5000),
      });
    } catch {
      // Best-effort forward; lead is already stored above.
    }
  }
}
