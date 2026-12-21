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

## 2026-12-20
Results are now a shareable report: the workload is encoded into the URL
(versioned, base64url) and recomputed server-side by the same cost engine the
tests cover, so a shared link shows identical numbers and cannot be edited
into inflated savings. Decoding treats the payload as untrusted — unknown
models, bad enums, out-of-bounds volumes and oversized payloads all 404. The
report separates optimisation savings from the Meterline 20% credit and says
"already close to optimal" when the levers find under 5%, instead of dressing
the credit up as optimisation. Each report gets a dynamic OG image with its
own headline numbers. Lead capture sits after the results: validated,
honeypotted, rate-limited (5/IP/10 min), stored as append-only JSON Lines with
optional webhook forwarding for hosts with ephemeral filesystems.

## 2026-12-21
Plain-English intake shipped, dark until a key is configured. The LLM
only extracts fields; it never prices or computes savings. The schema
uses `null` for "not stated", which is what makes inferred-field marking
honest: defaults are conservative (shares 0 — no invented caching/batch
saving) and every assumed field is tagged in the form until edited.
Model output is validated as untrusted input: hallucinated models drop
the line with a warning rather than being repaired into a fabricated
baseline, percentage shares convert and get tagged, extra fields are
stripped. Cost guardrails stack: 2,000-char input cap, 5 calls/IP/10
min, 1,200-token output cap, and a daily budget (default $4, clamped
under $5) reserved at worst-case estimate before each call. The budget
and rate limiter are in-memory per instance — documented in PROMPTS.md,
not dressed up as distributed. No key is configured yet, so the route
returns 503 and the manual form is the live path; smoke-tested both
that and a mock LLM endpoint end to end.
