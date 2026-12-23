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

## 2026-12-22
Docs and deploy day. ARCHITECTURE, GTM, UNIT_ECONOMICS, LANDING_COPY,
METRICS and TESTS written from the actual code — unit economics shows
its assumptions and arithmetic instead of presenting invented numbers
as results, and METRICS is a measurement plan that says plainly that
nothing has been collected yet. Deployed to Render (free tier,
auto-deploy from main) at trimline-llm-cost-optimizer.onrender.com and
verified live: report links unfurl with absolute OG URLs now that
`metadataBase` falls back to the host's external URL, tampered links
404, intake returns 503 with the manual form until a key is set on the
host. Lighthouse mobile on the production build: 99/100/100. The
honest caveats: free-tier cold starts (~1 min after idle) are the real
performance risk, and Lighthouse ran against the local production
build, not the live URL, for sandbox proxy reasons — both recorded in
BUILD_LOG.md.

Later on 22 Dec the three customer conversations landed: Arc asked
friends how they cut their API costs and relayed the replies —
gateway/free tokens plus a local Qwen under an orchestrator with low
limits; Claude Code with community skills/context repos to cut token
cost; and free models for most tasks with a free-model-drafted prompt
pasted into a higher-reasoning model only for the complex slice.
Written up anonymously in CUSTOMER_CONVERSATIONS.md with the honest
limitation that these are cost-avoiding student/indie builders, not
paying customers: no spend figures were given and none are claimed.
The product read: routing, context discipline and limits beat a flat
discount, and free/local capacity is the competitor Trimline's
honest low-savings state exists for.

## 2026-12-23
Final day before the deadline (and tomorrow's Computer Networks exam), so
no new features: RETRO.md written from the build log with self-ratings left
blank for Arc, README decisions finalised with a sample report link
instead of screenshots — the encoded-workload link is the demo, and it
cannot drift from what the engine actually computes. Final checklist
against the brief: all 14 root documents present, commits on six distinct
days, 33 tests, live URL re-verified loading with the form present.
Still open, stated in RETRO.md rather than papered over: ci.yml needs a
manual push (workflows permission), intake ships dark without a host key,
and the customer conversations show cost-avoidance behaviour, not
willingness to pay.
