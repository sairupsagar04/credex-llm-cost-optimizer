/**
 * Typed model catalog.
 *
 * Every price below was checked against the provider's official pricing page
 * on 2026-12-19. Sources, assumptions and caveats live in PRICING_SOURCES.md;
 * how models map to quality tiers lives in MODEL_TIERS.md. Do not edit a price
 * here without updating PRICING_SOURCES.md with the source and date checked.
 *
 * Prices are USD per 1M tokens, standard/global tier, short-context rates
 * unless a model's `notes` say otherwise.
 */
export type ProviderId = "openai" | "anthropic" | "google" | "mistral" | "deepseek" | "groq";
export type QualityTier = "frontier" | "mid" | "small";

export interface ModelInfo {
  /** Trimline-internal id (stable; used in saved form state). */
  id: string;
  provider: ProviderId;
  displayName: string;
  /** Provider API model name, where it differs from the display name. */
  apiModelName: string;
  tier: QualityTier;
  /** USD per 1M input tokens. */
  inputUsdPer1M: number;
  /** USD per 1M output tokens. */
  outputUsdPer1M: number;
  /** USD per 1M cached-input reads, if the provider offers prompt caching. */
  cachedInputUsdPer1M?: number;
  /** Batch API discount fraction (0.5 = 50% off), if offered. */
  batchDiscount?: number;
  /**
   * False when the provider's batch pricing does not stack with prompt
   * caching (Groq: batch tokens bill at the batch rate regardless of cache
   * status). Defaults to true.
   */
  batchStacksWithCaching?: boolean;
  priceVerified: true;
  /** Date the price was last checked on the official page (YYYY-MM-DD). */
  priceCheckedOn: string;
  notes?: string;
}

const CHECKED = "2026-12-19";
const m = (x: Omit<ModelInfo, "priceVerified" | "priceCheckedOn">): ModelInfo => ({
  ...x,
  priceVerified: true,
  priceCheckedOn: CHECKED,
});

export const MODELS: ModelInfo[] = [
  // OpenAI — developers.openai.com/api/docs/pricing (short-context rates;
  // prompts over 272K input tokens are priced higher). Batch = 50% of Standard.
  m({ id: "gpt-6.3-astra", provider: "openai", displayName: "GPT-6.3 Astra (OpenAI)", apiModelName: "gpt-6.3-astra", tier: "frontier", inputUsdPer1M: 8, outputUsdPer1M: 40, cachedInputUsdPer1M: 0.4, batchDiscount: 0.5 }),
  m({ id: "gpt-6.2-sol", provider: "openai", displayName: "GPT-6.2 Sol (OpenAI)", apiModelName: "gpt-6.2-sol", tier: "mid", inputUsdPer1M: 2, outputUsdPer1M: 10, cachedInputUsdPer1M: 0.1, batchDiscount: 0.5 }),
  m({ id: "gpt-6-luna", provider: "openai", displayName: "GPT-6 Luna (OpenAI)", apiModelName: "gpt-6-luna", tier: "small", inputUsdPer1M: 0.1, outputUsdPer1M: 0.5, cachedInputUsdPer1M: 0.01, batchDiscount: 0.5 }),

  // Anthropic — platform.claude.com/docs/en/about-claude/pricing.
  // Batch API = 50% off input and output; cache-read rates as listed.
  m({ id: "claude-opus-5.5", provider: "anthropic", displayName: "Claude Opus 5.5 (Anthropic)", apiModelName: "claude-opus-5-5", tier: "frontier", inputUsdPer1M: 4, outputUsdPer1M: 20, cachedInputUsdPer1M: 0.2, batchDiscount: 0.5 }),
  m({ id: "claude-sonnet-5.5", provider: "anthropic", displayName: "Claude Sonnet 5.5 (Anthropic)", apiModelName: "claude-sonnet-5-5", tier: "mid", inputUsdPer1M: 2, outputUsdPer1M: 10, cachedInputUsdPer1M: 0.1, batchDiscount: 0.5 }),
  m({
    id: "claude-haiku-5.5", provider: "anthropic", displayName: "Claude Haiku 5.5 (Anthropic)", apiModelName: "claude-haiku-5-5", tier: "small",
    inputUsdPer1M: 0.1, outputUsdPer1M: 0.5, cachedInputUsdPer1M: 0.01, batchDiscount: 0.5,
    notes: "Rate for prompts up to 100K tokens; longer prompts are $0.50 in / $2.50 out per 1M.",
  }),

  // Google — cloud.google.com/model-garden/pricing (global endpoint).
  // Gemini Batch/Flex tiers are 50% of Standard.
  m({ id: "gemini-4-carbon", provider: "google", displayName: "Gemini 4 Carbon (Google)", apiModelName: "gemini-4-carbon", tier: "frontier", inputUsdPer1M: 4, outputUsdPer1M: 20, cachedInputUsdPer1M: 0.2, batchDiscount: 0.5 }),
  m({ id: "gemini-4-hydrogen", provider: "google", displayName: "Gemini 4 Hydrogen (Google)", apiModelName: "gemini-4-hydrogen", tier: "mid", inputUsdPer1M: 1.5, outputUsdPer1M: 7.5, cachedInputUsdPer1M: 0.075, batchDiscount: 0.5 }),
  m({ id: "gemini-3.5-flash-lite", provider: "google", displayName: "Gemini 3.5 Flash-Lite (Google)", apiModelName: "gemini-3.5-flash-lite", tier: "small", inputUsdPer1M: 0.3, outputUsdPer1M: 2.5, cachedInputUsdPer1M: 0.03, batchDiscount: 0.5 }),

  // Mistral — docs.mistral.ai/inference/pricing. Batch = 50% discount.
  // Where the pricing page lists no cached rate, Mistral's prompt-caching
  // docs bill cached tokens at 10% of the standard input price.
  m({ id: "mistral-large-4", provider: "mistral", displayName: "Mistral Large 4 (Mistral)", apiModelName: "mistral-large-4", tier: "frontier", inputUsdPer1M: 0.7, outputUsdPer1M: 2.1, cachedInputUsdPer1M: 0.07, batchDiscount: 0.5 }),
  m({ id: "mistral-small-4", provider: "mistral", displayName: "Mistral Small 4 (Mistral)", apiModelName: "mistral-small-4", tier: "mid", inputUsdPer1M: 0.15, outputUsdPer1M: 0.6, cachedInputUsdPer1M: 0.015, batchDiscount: 0.5, notes: "Cached rate = 10% of input per Mistral prompt-caching docs (no per-model cached rate listed)." }),
  m({ id: "ministral-3-3b", provider: "mistral", displayName: "Ministral 3 3B (Mistral)", apiModelName: "ministral-3-3b", tier: "small", inputUsdPer1M: 0.1, outputUsdPer1M: 0.1, cachedInputUsdPer1M: 0.01, batchDiscount: 0.5, notes: "Cached rate = 10% of input per Mistral prompt-caching docs (no per-model cached rate listed)." }),

  // DeepSeek — api-docs.deepseek.com/quick_start/pricing. Only two API models.
  // Peak rates are used (conservative); off-peak is exactly half. DeepSeek
  // lists no batch API, so no batch lever is modelled for these models.
  m({
    id: "deepseek-v4-pro", provider: "deepseek", displayName: "DeepSeek V4 Pro (DeepSeek)", apiModelName: "deepseek-v4-pro", tier: "frontier",
    inputUsdPer1M: 1.32, outputUsdPer1M: 3.96, cachedInputUsdPer1M: 0.044,
    notes: "Peak rate (01:00–04:00 and 06:00–10:00 UTC, Mon–Fri); off-peak is half. No batch API listed.",
  }),
  m({
    id: "deepseek-flash", provider: "deepseek", displayName: "DeepSeek V4.1 Flash (DeepSeek)", apiModelName: "deepseek-flash", tier: "mid",
    inputUsdPer1M: 0.3, outputUsdPer1M: 1.2, cachedInputUsdPer1M: 0.006,
    notes: "Peak rate (01:00–04:00 and 06:00–10:00 UTC, Mon–Fri); off-peak is half. No batch API listed.",
  }),

  // Groq — console.groq.com/docs/model/... Batch = 50% off, but Groq states
  // the batch discount does not stack with prompt caching.
  m({
    id: "groq-gpt-oss-120b", provider: "groq", displayName: "GPT-OSS 120B (Groq)", apiModelName: "openai/gpt-oss-120b", tier: "mid",
    inputUsdPer1M: 0.33, outputUsdPer1M: 0.71, cachedInputUsdPer1M: 0.17, batchDiscount: 0.5, batchStacksWithCaching: false,
    notes: "Open-weight model hosted on Groq. Batch discount does not stack with caching on Groq.",
  }),
  m({
    id: "groq-gpt-oss-20b", provider: "groq", displayName: "GPT-OSS 20B (Groq)", apiModelName: "openai/gpt-oss-20b", tier: "small",
    inputUsdPer1M: 0.17, outputUsdPer1M: 0.36, cachedInputUsdPer1M: 0.09, batchDiscount: 0.5, batchStacksWithCaching: false,
    notes: "Open-weight model hosted on Groq. Batch discount does not stack with caching on Groq.",
  }),
];

export const modelById = (id: string): ModelInfo => {
  const found = MODELS.find((x) => x.id === id);
  if (!found) throw new Error(`Unknown model id: ${id}`);
  return found;
};

export const isKnownModelId = (id: string): boolean => MODELS.some((x) => x.id === id);
