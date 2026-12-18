import { modelById, type ModelInfo } from "./models";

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
}

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

/** Monthly cost in USD for one line on one model, before any levers. */
export function monthlyCost(line: WorkloadLine, model: ModelInfo): number {
  const inputTokens = line.requestsPerMonth * line.avgInputTokens;
  const outputTokens = line.requestsPerMonth * line.avgOutputTokens;
  return (inputTokens / 1e6) * model.inputUsdPer1M + (outputTokens / 1e6) * model.outputUsdPer1M;
}

/**
 * Monthly cost after prompt-caching and batch levers, applied in that order
 * on the SAME model so savings are never double-counted:
 * 1. Caching reprices the repeated-prefix share of input at the cache-read rate.
 * 2. Batch discounts the delayable share of the remaining bill.
 */
export function monthlyCostWithLevers(line: WorkloadLine, model: ModelInfo): number {
  const inputTokens = line.requestsPerMonth * line.avgInputTokens;
  const outputTokens = line.requestsPerMonth * line.avgOutputTokens;
  const prefixShare = clamp01(line.repeatedPrefixShare);
  const cachedRate = model.cachedInputUsdPer1M ?? model.inputUsdPer1M;
  const inputCost =
    ((inputTokens * (1 - prefixShare)) / 1e6) * model.inputUsdPer1M +
    ((inputTokens * prefixShare) / 1e6) * cachedRate;
  const outputCost = (outputTokens / 1e6) * model.outputUsdPer1M;
  const subtotal = inputCost + outputCost;
  const batchDiscount = model.batchDiscount ?? 0;
  const delayable = clamp01(line.delayableShare);
  return subtotal * (1 - delayable * batchDiscount);
}

export interface LineResult {
  line: WorkloadLine;
  currentMonthlyUsd: number;
  withLeversMonthlyUsd: number;
  leverSavingsMonthlyUsd: number;
}

/** Day-1 stub: current cost + same-model levers. Downgrade/routing/Meterline land Day 2-3. */
export function analyseLine(line: WorkloadLine): LineResult {
  const model = modelById(line.modelId);
  const current = monthlyCost(line, model);
  const withLevers = monthlyCostWithLevers(line, model);
  return { line, currentMonthlyUsd: current, withLeversMonthlyUsd: withLevers, leverSavingsMonthlyUsd: current - withLevers };
}

export function analyseWorkload(lines: WorkloadLine[]): { results: LineResult[]; currentMonthlyUsd: number; optimisedMonthlyUsd: number; annualSavingsUsd: number } {
  const results = lines.map(analyseLine);
  const currentMonthlyUsd = results.reduce((s, r) => s + r.currentMonthlyUsd, 0);
  const optimisedMonthlyUsd = results.reduce((s, r) => s + r.withLeversMonthlyUsd, 0);
  return { results, currentMonthlyUsd, optimisedMonthlyUsd, annualSavingsUsd: (currentMonthlyUsd - optimisedMonthlyUsd) * 12 };
}
