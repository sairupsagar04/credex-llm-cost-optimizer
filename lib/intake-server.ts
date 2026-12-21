import { MODELS } from "./models";
import {
  DailyBudget,
  estimateIntakeCallUsd,
  intakeSystemPrompt,
  validateIntakeOutput,
  type IntakeResult,
} from "./intake";

/**
 * Server-only LLM call for plain-English intake. The API key is read from
 * the environment and never reaches the client bundle; without a key the
 * intake is simply unavailable and the manual form is the fallback.
 *
 * Configuration (all server-side env vars, see README):
 * - INTAKE_LLM_API_KEY   required to enable intake
 * - INTAKE_LLM_BASE_URL  OpenAI-compatible base (default https://api.openai.com/v1)
 * - INTAKE_LLM_MODEL     extraction model (default: catalog small model)
 * - INTAKE_DAILY_BUDGET_USD  daily visitor-cost cap, clamped under $5
 * - INTAKE_INPUT_USD_PER_1M / INTAKE_OUTPUT_USD_PER_1M
 *     rates used for the worst-case estimate when the configured model is
 *     not in the priced catalog
 */

const MAX_OUTPUT_TOKENS = 1200;
const TIMEOUT_MS = 25_000;
/** Brief cap: visitor-triggered LLM cost stays under $5/day. */
const HARD_DAILY_CAP_USD = 4.99;

interface IntakeConfig {
  apiKey: string;
  baseUrl: string;
  model: string;
  inputUsdPer1M: number;
  outputUsdPer1M: number;
  dailyBudgetUsd: number;
}

function readConfig(): IntakeConfig | null {
  const apiKey = process.env.INTAKE_LLM_API_KEY?.trim();
  if (!apiKey) return null;
  const model = process.env.INTAKE_LLM_MODEL?.trim() || "gpt-6-luna";
  // Price the worst-case estimate from the verified catalog when the
  // configured model is in it; otherwise fall back to conservative
  // small-model rates (overridable) so the cap still binds.
  const catalogued = MODELS.find((m) => m.apiModelName === model || m.id === model);
  const rate = (env: string | undefined, fallback: number) => {
    const parsed = Number(env);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
  };
  const budget = rate(process.env.INTAKE_DAILY_BUDGET_USD, 4);
  return {
    apiKey,
    baseUrl: (process.env.INTAKE_LLM_BASE_URL?.trim() || "https://api.openai.com/v1").replace(/\/$/, ""),
    model,
    inputUsdPer1M: rate(process.env.INTAKE_INPUT_USD_PER_1M, catalogued?.inputUsdPer1M ?? 0.15),
    outputUsdPer1M: rate(process.env.INTAKE_OUTPUT_USD_PER_1M, catalogued?.outputUsdPer1M ?? 0.6),
    dailyBudgetUsd: Math.min(budget, HARD_DAILY_CAP_USD),
  };
}

// One budget per server instance; resets on UTC day change. The cap is
// charged at worst-case estimate per call, before the call is made.
let budget: DailyBudget | null = null;
let budgetCapUsd = 0;

export type IntakeOutcome =
  | { ok: true; result: IntakeResult }
  | { ok: false; status: number; code: string; error: string };

const unavailable = (status: number, code: string, error: string): IntakeOutcome => ({
  ok: false,
  status,
  code,
  error,
});

export async function runIntake(text: string): Promise<IntakeOutcome> {
  const config = readConfig();
  if (!config) {
    return unavailable(
      503,
      "intake_unavailable",
      "Plain-English intake is not switched on yet — the form below does the same job.",
    );
  }

  const systemPrompt = intakeSystemPrompt();
  const worstCaseUsd = estimateIntakeCallUsd({
    promptChars: systemPrompt.length,
    textChars: text.length,
    maxOutputTokens: MAX_OUTPUT_TOKENS,
    inputUsdPer1M: config.inputUsdPer1M,
    outputUsdPer1M: config.outputUsdPer1M,
  });
  if (!budget || budgetCapUsd !== config.dailyBudgetUsd) {
    budget = new DailyBudget(config.dailyBudgetUsd);
    budgetCapUsd = config.dailyBudgetUsd;
  }
  if (!budget.trySpend(worstCaseUsd)) {
    return unavailable(
      429,
      "daily_cap_reached",
      "Today's plain-English intake budget is used up — the form below still works.",
    );
  }

  let content: string;
  try {
    const response = await fetch(`${config.baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${config.apiKey}`,
      },
      body: JSON.stringify({
        model: config.model,
        temperature: 0,
        max_tokens: MAX_OUTPUT_TOKENS,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: text },
        ],
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!response.ok) {
      return unavailable(502, "llm_failed", "The intake model could not be reached — use the form below.");
    }
    const payload = (await response.json()) as {
      choices?: Array<{ message?: { content?: unknown } }>;
    };
    const raw = payload.choices?.[0]?.message?.content;
    if (typeof raw !== "string" || raw.length === 0) {
      return unavailable(502, "llm_failed", "The intake model returned nothing usable — use the form below.");
    }
    content = raw;
  } catch {
    return unavailable(502, "llm_failed", "The intake model could not be reached — use the form below.");
  }

  let parsed: unknown;
  try {
    // JSON mode should make this plain JSON; strip code fences defensively
    // for providers that ignore response_format.
    parsed = JSON.parse(content.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, ""));
  } catch {
    return unavailable(502, "invalid_output", "The intake model returned an unreadable answer — use the form below.");
  }

  const validation = validateIntakeOutput(parsed);
  if (!validation.ok) {
    return unavailable(502, "invalid_output", `${validation.error} Use the form below.`);
  }
  return { ok: true, result: validation.result };
}
