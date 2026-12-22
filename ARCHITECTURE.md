# Architecture

Trimline is one Next.js (App Router) + TypeScript deployable. There is no
separate API service and no database. The design rule throughout: **money
maths is deterministic and auditable; the only LLM in the system extracts
form fields and never prices anything.**

## Shape

```
Browser                                   Server (Next.js route handlers)
┌─────────────────────────────┐           ┌──────────────────────────────────┐
│ app/page.tsx (hero)         │           │ app/report/[data]/page.tsx       │
│ components/IntakeBox        │──POST────▶│ app/api/intake/route.ts          │
│ components/WorkloadForm     │           │ app/api/leads/route.ts           │
│   └─ lib/cost-engine (pure) │           │ app/report/[data]/               │
│ localStorage persistence    │           │   opengraph-image.tsx (next/og)  │
└─────────────────────────────┘           └──────────────────────────────────┘
        shared pure lib/: models.ts · cost-engine.ts · report.ts
                          intake.ts · leads.ts · format.ts
```

The same pure functions in `lib/` run in the browser form, on the
server-rendered report page, and in the Vitest suite, so the number a
visitor sees while typing, the number on a shared report link, and the
number the tests assert are computed by identical code.

## Components

| Piece | Responsibility |
| --- | --- |
| `lib/models.ts` | Typed catalog: 16 models, 6 providers. The type requires `priceVerified: true` and a check date, so an unverified price cannot typecheck. Sources in PRICING_SOURCES.md. |
| `lib/cost-engine.ts` | Pure cost maths. Lever waterfall applied in order — downgrade → routing → caching → batch → Meterline 20% — each stage computed in full so per-lever savings sum exactly to the total (no double-counting; tested). Provider quirks modelled, e.g. Groq batch does not stack with caching. |
| `lib/report.ts` | Shareable report encoding: versioned JSON → base64url in the URL. Decoding validates every field against explicit bounds; anything malformed 404s. |
| `lib/intake.ts` | Validation of LLM intake output as untrusted input: unknown models/enums and out-of-bounds numbers drop the line with a warning; unstated fields are `null`, get conservative defaults (shares 0) and are marked "inferred"; extra fields are stripped. |
| `lib/intake-server.ts` | Server-only LLM call (OpenAI-compatible endpoint, temperature 0, JSON mode, output cap, timeout) plus the daily spend budget, reserved at worst-case estimate before each call. |
| `lib/leads.ts` / `lib/lead-store.ts` | Lead validation and append-only JSON Lines storage (`data/leads.jsonl`, gitignored), with optional `LEAD_WEBHOOK_URL` forwarding for ephemeral-filesystem hosts. |
| `components/` | Intake box, workload form (localStorage persistence, inferred-field tags), results view (lever chart with text values for screen readers, honest low-savings and costs-more states), lead capture (after results, never before). |

## Key decisions and trade-offs

1. **No database for reports.** The report URL *is* the storage: it encodes
   the workload, and the server recomputes the numbers. A link cannot be
   edited into fake savings — an edit just describes a different workload.
   Trade-off: long URLs and a strict validation boundary. Both acceptable;
   there is no report table to leak, expire or back up.
2. **No database for leads (yet).** Append-only JSON Lines is real,
   inspectable storage with no third-party account. Trade-off: durability
   on ephemeral hosts, covered by the optional webhook. A hosted table
   (e.g. Postgres) is the first upgrade if lead volume justifies it.
3. **LLM only at the edge.** Extraction errors are visible and correctable
   in the form (inferred tags); pricing errors would destroy trust in the
   headline number. So the LLM never sees prices and its output is
   validated like any other untrusted input. See PROMPTS.md.
4. **In-memory rate limits and spend budget.** Per-instance, reset on
   restart — documented, not dressed up as distributed. The daily budget
   (default $4, hard-clamped under the brief's $5) is charged at
   worst-case cost before the call, so the cap is an upper bound. A
   multi-instance deploy would move both to a shared store (e.g. Redis).
5. **No login wall.** Form state persists in `localStorage`; value comes
   before the email ask, per the brief.

## Trust boundaries

- **Visitor input** (form, report URL, lead, intake text): validated
  against explicit bounds server-side; body-size caps on both API routes;
  per-IP rate limits (5/10 min each); honeypot on the lead form.
- **LLM output**: untrusted; schema-validated in `lib/intake.ts`.
- **Secrets**: the intake API key exists only in the server environment
  (`INTAKE_LLM_API_KEY`), is never sent to the client bundle, and intake
  returns 503 with the manual form as fallback when it is unset. No
  secrets are committed; `.env*.local` and `data/` are gitignored.
- **Prices**: static catalog checked against official provider pages on
  19 Dec 2026 (PRICING_SOURCES.md), not fetched live — a stale-but-sourced
  price with a visible check date beats a silently wrong scrape. Refresh
  cadence is a manual re-check against the same pages.

## Deployment

Single Node service (`npm run build` / `npm start`), deployable to any
Node host. `NEXT_PUBLIC_SITE_URL` (or the host's external URL) sets the
absolute origin so shared report links unfurl with correct OG images.
Environment variables are listed in README.md; all are optional except
that intake stays dark without its key.

## What would change at scale

Shared rate-limit/budget store, a real leads table with deduplication,
scheduled price re-verification with a diff review, per-provider eval
evidence behind tier recommendations (MODEL_TIERS.md), and accounts only
if saved multi-workload history proves to be the retention lever.
