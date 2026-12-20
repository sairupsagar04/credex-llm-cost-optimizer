import { describe, expect, it } from "vitest";
import { RateLimiter, validateLead } from "../lib/leads";

describe("lead validation", () => {
  it("accepts and normalises a valid lead", () => {
    const result = validateLead({
      email: "  Founder@Company.com ",
      company: "Acme",
      reportPath: "/report/abc-DEF_123",
      monthlySavingsUsd: 1234.567,
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.lead.email).toBe("founder@company.com");
      expect(result.lead.monthlySavingsUsd).toBe(1234.57);
    }
  });

  it("rejects invalid emails and non-objects", () => {
    expect(validateLead({ email: "not-an-email" }).ok).toBe(false);
    expect(validateLead({ email: "a@b" }).ok).toBe(false);
    expect(validateLead({}).ok).toBe(false);
    expect(validateLead(null).ok).toBe(false);
    expect(validateLead("founder@company.com").ok).toBe(false);
  });

  it("drops a report path that is not a report path (no open-redirect fodder)", () => {
    const result = validateLead({ email: "a@company.com", reportPath: "https://evil.example" });
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.lead.reportPath).toBe("");
  });
});

describe("rate limiter", () => {
  it("allows up to the limit, then blocks until the window slides", () => {
    const limiter = new RateLimiter(3, 60_000);
    const t0 = 1_000_000;
    expect(limiter.allow("1.2.3.4", t0)).toBe(true);
    expect(limiter.allow("1.2.3.4", t0 + 1000)).toBe(true);
    expect(limiter.allow("1.2.3.4", t0 + 2000)).toBe(true);
    expect(limiter.allow("1.2.3.4", t0 + 3000)).toBe(false);
    // A different caller is unaffected.
    expect(limiter.allow("5.6.7.8", t0 + 3000)).toBe(true);
    // After the window, the first caller is allowed again.
    expect(limiter.allow("1.2.3.4", t0 + 61_000)).toBe(true);
  });
});
