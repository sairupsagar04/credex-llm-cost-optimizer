import { MODELS, modelById, type ModelInfo, type QualityTier } from "./models";

export type TaskType = "chat" | "classification" | "summarisation" | "code" | "rag" | "agentic";
export type QualityRequirement = "frontier" | "good-enough" | "cheapest";

export interface WorkloadLine {
  id: string;
  label: string;
  modelId: string;
  requestsPerMonth: number;
  avgInputTokens: number;
  avgOutputTokens: number;
  taskType: TaskType;
  quality: QualityRequirement;
  /** Share (0..1) of input tokens that are a repeated prefix (cacheable). */
  repeatedPrefixShare: number;
  /** Share (0..1) of requests that can wait up to 24h (batch-eligible). */
  delayableShare: number;
  /**
   * Share (0..1) of requests simple enough to route to a small model
   * (classification, extraction, short replies…). Declared by the user;
   * the engine never assumes it.
   */
  routableShare: number;
}

/** Meterline credit discount from the brief, applied last. */
export const METERLINE_DISCOUNT = 0.2;

const clamp01 = (n: number) => Math.min(1, Math.max(0, Number.isFinite(n) ? n : 0));
const nonNegative = (n: number) => Math.max(0, Number.isFinite(n) ? n : 0);

/** Monthly cost in USD for one line on one model, before any levers. */
export function monthlyCost(line: WorkloadLine, model: ModelInfo): number {
  const inputTokens = nonNegative(line.requestsPerMonth) * nonNegative(line.avgInputTokens);
  const outputTokens = nonNegative(line.requestsPerMonth) * nonNegative(line.avgOutputTokens);
  return (inputTokens / 1e6) * model.inputUsdPer1M + (outputTokens / 1e6) * model.outputUsdPer1M;
}

/** Monthly cost after prompt caching only (repeated prefix at cache-read rate). */
export function monthlyCostWithCaching(line: WorkloadLine, model: ModelInfo): number {
  const inputTokens = nonNegative(line.requestsPerMonth) * nonNegative(line.avgInputTokens);
  const outputTokens = nonNegative(line.requestsPerMonth) * nonNegative(line.avgOutputTokens);
  const prefixShare = clamp01(line.repeatedPrefixShare);
  const cachedRate = model.cachedInputUsdPer1M ?? model.inputUsdPer1M;
  const inputCost =
    ((inputTokens * (1 - prefixShare)) / 1e6) * model.inputUsdPer1M +
    ((inputTokens * prefixShare) / 1e6) * cachedRate;
  return inputCost + (outputTokens / 1e6) * model.outputUsdPer1M;
}

/**
 * Monthly cost after caching + batch, applied in that order on the SAME
 * model so savings are never double-counted:
 * 1. Caching reprices the repeated-prefix share of input at the cache-read rate.
 * 2. Batch discounts the delayable share of what remains.
 * Exception: where a provider's batch pricing does not stack with caching
 * (Groq), the batch share is priced from the uncached bill instead.
 */
export function monthlyCostWithLevers(line: WorkloadLine, model: ModelInfo): number {
  const delayable = clamp01(line.delayableShare);
  const batchDiscount = model.batchDiscount ?? 0;
  if (batchDiscount === 0 || delayable === 0) return monthlyCostWithCaching(line, model);
  if (model.batchStacksWithCaching === false) {
    return (
      monthlyCostWithCaching(line, model) * (1 - delayable) +
      monthlyCost(line, model) * delayable * (1 - batchDiscount)
    );
  }
  return monthlyCostWithCaching(line, model) * (1 - delayable * batchDiscount);
}

/** Tiers that satisfy a quality requirement. See MODEL_TIERS.md. */
export function eligibleTiers(quality: QualityRequirement): QualityTier[] {
  switch (quality) {
    case "frontier":
      return ["frontier"];
    case "good-enough":
      return ["frontier", "mid"];
    case "cheapest":
      return ["frontier", "mid", "small"];
  }
}

export function eligibleModels(quality: QualityRequirement): ModelInfo[] {
  const tiers = eligibleTiers(quality);
  return MODELS.filter((m) => tiers.includes(m.tier));
}

export interface ModelComparison {
  model: ModelInfo;
  /** Plain monthly cost, no levers. */
  monthlyUsd: number;
  /** Monthly cost with this line's caching + batch levers applied. */
  withLeversMonthlyUsd: number;
}

/**
 * Top-N cheapest models that meet the line's quality requirement, ranked by
 * levered monthly cost. The current model is included when it is eligible,
 * so "you are already on the cheapest option" is a possible, honest result.
 */
export function topModels(line: WorkloadLine, n = 3): ModelComparison[] {
  return eligibleModels(line.quality)
    .map((model) => ({
      model,
      monthlyUsd: monthlyCost(line, model),
      withLeversMonthlyUsd: monthlyCostWithLevers(line, model),
    }))
    .sort((a, b) => a.withLeversMonthlyUsd - b.withLeversMonthlyUsd)
    .slice(0, n);
}

/**
 * Downgrade recommendation: cheapest quality-eligible model by plain cost.
 * If the current model does not meet the stated quality requirement, this
 * can be more expensive than current — that is reported honestly, not hidden.
 */
export function recommendedModel(line: WorkloadLine): ModelInfo {
  return eligibleModels(line.quality).reduce((best, m) =>
    monthlyCost(line, m) < monthlyCost(line, best) ? m : best,
  );
}

/**
 * Routing target: cheapest small-tier model by levered cost, but only when
 * it actually beats the recommended model; otherwise routing saves nothing
 * and the recommended model is returned.
 */
export function routingModel(line: WorkloadLine, recommended: ModelInfo): ModelInfo {
  const cheapestSmall = MODELS.filter((m) => m.tier === "small").reduce((best, m) =>
    monthlyCostWithLevers(line, m) < monthlyCostWithLevers(line, best) ? m : best,
  );
  return monthlyCostWithLevers(line, cheapestSmall) < monthlyCostWithLevers(line, recommended)
    ? cheapestSmall
    : recommended;
}

export interface LeverBreakdown {
  downgradeMonthlyUsd: number;
  routingMonthlyUsd: number;
  cachingMonthlyUsd: number;
  batchMonthlyUsd: number;
  meterlineMonthlyUsd: number;
}

export interface LineResult {
  line: WorkloadLine;
  currentModel: ModelInfo;
  recommendedModel: ModelInfo;
  routingModel: ModelInfo;
  currentMonthlyUsd: number;
  /** After downgrade + routing + caching + batch, before Meterline. */
  optimisedPreMeterlineMonthlyUsd: number;
  /** After every lever including the Meterline 20% credit discount. */
  optimisedMonthlyUsd: number;
  totalSavingsMonthlyUsd: number;
  /** Per-lever savings; the five values sum exactly to totalSavingsMonthlyUsd. */
  levers: LeverBreakdown;
  top3: ModelComparison[];
}

/**
 * Full line analysis as a waterfall. Each stage is computed in full and a
 * lever's saving is the drop from the previous stage, so the five lever
 * savings sum exactly to the total — no double-counting:
 *   current → downgrade → routing → caching → batch → Meterline 20%
 * Routing blends the recommended model with the small routing target by
 * the user-declared routable share; caching/batch then apply to the blend.
 */
export function analyseLine(line: WorkloadLine): LineResult {
  const current = modelById(line.modelId);
  const recommended = recommendedModel(line);
  const router = routingModel(line, recommended);
  const routable = clamp01(line.routableShare);
  const blend = (cost: (m: ModelInfo) => number) =>
    (1 - routable) * cost(recommended) + routable * cost(router);

  const stageCurrent = monthlyCost(line, current);
  const stageDowngrade = monthlyCost(line, recommended);
  const stageRouting = blend((m) => monthlyCost(line, m));
  const stageCaching = blend((m) => monthlyCostWithCaching(line, m));
  const stageBatch = blend((m) => monthlyCostWithLevers(line, m));
  const stageMeterline = stageBatch * (1 - METERLINE_DISCOUNT);

  return {
    line,
    currentModel: current,
    recommendedModel: recommended,
    routingModel: router,
    currentMonthlyUsd: stageCurrent,
    optimisedPreMeterlineMonthlyUsd: stageBatch,
    optimisedMonthlyUsd: stageMeterline,
    totalSavingsMonthlyUsd: stageCurrent - stageMeterline,
    levers: {
      downgradeMonthlyUsd: stageCurrent - stageDowngrade,
      routingMonthlyUsd: stageDowngrade - stageRouting,
      cachingMonthlyUsd: stageRouting - stageCaching,
      batchMonthlyUsd: stageCaching - stageBatch,
      meterlineMonthlyUsd: stageBatch - stageMeterline,
    },
    top3: topModels(line, 3),
  };
}

export interface WorkloadResult {
  results: LineResult[];
  currentMonthlyUsd: number;
  optimisedPreMeterlineMonthlyUsd: number;
  optimisedMonthlyUsd: number;
  monthlySavingsUsd: number;
  annualSavingsUsd: number;
  levers: LeverBreakdown;
}

export function analyseWorkload(lines: WorkloadLine[]): WorkloadResult {
  const results = lines.map(analyseLine);
  const sum = (pick: (r: LineResult) => number) => results.reduce((s, r) => s + pick(r), 0);
  const currentMonthlyUsd = sum((r) => r.currentMonthlyUsd);
  const optimisedMonthlyUsd = sum((r) => r.optimisedMonthlyUsd);
  return {
    results,
    currentMonthlyUsd,
    optimisedPreMeterlineMonthlyUsd: sum((r) => r.optimisedPreMeterlineMonthlyUsd),
    optimisedMonthlyUsd,
    monthlySavingsUsd: currentMonthlyUsd - optimisedMonthlyUsd,
    annualSavingsUsd: (currentMonthlyUsd - optimisedMonthlyUsd) * 12,
    levers: {
      downgradeMonthlyUsd: sum((r) => r.levers.downgradeMonthlyUsd),
      routingMonthlyUsd: sum((r) => r.levers.routingMonthlyUsd),
      cachingMonthlyUsd: sum((r) => r.levers.cachingMonthlyUsd),
      batchMonthlyUsd: sum((r) => r.levers.batchMonthlyUsd),
      meterlineMonthlyUsd: sum((r) => r.levers.meterlineMonthlyUsd),
    },
  };
}
