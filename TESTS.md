# Tests

Run with `npm test` (Vitest). 33 tests across 4 files, all passing as of
22 Dec 2026. Typecheck (`npm run typecheck`), lint (`npm run lint`) and
the production build (`npm run build`) are run alongside; CI
(`.github/workflows/ci.yml`) runs all four on push and pull requests.

The brief requires at least 8 tests including 5 on the cost engine (one
proving levers are not double-counted) and 2 on LLM-output validation.
Both are exceeded: 12 cost-engine tests and 13 intake tests.

## Cost engine — `__tests__/cost-engine.test.ts` (12)

- Plain monthly cost from per-1M input/output prices.
- Caching then batch applied in order **without double-counting**.
- **Waterfall integrity:** per-lever savings (downgrade, routing, caching,
  batch, Meterline) sum exactly to total savings.
- Downgrades a frontier model when quality is "good-enough"; never
  downgrades below frontier when frontier quality is required.
- Routes the user-declared simple share to a small model.
- Meterline 20% applied last, on the post-lever bill (not the original).
- Provider quirks: Groq batch pricing does not stack with caching; no
  batch lever is modelled where the provider lists no batch API.
- Honest zero: an already-cheapest line saves nothing before Meterline.
- Top-3 comparison is quality-eligible and sorted by levered cost.
- Catalog integrity: 6 providers covered, every price verified with a
  check date (the type also enforces this at compile time).

## LLM intake validation — `__tests__/intake.test.ts` (13)

- Accepts a fully stated workload with nothing inferred.
- Defaults unstated (`null`) fields conservatively and marks every one
  inferred; fields the model itself flagged as estimated stay inferred.
- Rejects malformed output instead of inventing numbers.
- Drops a line with a hallucinated model, keeping valid lines with a
  visible warning; drops lines with bad enums or out-of-bounds numbers.
- Converts percentage shares to fractions and marks them inferred.
- Strips unknown extra fields — no smuggled prices or savings.
- Caps the number of lines at five, with a warning.
- Prompt lists every catalog model id and forbids prices/instructions.
- Visitor text length is validated before any LLM call.
- Daily spend cap: allows under budget, blocks over it, resets next UTC
  day; worst-case estimate charges the full output cap and prompt size.

## Leads and rate limiting — `__tests__/leads.test.ts` (4)

- Accepts and normalises a valid lead; rejects invalid emails and
  non-objects.
- Drops a report path that is not a report path (no open-redirect fodder).
- Rate limiter allows up to the limit, then blocks until the window slides.

## Shareable report — `__tests__/report.test.ts` (4)

- Round-trips a workload (including non-ASCII labels) with identical numbers.
- Rejects tampered, malformed and oversized payloads.
- Rejects unknown models, bad enums and out-of-bounds numbers.
- Rejects other payload versions.

## Manual verification (not automated)

- Runtime smoke tests each day against a production build: report page
  200, OG image renders 1200×630, bad report link 404, lead capture
  201/400, honeypot submission dropped, 6th submission in the window 429,
  intake 503 + manual fallback with no key configured, and intake against
  a mock LLM endpoint (valid line kept with inferred tags, hallucinated
  line dropped with warning). See BUILD_LOG.md.
- Lighthouse (mobile) against the deployed URL — results recorded in
  BUILD_LOG.md on 22 Dec 2026.

## Known gaps

No browser-level end-to-end tests and no visual regression tests; the UI
is thin rendering over the tested pure functions, and the six-day budget
went to engine/validation coverage instead. First additions if this
continued: a Playwright happy-path (form → report → lead) and an
accessibility check in CI.
