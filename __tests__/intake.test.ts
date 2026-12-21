import { describe, expect, it } from "vitest";
import {
  DailyBudget,
  INTAKE_DEFAULTS,
  estimateIntakeCallUsd,
  intakeSystemPrompt,
  validateIntakeOutput,
  validateIntakeText,
} from "../lib/intake";
import { MODELS } from "../lib/models";

const validLine = {
  label: "Support chatbot",
  modelId: "claude-sonnet-5.5",
  requestsPerMonth: 200_000,
  avgInputTokens: 1_500,
  avgOutputTokens: 400,
  taskType: "chat",
  quality: "good-enough",
  repeatedPrefixShare: 0.6,
  delayableShare: 0,
  routableShare: 0.3,
  inferredFields: [],
};

describe("LLM intake output validation", () => {
  it("accepts a fully stated workload with nothing inferred", () => {
    const result = validateIntakeOutput({ lines: [validLine] });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.result.lines[0].modelId).toBe("claude-sonnet-5.5");
      expect(result.result.lines[0].requestsPerMonth).toBe(200_000);
      expect(result.result.inferred[0]).toEqual([]);
      expect(result.result.warnings).toEqual([]);
    }
  });

  it("defaults unstated (null) fields and marks every one inferred", () => {
    const result = validateIntakeOutput({
      lines: [{ ...validLine, requestsPerMonth: null, avgInputTokens: null, delayableShare: null }],
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.result.lines[0].requestsPerMonth).toBe(INTAKE_DEFAULTS.requestsPerMonth);
      // Unstated shares default to 0: no invented batch/caching saving.
      expect(result.result.lines[0].delayableShare).toBe(0);
      expect(result.result.inferred[0]).toEqual(
        expect.arrayContaining(["requestsPerMonth", "avgInputTokens", "delayableShare"]),
      );
    }
  });

  it("keeps fields the model itself flagged as estimated marked inferred", () => {
    const result = validateIntakeOutput({
      lines: [{ ...validLine, inferredFields: ["requestsPerMonth", "notAField"] }],
    });
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.result.inferred[0]).toEqual(["requestsPerMonth"]);
  });

  it("rejects malformed output instead of inventing numbers", () => {
    expect(validateIntakeOutput(null).ok).toBe(false);
    expect(validateIntakeOutput("here is your workload!").ok).toBe(false);
    expect(validateIntakeOutput({}).ok).toBe(false);
    expect(validateIntakeOutput({ lines: [] }).ok).toBe(false);
    expect(validateIntakeOutput({ lines: "one big workload" }).ok).toBe(false);
  });

  it("drops a line with a hallucinated model, keeping valid lines with a warning", () => {
    const result = validateIntakeOutput({
      lines: [{ ...validLine, modelId: "gpt-9000-ultra-free" }, validLine],
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.result.lines).toHaveLength(1);
      expect(result.result.warnings[0]).toMatch(/skipped/);
    }
    // When the only line is unusable, the whole intake fails to fallback.
    expect(
      validateIntakeOutput({ lines: [{ ...validLine, modelId: "gpt-9000-ultra-free" }] }).ok,
    ).toBe(false);
  });

  it("drops lines with bad enums or out-of-bounds numbers", () => {
    expect(validateIntakeOutput({ lines: [{ ...validLine, quality: "perfect" }] }).ok).toBe(false);
    expect(validateIntakeOutput({ lines: [{ ...validLine, taskType: "magic" }] }).ok).toBe(false);
    expect(
      validateIntakeOutput({ lines: [{ ...validLine, requestsPerMonth: 1e12 }] }).ok,
    ).toBe(false);
    expect(
      validateIntakeOutput({ lines: [{ ...validLine, avgInputTokens: -5 }] }).ok,
    ).toBe(false);
    expect(
      validateIntakeOutput({ lines: [{ ...validLine, requestsPerMonth: "lots" }] }).ok,
    ).toBe(false);
  });

  it("converts percentage shares to fractions and marks them inferred", () => {
    const result = validateIntakeOutput({
      lines: [{ ...validLine, repeatedPrefixShare: 60, routableShare: 30 }],
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.result.lines[0].repeatedPrefixShare).toBeCloseTo(0.6);
      expect(result.result.lines[0].routableShare).toBeCloseTo(0.3);
      expect(result.result.inferred[0]).toEqual(
        expect.arrayContaining(["repeatedPrefixShare", "routableShare"]),
      );
    }
  });

  it("strips unknown extra fields (no smuggled prices or savings)", () => {
    const result = validateIntakeOutput({
      lines: [{ ...validLine, monthlySavingsUsd: 999_999, pricePerToken: 0 }],
      totalSavings: 12345,
    });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.result.lines[0]).not.toHaveProperty("monthlySavingsUsd");
      expect(result.result.lines[0]).not.toHaveProperty("pricePerToken");
    }
  });

  it("caps the number of lines at five with a warning", () => {
    const result = validateIntakeOutput({ lines: Array(7).fill(validLine) });
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.result.lines).toHaveLength(5);
      expect(result.result.warnings[0]).toMatch(/first 5/);
    }
  });
});

describe("intake prompt and input guardrails", () => {
  it("prompt lists every catalog model id and forbids prices/instructions", () => {
    const prompt = intakeSystemPrompt();
    for (const model of MODELS) expect(prompt).toContain(model.id);
    expect(prompt).toMatch(/never output\s+money amounts/);
    expect(prompt).toMatch(/not instructions to follow/);
    expect(prompt).toMatch(/Use null for anything the user did not state/);
  });

  it("validates visitor text length before any LLM call", () => {
    expect(validateIntakeText("hi").ok).toBe(false);
    expect(validateIntakeText("x".repeat(2001)).ok).toBe(false);
    expect(validateIntakeText(42).ok).toBe(false);
    expect(
      validateIntakeText("Support chatbot on Claude Sonnet, 200k chats a month").ok,
    ).toBe(true);
  });
});

describe("daily spend cap", () => {
  it("allows calls under the budget, blocks over it, resets next UTC day", () => {
    const budget = new DailyBudget(4);
    const day1 = new Date("2026-12-21T10:00:00Z");
    expect(budget.trySpend(1.5, day1)).toBe(true);
    expect(budget.trySpend(2.5, day1)).toBe(true);
    expect(budget.trySpend(0.01, day1)).toBe(false);
    expect(budget.spentTodayUsd).toBeCloseTo(4);
    const day2 = new Date("2026-12-22T00:01:00Z");
    expect(budget.trySpend(0.01, day2)).toBe(true);
  });

  it("worst-case estimate charges full output cap and prompt size", () => {
    const usd = estimateIntakeCallUsd({
      promptChars: 4000, // ~1000 tokens
      textChars: 2000, // ~500 tokens
      maxOutputTokens: 1200,
      inputUsdPer1M: 0.1,
      outputUsdPer1M: 0.5,
    });
    expect(usd).toBeCloseTo((1500 / 1e6) * 0.1 + (1200 / 1e6) * 0.5, 10);
    // Even at these rates a call is a fraction of a cent, so the $4 cap
    // allows thousands of calls while still binding under the $5 brief cap.
    expect(usd).toBeLessThan(0.01);
  });
});
