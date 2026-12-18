import { describe, expect, it } from "vitest";
import { analyseWorkload, monthlyCost, monthlyCostWithLevers, type WorkloadLine } from "../lib/cost-engine";
import { modelById } from "../lib/models";

const line: WorkloadLine = {
  id: "l1", label: "Support chat", modelId: "openai-flagship",
  requestsPerMonth: 100_000, avgInputTokens: 1_000, avgOutputTokens: 500,
  taskType: "chat", quality: "good-enough", repeatedPrefixShare: 0, delayableShare: 0,
};

describe("cost engine", () => {
  it("computes plain monthly cost from per-1M prices", () => {
    // 100M input @ $2.50/1M = $250; 50M output @ $10/1M = $500.
    expect(monthlyCost(line, modelById("openai-flagship"))).toBeCloseTo(750, 6);
  });

  it("applies caching then batch without double-counting", () => {
    const levered = { ...line, repeatedPrefixShare: 0.8, delayableShare: 0.5 };
    // Input: 20M @2.50 + 80M @1.25 = 50 + 100 = 150. Output 500. Subtotal 650.
    // Batch: half the bill at 50% off -> 650 * 0.75 = 487.5.
    expect(monthlyCostWithLevers(levered, modelById("openai-flagship"))).toBeCloseTo(487.5, 6);
  });

  it("no levers means no savings (honest zero)", () => {
    const r = analyseWorkload([line]);
    expect(r.annualSavingsUsd).toBeCloseTo(0, 6);
    expect(r.currentMonthlyUsd).toBeCloseTo(750, 6);
  });
});
