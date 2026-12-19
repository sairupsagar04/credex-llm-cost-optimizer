# Pricing sources

Every price in `lib/models.ts` was read on the provider's official pricing
page on **19 December 2026**. Prices are USD per 1M tokens, standard/global
tier, short-context rates unless noted. If a price here and a price in code
ever disagree, this file is the record of what was verified and the code is
wrong — fix the code and re-check the source.

## OpenAI

Source: https://developers.openai.com/api/docs/pricing (checked 2026-12-19)

| Model | Input | Cached input | Output | Batch |
| --- | ---: | ---: | ---: | --- |
| gpt-6.3-astra | $8.00 | $0.40 | $40.00 | 50% of Standard |
| gpt-6.2-sol | $2.00 | $0.10 | $10.00 | 50% of Standard |
| gpt-6-luna | $0.10 | $0.01 | $0.50 | 50% of Standard |

Notes: short-context rates. Prompts over 272K input tokens are priced higher
(2x input, 1.5x output on these models) — Trimline does not model the
long-context surcharge. Cache writes are billed separately (1.25x input for
30-minute retention); Trimline models cache reads only, so caching savings
are slightly overstated for write-heavy workloads. Regional processing adds
10% and is not modelled.

## Anthropic

Source: https://platform.claude.com/docs/en/about-claude/pricing (checked 2026-12-19)

| Model | Input | Cache read | Output | Batch |
| --- | ---: | ---: | ---: | --- |
| Claude Opus 5.5 (`claude-opus-5-5`) | $4.00 | $0.20 | $20.00 | 50% off |
| Claude Sonnet 5.5 (`claude-sonnet-5-5`) | $2.00 | $0.10 | $10.00 | 50% off |
| Claude Haiku 5.5 (`claude-haiku-5-5`) | $0.10 | $0.01 | $0.50 | 50% off |

Notes: Haiku 5.5 rates above are for prompts up to 100K tokens; longer
prompts are $0.50 input / $2.50 output / $0.05 cache read. Cache writes cost
1.25x (5-minute) or 2x (1-hour) the input price and are not modelled.
Anthropic states cache multipliers stack with the Batch discount. US-only
inference adds 10% and is not modelled.

## Google (Gemini)

Source: https://cloud.google.com/model-garden/pricing (checked 2026-12-19,
global endpoint)

| Model | Input | Cached input | Output | Batch |
| --- | ---: | ---: | ---: | --- |
| Gemini 4 Carbon | $4.00 | $0.20 | $20.00 | 50% of Standard |
| Gemini 4 Hydrogen | $1.50 | $0.075 | $7.50 | 50% of Standard |
| Gemini 3.5 Flash-Lite | $0.30 | $0.03 | $2.50 | 50% of Standard |

Notes: non-global endpoints add 10% and are not modelled. Explicit cache
storage is billed per hour on some Gemini models and is not modelled.
Promotional models with expiry dates (e.g. Gemini 3.8 Flash introductory
pricing through 31 Dec 2026) were deliberately left out of the catalog so
estimates do not silently expire.

## Mistral

Sources: https://docs.mistral.ai/inference/pricing and
https://docs.mistral.ai/inference/conversations/advanced/prompt-caching and
https://docs.mistral.ai/inference/batch-processing (checked 2026-12-19)

| Model | Input | Cached input | Output | Batch |
| --- | ---: | ---: | ---: | --- |
| Mistral Large 4 | $0.70 | $0.07 | $2.10 | 50% discount |
| Mistral Small 4 | $0.15 | $0.015 | $0.60 | 50% discount |
| Ministral 3 3B | $0.10 | $0.01 | $0.10 | 50% discount |

Notes: the pricing page lists no cached rate for Small 4 or Ministral 3 3B;
Mistral's prompt-caching docs state cached tokens bill at 10% of the standard
input price unless a different cached price is listed, so 10% is used.
Regional (EU) inference adds 10% and is not modelled.

## DeepSeek

Source: https://api-docs.deepseek.com/quick_start/pricing/ (checked 2026-12-19)

| Model | Input (cache miss) | Input (cache hit) | Output | Batch |
| --- | ---: | ---: | ---: | --- |
| deepseek-v4-pro | $1.32 | $0.044 | $3.96 | none listed |
| deepseek-flash (DeepSeek-V4.1-Flash) | $0.30 | $0.006 | $1.20 | none listed |

Notes: DeepSeek prices by time of day — the table uses **peak** rates
(01:00–04:00 and 06:00–10:00 UTC, Monday–Friday, excluding Chinese public
holidays); off-peak is exactly half. Using peak is the conservative choice:
a workload that can shift off-peak saves up to 50% more than Trimline shows.
No batch API is listed, so no batch lever is modelled for DeepSeek.

## Groq

Sources: https://console.groq.com/docs/model/openai/gpt-oss-120b,
https://console.groq.com/docs/model/openai/gpt-oss-20b,
https://console.groq.com/docs/batch (checked 2026-12-19)

| Model | Input | Cached input | Output | Batch |
| --- | ---: | ---: | ---: | --- |
| openai/gpt-oss-120b | $0.33 | $0.17 | $0.71 | 50% discount |
| openai/gpt-oss-20b | $0.17 | $0.09 | $0.36 | 50% discount |

Notes: open-weight models hosted on Groq. Groq states the batch discount
does **not** stack with prompt caching — batch tokens bill at the batch rate
regardless of cache status — and the cost engine models exactly that.

## What Trimline does not model

- Negotiated/enterprise discounts, committed-use plans, free tiers.
- Cache-write fees (OpenAI, Anthropic) and cache-storage fees (Google).
- Long-context surcharges (OpenAI >272K, Haiku 5.5 >100K) and regional
  inference premiums (typically +10%).
- Tool-call, grounding, image/audio and other non-token fees.
- Tokenizer differences: the same text can tokenise differently per
  provider (Anthropic notes ~30% more tokens on its newer tokenizer), so
  cross-provider comparisons assume equal token counts and should be
  validated with real prompts before switching.

The Meterline 20% credit discount is a product assumption from the
assignment brief, not a provider price; it is applied last, after every
provider lever.
