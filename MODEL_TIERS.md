# Model tiers

Trimline groups models into three quality tiers so a downgrade recommendation
never silently trades away more quality than the user said they need. The
tiers are Trimline's grouping, based on each provider's own positioning of
its models (flagship vs everyday vs high-volume) — they are **not** a claim
that two models in the same tier score identically on benchmarks. Any switch
should be validated on the team's own evals before production traffic moves;
the report says so wherever a cross-provider downgrade is recommended.

## Tier definitions

| Tier | Meaning | Typical work |
| --- | --- | --- |
| frontier | Provider's flagship / hardest-reasoning model | Complex agents, hard coding, long-horizon reasoning |
| mid | Provider's everyday production model | Chat, RAG answers, code assistance, summarisation |
| small | Provider's high-volume / latency model | Classification, extraction, routing, short replies |

## Quality requirements map to tiers

| User requirement | Eligible tiers |
| --- | --- |
| Frontier — hardest tasks only | frontier |
| Good enough — production default | frontier, mid |
| Cheapest that works | frontier, mid, small |

Routing is separate: the user declares what share of requests is simple
enough for a small model, and only that share is routed. The engine never
assumes a routable share.

## Catalog by tier

| Tier | Models |
| --- | --- |
| frontier | GPT-6.3 Astra (OpenAI), Claude Opus 5.5 (Anthropic), Gemini 4 Carbon (Google), Mistral Large 4 (Mistral), DeepSeek V4 Pro (DeepSeek) |
| mid | GPT-6.2 Sol (OpenAI), Claude Sonnet 5.5 (Anthropic), Gemini 4 Hydrogen (Google), Mistral Small 4 (Mistral), DeepSeek V4.1 Flash (DeepSeek), GPT-OSS 120B (Groq) |
| small | GPT-6 Luna (OpenAI), Claude Haiku 5.5 (Anthropic), Gemini 3.5 Flash-Lite (Google), Ministral 3 3B (Mistral), GPT-OSS 20B (Groq) |

DeepSeek lists only two API models and Groq hosts open-weight models, so
neither has a full frontier/mid/small ladder in the catalog; that reflects
their actual line-ups on 19 Dec 2026, not an omission.

## Sources for positioning

Provider model/pricing pages, checked 19 December 2026 (full price tables in
PRICING_SOURCES.md):

- OpenAI: https://developers.openai.com/api/docs/pricing —
  GPT-6.2 Sol is positioned as the price-performance balance model, GPT-6
  Luna for cost-sensitive workloads.
- Anthropic: https://platform.claude.com/docs/en/models/overview —
  Opus 5.5 for long-running agentic work, Sonnet 5.5 as the speed/intelligence
  balance, Haiku 5.5 for high-volume classification, extraction and routing.
- Google: https://cloud.google.com/model-garden/pricing — Gemini 4 Carbon /
  Hydrogen and Flash-Lite price ladder.
- Mistral: https://docs.mistral.ai/inference/pricing — Large 4 flagship,
  Small 4, Ministral 3 edge models.
- DeepSeek: https://api-docs.deepseek.com/quick_start/pricing/ — V4 Pro and
  V4.1 Flash are the two API models.
- Groq: https://console.groq.com/docs/model/openai/gpt-oss-120b and
  https://console.groq.com/docs/model/openai/gpt-oss-20b — Groq publishes
  benchmark figures for these open-weight models on those pages (e.g.
  GPT-OSS 120B: MMLU 90.0%, SWE-Bench Verified 62.4% as listed by Groq,
  checked 19 Dec 2026). No equivalent single benchmark table is published
  across all six providers, so Trimline does not invent one.

## Honest limits

- Same tier ≠ same quality. A mid-tier open-weight model and a mid-tier
  proprietary model differ in tool use, context handling, latency and
  failure modes; price is only one axis.
- Token counts are assumed equal across providers (see PRICING_SOURCES.md).
- Context windows differ (e.g. 131K on Groq's GPT-OSS models vs ~1M on the
  frontier proprietary models); a workload with very long prompts may not
  fit a cheaper model at all. Trimline does not yet check prompt length
  against context windows.
