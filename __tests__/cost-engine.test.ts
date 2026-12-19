import { describe, expect, it } from "vitest";
import {
  analyseLine,
  analyseWorkload,
  monthlyCost,
  monthlyCostWithLevers,
  topModels,
  type WorkloadLine,
} from "../lib/cost-engine";
import { MODELS, modelById } from "../lib/models";

// 100M input tokens + 50M output tokens per month.
const line: WorkloadLine = {
  id: "l1", label: "Support chat", modelId: "gpt-6.2-sol",
  requestsPerMonth: 100_000, avgInputTokens: 1_000, avgOutputTokens: 500,
  taskType: "chat", quality: "good-enough",
  repeatedPrefixShare: 0, delayableShare: 0, routableShare: 0,
};

describe("cost engine", () => {
  it("computes plain monthly cost from per-1M prices", () => {
    // GPT-6.2 Sol $2/$10: 100M input = $200, 50M output = $500.
    expect(monthlyCost(line, modelById("gpt-6.2-sol"))).toBeCloseTo(700, 6);
  });

  it("applies caching then batch without double-counting", () => {
    const levered = { ...line, repeatedPrefixShare: 0.8, delayableShare: 0.5 };
    // Input: 20M @ $2 + 80M cached @ $0.10 = $48. Output $500. Subtotal $548.
    // Batch: half the remaining bill at 50% off -> $548 * 0.75 = $411.
    expect(monthlyCostWithLevers(levered, modelById("gpt-6.2-sol"))).toBeCloseTo(411, 6);
  });

  it("lever savings in the waterfall sum exactly to total savings", () => {
    const complex: WorkloadLine = {
      ...line, modelId: "gpt-6.3-astra",
      repeatedPrefixShare: 0.8, delayableShare: 0.5, routableShare: 0.4,
    };
    const r = analyseLine(complex);
    const leverSum =
      r.levers.downgradeMonthlyUsd + r.levers.routingMonthlyUsd +
      r.levers.cachingMonthlyUsd + r.levers.batchMonthlyUsd +
      r.levers.meterlineMonthlyUsd;
    expect(leverSum).toBeCloseTo(r.totalSavingsMonthlyUsd, 6);
    expect(r.currentMonthlyUsd - r.optimisedMonthlyUsd).toBeCloseTo(r.totalSavingsMonthlyUsd, 6);
  });

  it("downgrades a frontier model when quality is good-enough", () => {
    const r = analyseLine({ ...line, modelId: "gpt-6.3-astra" });
    expect(r.currentMonthlyUsd).toBeCloseTo(2800, 6); // $8/$40
    // Cheapest mid/frontier model for this shape: Mistral Small 4, $0.15/$0.60 = $45.
    expect(r.recommendedModel.id).toBe("mistral-small-4");
    expect(r.levers.downgradeMonthlyUsd).toBeCloseTo(2800 - 45, 6);
  });

  it("never downgrades below frontier when frontier quality is required", () => {
    const r = analyseLine({ ...line, modelId: "gpt-6.3-astra", quality: "frontier" });
    expect(r.recommendedModel.tier).toBe("frontier");
    expect(r.recommendedModel.id).toBe("mistral-large-4"); // $0.70/$2.10 = $175
    expect(r.top3.every((c) => c.model.tier === "frontier")).toBe(true);
  });

  it("routes the declared simple share to a small model", () => {
    const r = analyseLine({ ...line, routableShare: 0.5 });
    // Recommended Mistral Small 4 = $45; router Ministral 3 3B = $15.
    expect(r.routingModel.id).toBe("ministral-3-3b");
    expect(r.levers.routingMonthlyUsd).toBeCloseTo(45 - (0.5 * 45 + 0.5 * 15), 6);
  });

  it("applies the Meterline 20% discount last, on the post-lever bill", () => {
    const r = analyseLine({ ...line, modelId: "gpt-6.3-astra", repeatedPrefixShare: 0.8, delayableShare: 0.5 });
    expect(r.optimisedMonthlyUsd).toBeCloseTo(r.optimisedPreMeterlineMonthlyUsd * 0.8, 6);
    expect(r.levers.meterlineMonthlyUsd).toBeCloseTo(r.optimisedPreMeterlineMonthlyUsd * 0.2, 6);
  });

  it("does not stack Groq batch pricing with caching", () => {
    const groqLine = { ...line, repeatedPrefixShare: 0.8, delayableShare: 0.5 };
    // Cached bill: input 20M @ $0.33 + 80M @ $0.17 = $20.20, output $35.50 -> $55.70.
    // Plain bill $68.50. Groq batch share bills at 50% of plain, cache ignored:
    // 0.5 * 55.70 + 0.5 * 68.50 * 0.5 = $44.975 (stacking would give $41.775).
    expect(monthlyCostWithLevers(groqLine, modelById("groq-gpt-oss-120b"))).toBeCloseTo(44.975, 6);
  });

  it("models no batch lever where the provider lists no batch API", () => {
    const deepseekLine = { ...line, delayableShare: 1 };
    const model = modelById("deepseek-flash");
    expect(monthlyCostWithLevers(deepseekLine, model)).toBeCloseTo(monthlyCost(deepseekLine, model), 6);
  });

  it("honest zero: already-cheapest line saves nothing before Meterline", () => {
    const r = analyseWorkload([{ ...line, modelId: "ministral-3-3b", quality: "cheapest" }]);
    expect(r.currentMonthlyUsd).toBeCloseTo(15, 6); // $0.10/$0.10
    expect(r.optimisedPreMeterlineMonthlyUsd).toBeCloseTo(15, 6);
    expect(r.levers.downgradeMonthlyUsd).toBeCloseTo(0, 6);
    expect(r.levers.routingMonthlyUsd).toBeCloseTo(0, 6);
    expect(r.levers.cachingMonthlyUsd).toBeCloseTo(0, 6);
    expect(r.levers.batchMonthlyUsd).toBeCloseTo(0, 6);
  });

  it("top-3 comparison is quality-eligible and sorted by levered cost", () => {
    const top = topModels({ ...line, quality: "frontier" }, 3);
    expect(top).toHaveLength(3);
    expect(top[0].model.id).toBe("mistral-large-4");
    expect(top[0].withLeversMonthlyUsd).toBeLessThanOrEqual(top[1].withLeversMonthlyUsd);
    expect(top[1].withLeversMonthlyUsd).toBeLessThanOrEqual(top[2].withLeversMonthlyUsd);
  });

  it("catalog covers 6 providers and every price is verified with a check date", () => {
    expect(new Set(MODELS.map((m) => m.provider)).size).toBeGreaterThanOrEqual(6);
    for (const m of MODELS) {
      expect(m.priceVerified).toBe(true);
      expect(m.priceCheckedOn).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(m.inputUsdPer1M).toBeGreaterThan(0);
      expect(m.outputUsdPer1M).toBeGreaterThan(0);
    }
  });
});
