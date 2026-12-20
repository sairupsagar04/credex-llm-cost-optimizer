/**
 * Lead-capture validation and rate limiting (pure, unit-tested).
 * Storage lives in lib/lead-store.ts so this module stays client-safe.
 */

export interface LeadInput {
  email: string;
  company: string;
  /** Shareable report path the lead came from, if any. */
  reportPath: string;
  /** Headline monthly saving shown to the visitor, USD (context, not a claim). */
  monthlySavingsUsd: number | null;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export type LeadValidation =
  | { ok: true; lead: LeadInput }
  | { ok: false; error: string };

export function validateLead(raw: unknown): LeadValidation {
  if (typeof raw !== "object" || raw === null) {
    return { ok: false, error: "Invalid request." };
  }
  const r = raw as Record<string, unknown>;
  const email = typeof r.email === "string" ? r.email.trim().toLowerCase() : "";
  if (email.length > 254 || !EMAIL_RE.test(email)) {
    return { ok: false, error: "Enter a valid work email." };
  }
  const company = typeof r.company === "string" ? r.company.trim().slice(0, 120) : "";
  const reportPath =
    typeof r.reportPath === "string" && /^\/report\/[A-Za-z0-9_-]{1,4000}$/.test(r.reportPath)
      ? r.reportPath
      : "";
  const monthlySavingsUsd =
    typeof r.monthlySavingsUsd === "number" && Number.isFinite(r.monthlySavingsUsd)
      ? Math.round(r.monthlySavingsUsd * 100) / 100
      : null;
  return { ok: true, lead: { email, company, reportPath, monthlySavingsUsd } };
}

/**
 * Sliding-window rate limiter. In-memory per server instance — enough to stop
 * casual abuse of a form with no per-request cost; documented as such in
 * ARCHITECTURE.md (Day 5) rather than presented as distributed limiting.
 */
export class RateLimiter {
  private hits = new Map<string, number[]>();

  constructor(
    private readonly limit: number,
    private readonly windowMs: number,
  ) {}

  /** Records an attempt; returns false when the caller is over the limit. */
  allow(key: string, now: number = Date.now()): boolean {
    const cutoff = now - this.windowMs;
    const recent = (this.hits.get(key) ?? []).filter((t) => t > cutoff);
    if (recent.length >= this.limit) {
      this.hits.set(key, recent);
      return false;
    }
    recent.push(now);
    this.hits.set(key, recent);
    // Opportunistic prune so the map cannot grow unboundedly.
    if (this.hits.size > 10_000) {
      for (const [k, v] of this.hits) {
        if (v.every((t) => t <= cutoff)) this.hits.delete(k);
      }
    }
    return true;
  }
}
