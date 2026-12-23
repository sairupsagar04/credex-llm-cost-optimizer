# Build Log

## 2026-12-18 (Day 1)
- **Hours worked:** ~2
- **Shipped today:** Repo + Next.js/TypeScript/Tailwind scaffold ("Trimline"); landing
  hero; multi-workload form with localStorage persistence; typed model catalog structure
  (6 providers × flagship/mid/small, placeholder prices explicitly marked unverified);
  deterministic cost-engine stub (current cost, prompt-caching + batch levers applied in
  order so savings are not double-counted); 3 Vitest unit tests passing; production build green.
- **Learned:** The brief's real constraint is discipline across six days (commits on 5+
  days, daily log vs git history), not raw feature count — so Day 1 is deliberately a
  credible scaffold, not a one-shot dump.
- **Stuck on:** Nothing technical. Constraint is time: Internshala video assessments
  today (16:20 IST deadline) and an Operating Systems exam tomorrow morning.
- **Tomorrow:** Verify every model name + price against official provider pricing pages
  (PRICING_SOURCES.md), build MODEL_TIERS.md with benchmark sources, add downgrade
  recommendations to the engine.

## 2026-12-19 (Day 2)
- **Hours worked:** (to fill in — Operating Systems exam this morning, build work after)
- **Shipped today:** Real model catalog — 16 models across 6 providers (OpenAI,
  Anthropic, Google, Mistral, DeepSeek, Groq), every price checked on the provider's
  official pricing page today and recorded in PRICING_SOURCES.md with assumptions and
  what is not modelled (cache-write/storage fees, long-context and regional surcharges).
  MODEL_TIERS.md mapping frontier/mid/small tiers to quality requirements. Cost engine
  completed: downgrade recommendation, routing of the user-declared simple share to a
  small model, prompt caching, batch, and the Meterline 20% credit discount applied
  last — as a waterfall whose per-lever savings sum exactly to the total (no
  double-counting, covered by test). Top-3 cheapest quality-eligible models per line.
  Provider quirks modelled honestly: Groq batch does not stack with caching, DeepSeek
  has no batch API and is priced at peak rates (off-peak is half). Form now asks
  quality, task type and repeated/delayable/routable shares, and shows the lever
  breakdown. CUSTOMER_CONVERSATIONS.md created as explicitly pending — no
  conversations recorded yet. 12/12 tests passing; typecheck, lint and production
  build green.
- **Learned:** Provider pricing is full of traps a naive calculator would miss —
  time-of-day pricing (DeepSeek), batch/caching non-stacking (Groq), prompt-length
  price cliffs (Haiku 5.5 over 100K, OpenAI over 272K) and expiring promo rates.
  Documenting what is *not* modelled matters as much as the numbers.
- **Stuck on:** `.github/workflows/ci.yml` is written locally but still needs a manual
  push (GitHub App lacks workflows permission). Customer conversations still to do.
- **Tomorrow:** Results page (headline spend/savings, per-line breakdown, lever chart,
  honest low-savings state), shareable report URL with dynamic OG image, lead capture
  with real storage and rate limiting.

## 2026-12-20 (Day 3)
- **Hours worked:** (to fill in)
- **Shipped today:** Results page as a shareable report — `/report/<encoded>`
  carries the workload itself (versioned JSON, base64url, every field validated
  against explicit bounds server-side), so a shared link recomputes identical
  numbers with no database and no login, and cannot be edited into fake savings
  (an edit just describes a different workload). Headline current → optimised
  spend with monthly/annual saving, a lever chart (CSS bars, values as text for
  screen readers), per-workload breakdown with top-3 comparison, and two honest
  states: "already close to optimal" when the optimisation levers find under 5%
  (separating real optimisation from the Meterline 20% credit), and a
  costs-more state when the stated quality bar is above the current models.
  Dynamic OG image per report (`next/og`) so shared links unfurl with the actual
  headline numbers; `NEXT_PUBLIC_SITE_URL` sets the absolute origin at deploy.
  Lead capture after results (never before): `POST /api/leads` with email
  validation, honeypot, 8 KB body cap and per-IP rate limiting (5 per 10 min);
  leads stored append-only as JSON Lines (`data/leads.jsonl`, gitignored,
  `LEADS_FILE` to relocate) with optional `LEAD_WEBHOOK_URL` forwarding for
  ephemeral-filesystem hosts. Home form gained "View full report" and
  copy-shareable-link. 8 new tests (report round-trip/tamper/bounds, lead
  validation, rate limiter) — 20/20 passing; typecheck, lint and production
  build green; runtime smoke-tested end to end (report 200, OG PNG 1200×630,
  bad link 404, lead 201/400, honeypot dropped, 6th submission 429).
- **Learned:** Encoding the workload in the URL beats storing reports for this
  product — the link is the database, numbers are recomputed by the same engine
  the tests cover, and there is no report table to leak or expire. The cost is
  a long URL and a strict validation boundary, both acceptable. `next/og`
  (Satori) is strict: text divs need a single child node and explicit flex
  layout, which the first smoke test caught.
- **Stuck on:** `.github/workflows/ci.yml` still needs a manual push (GitHub App
  lacks workflows permission). Customer conversations still pending — asks are
  prepared, replies not yet recorded in CUSTOMER_CONVERSATIONS.md. Exam week:
  Computer Networks on 24 Dec, submission due the same night, so the build must
  be submission-ready by 23 Dec.
- **Tomorrow:** Plain-English LLM intake via a server route with schema
  validation, inferred-field marking, manual fallback, rate limit / input cap /
  daily spend cap, PROMPTS.md and validation tests; if no LLM key is configured,
  ship the fallback path and flag the key need.

## 2026-12-21 (Day 4)
- **Hours worked:** (to fill in)
- **Shipped today:** Plain-English intake. `POST /api/intake` sends the
  visitor's description (20–2,000 chars) to a server-side LLM
  (OpenAI-compatible endpoint, small extraction model, temperature 0,
  JSON mode, 1,200-token output cap, 25 s timeout) whose only job is
  extracting workload fields — it never prices anything; the cost engine
  still computes every number. Output is validated as untrusted input
  (`lib/intake.ts`): unknown models/enums, wrong types and out-of-bounds
  numbers drop that line with a visible warning; unstated fields return
  null, get documented conservative defaults (shares 0, so nothing
  invents a saving) and are marked "inferred" in the form until edited;
  percentage shares are converted and marked inferred; extra fields are
  stripped so no prices/savings can be smuggled in. Guardrails: 5
  calls/IP/10 min rate limit, 8 KB body cap, and a daily spend cap
  (default $4, hard-clamped under the brief's $5) charged at worst-case
  estimate before each call. PROMPTS.md documents the verbatim prompt
  (generated from code, catalog list included), validation and caps.
  13 new tests (validation, inferred marking, prompt contents, budget)
  — 33/33 passing; typecheck, lint and production build green;
  smoke-tested against a mock LLM endpoint (valid line kept with
  inferred tags, hallucinated-model line dropped with warning) and
  with no key configured (503 + manual form fallback, key absent from
  the client bundle).
- **Learned:** The prompt is not the security boundary — validation is.
  Designing the schema around `null` for "not stated" is what makes
  inferred-field marking honest instead of decorative, and charging the
  daily budget at worst-case cost before the call makes the <$5/day cap
  an upper bound rather than an average.
- **Stuck on:** No LLM API key is configured yet, so intake ships dark:
  the manual form is the live path until a key is set in the host's
  environment (server-side only, never in chat or the repo).
  `.github/workflows/ci.yml` still needs a manual push (GitHub App lacks
  workflows permission). Customer conversations still pending — asks
  prepared, replies not yet recorded. Computer Networks exam and the
  submission deadline are both 24 Dec, so submission-ready by 23 Dec.
- **Tomorrow:** ARCHITECTURE.md, GTM.md, UNIT_ECONOMICS.md,
  LANDING_COPY.md, METRICS.md, TESTS.md; deploy and verify the live URL
  incognito; Lighthouse check and fixes.

## 2026-12-22 (Day 5)
- **Hours worked:** (to fill in)
- **Shipped today:** The remaining product documents — ARCHITECTURE.md
  (shape, trust boundaries, what changes at scale), GTM.md (wedge,
  30-day launch sequence, channels deliberately not used),
  UNIT_ECONOMICS.md (labelled assumptions with the arithmetic shown;
  the supply-side credit margin is flagged as the unproven assumption
  the whole model hangs on), LANDING_COPY.md (the copy actually
  shipped, quoted verbatim, with reasoning), METRICS.md (funnel
  definitions and kill/continue thresholds — no metrics collected yet,
  none claimed) and TESTS.md (all 33 tests mapped against the brief's
  requirements). Deployed: Render web service
  `trimline-llm-cost-optimizer` (free tier, Oregon, auto-deploy on push
  to main) live at https://trimline-llm-cost-optimizer.onrender.com.
  Verified live with no login: home 200, shareable report 200 with the
  correct absolute OG image URL (host external URL now feeds
  `metadataBase`, so OG links resolve without manual env config), OG
  PNG 1200×630, tampered report link 404, intake 503 with the manual
  form as fallback (still no key configured). Lighthouse mobile
  (simulated throttling) against the production build: Performance 99,
  Accessibility 100, Best Practices 100 — above the brief's 85/90/90.
  Typecheck, lint, 33/33 tests and production build green.
- **Learned:** The free-tier host is the performance risk, not the app:
  warm TTFB is ~0.5 s but the first hit after idle wakes the instance
  (~1 minute). Lighthouse was run against the local production build —
  the same build that is deployed — because the sandbox browser cannot
  reach the live URL through its proxy; the live URL was verified
  separately by direct requests. Recording that distinction rather
  than claiming a live Lighthouse score.
- **Stuck on:** `.github/workflows/ci.yml` still needs a manual push
  (GitHub App lacks workflows permission) — the one required file not
  yet in the repo besides RETRO.md (Day 6). Customer conversations
  recorded the same evening (22 Dec): Arc asked friends how they cut
  API costs and relayed three replies, written up anonymously in
  CUSTOMER_CONVERSATIONS.md. Honest limitation recorded there: they
  are student/indie builders avoiding paid APIs, not paying
  customers with stated spend, so willingness to pay is unproven. Intake
  still dark until `INTAKE_LLM_API_KEY` is set in the Render
  environment. Computer Networks exam and the submission deadline are
  both 24 Dec, so submission-ready by 23 Dec.
- **Tomorrow:** Polish, README screenshots/decisions finalised,
  RETRO.md draft from this log (self-ratings left for Arc), final
  checklist against every brief requirement, submission answers
  prepared for Arc's approval.

## 2026-12-23 (Day 6)
- **Hours worked:** (to fill in)
- **Shipped today:** RETRO.md drafted from this log — what shipped each
  day, what went well, what was hard, known gaps stated plainly, next
  steps; self-ratings left blank for Arc. README decisions finalised
  (no longer marked draft) and the screenshots TODO replaced with a
  sample report link: an illustrative two-workload example encoded in
  the URL and recomputed server-side, so the demo cannot drift from
  the engine's actual numbers. Final checklist against the brief:
  all 14 required root documents present (README, DEVLOG, BUILD_LOG,
  RETRO, TESTS, PRICING_SOURCES, MODEL_TIERS, PROMPTS, GTM,
  UNIT_ECONOMICS, CUSTOMER_CONVERSATIONS, LANDING_COPY, METRICS,
  ARCHITECTURE); commits on six distinct calendar days (18–23 Dec);
  33 tests including the no-double-counting proof and LLM-output
  validation tests; prices sourced to official pages checked 19 Dec;
  no secrets in the repo (scanned today); LLM calls server-side only
  with the daily visitor-cost cap hard-clamped under $5; Lighthouse
  mobile 99/100/100 from Day 5 against the production build. Live URL
  re-verified today in a browser: page loads after the Render
  free-tier wake-up, hero and workload form present, no errors.
  Submission answers prepared for Arc's approval — not submitted.
  Typecheck, lint (0 errors, 2 pre-existing warnings in config files)
  and 33/33 tests green; production build re-run before push.
- **Learned:** The last day is for honesty passes, not features. Every
  gap that could not be closed in exam week (CI file, intake key,
  paying-customer conversations) is now written down in RETRO.md
  where a reviewer will find it, instead of being left as a silent
  TODO.
- **Stuck on:** `.github/workflows/ci.yml` still needs Arc's manual
  push (GitHub App lacks workflows permission) — checked on GitHub
  today, still absent. Intake still dark until `INTAKE_LLM_API_KEY`
  is set in the Render environment. RETRO self-ratings and the
  submission itself are Arc's.
- **Tomorrow:** Computer Networks exam in the morning; final
  verification only (repo public, live URL reachable, files at root,
  green CI if ci.yml has been pushed), then Arc approves and submits
  well before 11:59 PM IST.
