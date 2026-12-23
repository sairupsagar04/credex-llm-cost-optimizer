# Retro — Trimline (LLM Cost Optimizer by Meterline)

Six days, 18–23 December 2026, built alongside V Semester exams
(Operating Systems on 19 Dec, Computer Networks on 24 Dec — the
submission deadline day). This retro is written from BUILD_LOG.md and
DEVLOG.md; where the log does not record something, this file does not
invent it.

## What shipped

- **Day 1 (18 Dec):** Next.js/TypeScript scaffold, multi-workload form
  with localStorage persistence, typed model-catalog structure with
  placeholder prices explicitly flagged unverified in the type itself,
  deterministic cost-engine stub (caching then batch, no
  double-counting), 3 tests.
- **Day 2 (19 Dec):** Real catalog — 16 models across 6 providers,
  every price checked on the provider's official pricing page that day
  (PRICING_SOURCES.md, MODEL_TIERS.md). Full lever waterfall:
  downgrade → routing → caching → batch → Meterline 20%, with per-lever
  savings summing exactly to the total. Top-3 cheapest
  quality-eligible models per workload line. 12 tests.
- **Day 3 (20 Dec):** Shareable report page — the workload is encoded
  in the URL and recomputed server-side after strict validation, so a
  shared link cannot be edited into fake savings. Headline
  spend/savings, lever chart, per-line breakdown, honest
  low-savings and costs-more states, dynamic OG image per report,
  lead capture after results (validation, honeypot, rate limiting,
  JSON Lines storage + optional webhook). 20 tests.
- **Day 4 (21 Dec):** Plain-English intake via a server route. The LLM
  only extracts workload fields; it never prices anything. Schema
  validation treats model output as untrusted, unstated fields stay
  null and become conservative, visibly "inferred" defaults, and the
  manual form is always the fallback. Rate limit, input cap and a
  daily spend cap hard-clamped under $5. PROMPTS.md. 33 tests.
- **Day 5 (22 Dec):** ARCHITECTURE.md, GTM.md, UNIT_ECONOMICS.md,
  LANDING_COPY.md, METRICS.md, TESTS.md. Deployed to Render and
  verified live. Lighthouse mobile against the production build:
  Performance 99, Accessibility 100, Best Practices 100. Three real
  customer conversations recorded the same evening
  (CUSTOMER_CONVERSATIONS.md).
- **Day 6 (23 Dec):** This retro, README decisions finalised, final
  checklist against the brief, submission answers prepared. No new
  features — polish and honesty passes only, the day before an exam
  and the deadline.

## What went well

- **The money maths is auditable.** The cost engine is pure,
  deterministic functions shared by the UI, the report page and the
  tests. The LLM is kept away from pricing entirely — it extracts
  fields, the engine computes every number. That separation is the
  product's trust story, and a test proves the levers are not
  double-counted.
- **Prices are sourced, not remembered.** Every catalog price was read
  on the provider's official page on 19 Dec, with the check date,
  assumptions and unmodelled fees recorded. The catalog type requires
  `priceVerified: true` plus a check date, and a test enforces both —
  an unverified price cannot silently ship as verified.
- **Honest states instead of inflated savings.** When the levers find
  under 5%, the report says "already close to optimal" and separates
  real optimisation from the Meterline 20% credit. When the stated
  quality bar is above the current models, it says the optimised
  setup costs more. The customer conversations are labelled for what
  they are (see below), unit economics shows its assumptions, and
  METRICS.md says plainly that nothing has been collected yet.
- **Daily discipline held during exam week.** Commits on six distinct
  calendar days, each day's slice shipped and logged the same day,
  submission-ready the day before the deadline instead of on it.

## What was hard / what I learned

- **Provider pricing is full of traps.** Time-of-day pricing
  (DeepSeek), batch and caching not stacking (Groq), prompt-length
  price cliffs, expiring promo rates. Documenting what is *not*
  modelled (cache-write/storage fees, long-context and regional
  surcharges) turned out to matter as much as the numbers.
- **The prompt is not the security boundary — validation is.** For the
  intake, designing the schema around `null` for "not stated" is what
  makes inferred-field marking honest instead of decorative, and
  charging the daily budget at worst-case cost before each call makes
  the <$5/day cap an upper bound rather than an average.
- **Encoding the workload in the URL beats storing reports** for this
  product: the link is the database, numbers are recomputed by the
  same engine the tests cover, and there is no report table to leak
  or expire. The cost is a long URL and a strict validation boundary.
- **The free-tier host is the performance risk, not the app.** Warm
  TTFB is ~0.5 s, but the first hit after idle takes ~1 minute to
  wake. Lighthouse was run against the local production build (the
  same build that is deployed) because the sandbox browser could not
  reach the live URL through its proxy; the live URL was verified
  separately by direct requests. Recording that distinction rather
  than claiming a live Lighthouse score.

## Known gaps, stated plainly

- **`.github/workflows/ci.yml` is not in the repo yet.** It is written
  and ready, but the GitHub App used for pushes lacks workflows
  permission, so it has to be pushed manually. Until then there is no
  green CI badge to point at, even though lint, typecheck, tests and
  build are run locally before every push.
- **Plain-English intake ships dark.** No LLM API key is configured on
  the host, so the route returns 503 and the manual form is the live
  path. The code path is smoke-tested against a mock endpoint, but it
  has not run against a real provider in production.
- **The three customer conversations are not with paying customers.**
  They are student/indie builders whose strategy is to avoid paying
  for LLM APIs (free gateway + local model + orchestrator limits;
  context discipline in agentic coding; free models preparing prompts
  for a frontier model only on the hard slice). No spend figures were
  given and none are claimed. They show how cost-sensitive builders
  actually behave — routing, context hygiene and limits beat a flat
  discount, and free/local capacity is the real competitor — but they
  are not evidence of willingness to pay.
- **No metrics have been collected.** METRICS.md is a measurement
  plan with kill/continue thresholds, not results.
- **Lead storage durability** on an ephemeral-filesystem host depends
  on the optional webhook; the JSON Lines file alone would not
  survive a redeploy.
- **Hours worked** were not recorded for most days in BUILD_LOG.md
  (exam week); they are left blank there rather than reconstructed.

## What I would do next, given another week

1. Push `ci.yml`, watch Actions go green, and add the badge.
2. Configure the intake key on the host and run the plain-English
   path against a real provider, with the inferred-field UX checked
   on real descriptions.
3. Have the next three conversations with teams already paying four
   figures a month, where the routing/context levers translate into
   money rather than avoided spend.
4. Model free/local capacity and a context-hygiene lever in the
   engine — the two things the conversations said matter most and
   Trimline currently only approximates.
5. Move the daily budget and rate limiter to shared storage before
   running more than one instance, and put leads in a real database.
6. Re-check every price on the official pages and record the new
   check date; prices checked on 19 Dec will age.

## Self-ratings

Left for Arc to fill in before submission — deliberately not
pre-filled.

- Product thinking / customer insight: _/10 —
- Cost-engine correctness and honesty: _/10 —
- Frontend craft and accessibility: _/10 —
- Backend, validation and guardrails: _/10 —
- Writing (docs, landing copy, GTM): _/10 —
- Shipping discipline across the six days: _/10 —
