/**
 * Typed model catalog.
 * TODO (Day 2): replace every placeholder price with the provider's official
 * published price and record the source URL + date checked in PRICING_SOURCES.md.
 * Placeholder values below are order-of-magnitude only and MUST NOT ship in the
 * final submission unverified.
 */
export type ProviderId = "openai" | "anthropic" | "google" | "mistral" | "deepseek" | "groq";
export type QualityTier = "frontier" | "mid" | "small";
export interface ModelInfo {
  id: string;
  provider: ProviderId;
  displayName: string;
  tier: QualityTier;
  /** USD per 1M input tokens (placeholder, unverified). */
  inputUsdPer1M: number;
  /** USD per 1M output tokens (placeholder, unverified). */
  outputUsdPer1M: number;
  /** USD per 1M cached-input reads, if the provider offers prompt caching. */
  cachedInputUsdPer1M?: number;
  /** Batch API discount fraction (0.5 = 50% off), if offered. */
  batchDiscount?: number;
  priceVerified: false;
}
const m = (x: Omit<ModelInfo, "priceVerified">): ModelInfo => ({ ...x, priceVerified: false });
export const MODELS: ModelInfo[] = [
  m({ id: "openai-flagship", provider: "openai", displayName: "OpenAI flagship (TODO name)", tier: "frontier", inputUsdPer1M: 2.5, outputUsdPer1M: 10, cachedInputUsdPer1M: 1.25, batchDiscount: 0.5 }),
  m({ id: "openai-mid", provider: "openai", displayName: "OpenAI mid (TODO name)", tier: "mid", inputUsdPer1M: 0.15, outputUsdPer1M: 0.6, cachedInputUsdPer1M: 0.075, batchDiscount: 0.5 }),
  m({ id: "openai-small", provider: "openai", displayName: "OpenAI small (TODO name)", tier: "small", inputUsdPer1M: 0.1, outputUsdPer1M: 0.4, batchDiscount: 0.5 }),
  m({ id: "anthropic-flagship", provider: "anthropic", displayName: "Anthropic flagship (TODO name)", tier: "frontier", inputUsdPer1M: 3, outputUsdPer1M: 15, cachedInputUsdPer1M: 0.3, batchDiscount: 0.5 }),
  m({ id: "anthropic-mid", provider: "anthropic", displayName: "Anthropic mid (TODO name)", tier: "mid", inputUsdPer1M: 0.8, outputUsdPer1M: 4, cachedInputUsdPer1M: 0.08, batchDiscount: 0.5 }),
  m({ id: "anthropic-small", provider: "anthropic", displayName: "Anthropic small (TODO name)", tier: "small", inputUsdPer1M: 0.25, outputUsdPer1M: 1.25, batchDiscount: 0.5 }),
  m({ id: "google-flagship", provider: "google", displayName: "Gemini flagship (TODO name)", tier: "frontier", inputUsdPer1M: 1.25, outputUsdPer1M: 10, cachedInputUsdPer1M: 0.31, batchDiscount: 0.5 }),
  m({ id: "google-mid", provider: "google", displayName: "Gemini mid (TODO name)", tier: "mid", inputUsdPer1M: 0.3, outputUsdPer1M: 2.5, cachedInputUsdPer1M: 0.075, batchDiscount: 0.5 }),
  m({ id: "google-small", provider: "google", displayName: "Gemini small (TODO name)", tier: "small", inputUsdPer1M: 0.1, outputUsdPer1M: 0.4, batchDiscount: 0.5 }),
  m({ id: "mistral-flagship", provider: "mistral", displayName: "Mistral flagship (TODO name)", tier: "frontier", inputUsdPer1M: 2, outputUsdPer1M: 6, batchDiscount: 0.5 }),
  m({ id: "mistral-mid", provider: "mistral", displayName: "Mistral mid (TODO name)", tier: "mid", inputUsdPer1M: 0.4, outputUsdPer1M: 2, batchDiscount: 0.5 }),
  m({ id: "mistral-small", provider: "mistral", displayName: "Mistral small (TODO name)", tier: "small", inputUsdPer1M: 0.1, outputUsdPer1M: 0.3, batchDiscount: 0.5 }),
  m({ id: "deepseek-flagship", provider: "deepseek", displayName: "DeepSeek flagship (TODO name)", tier: "frontier", inputUsdPer1M: 0.55, outputUsdPer1M: 2.19, cachedInputUsdPer1M: 0.14 }),
  m({ id: "deepseek-mid", provider: "deepseek", displayName: "DeepSeek mid (TODO name)", tier: "mid", inputUsdPer1M: 0.27, outputUsdPer1M: 1.1, cachedInputUsdPer1M: 0.07 }),
  m({ id: "deepseek-small", provider: "deepseek", displayName: "DeepSeek small (TODO name)", tier: "small", inputUsdPer1M: 0.14, outputUsdPer1M: 0.28, cachedInputUsdPer1M: 0.014 }),
  m({ id: "groq-llama-flagship", provider: "groq", displayName: "Llama flagship on Groq (TODO name)", tier: "frontier", inputUsdPer1M: 0.59, outputUsdPer1M: 0.79 }),
  m({ id: "groq-llama-mid", provider: "groq", displayName: "Llama mid on Groq (TODO name)", tier: "mid", inputUsdPer1M: 0.2, outputUsdPer1M: 0.2 }),
  m({ id: "groq-llama-small", provider: "groq", displayName: "Llama small on Groq (TODO name)", tier: "small", inputUsdPer1M: 0.05, outputUsdPer1M: 0.08 }),
];
export const modelById = (id: string): ModelInfo => {
  const found = MODELS.find((x) => x.id === id);
  if (!found) throw new Error(`Unknown model id: ${id}`);
  return found;
};
