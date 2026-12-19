# Devlog

## 2026-12-18
Started Trimline. Chose Next.js App Router + TypeScript + Tailwind + Vitest.
Cost engine is pure functions in `lib/` so UI, tests and (later) the shareable
report page all compute identical numbers. Prices are placeholders flagged
`priceVerified: false` in the catalog type itself — the type system makes it
impossible to silently ship an unverified price as verified; Day 2 replaces them
with sourced values. CI workflow written locally; pushing it needs a manual step
(GitHub App permission), tracked for Day 2.

## 2026-12-19
Replaced placeholder prices with verified ones: 16 models, 6 providers, each read on
the official pricing page today (PRICING_SOURCES.md). Catalog type now requires
`priceVerified: true` plus a check date, and a test enforces both. Engine is a
waterfall — downgrade → routing → caching → batch → Meterline 20% — where each
stage is computed in full, so lever savings sum exactly to the total; a test proves
it. Two provider quirks are modelled rather than averaged away: Groq's batch
discount does not stack with caching, and DeepSeek (no batch API, peak/off-peak
pricing) is costed at peak rates. Tier mapping and its limits are in MODEL_TIERS.md:
same tier is not a claim of identical quality, and cross-provider switches need the
team's own evals.
