# Trimline — LLM Cost Optimizer by Meterline

Trimline shows engineering teams what their LLM workload *should* cost: enter your
current models and volumes, get current spend, cheaper models that still meet your
quality bar, missed caching/batch/routing levers, and total monthly + annual savings.
Built for the Credex Web Development Intern assignment (Round 1, fictional company Meterline).

**Name:** "Trimline" = trimming the bill down to the line it should be on. Short,
sayable, and it describes the outcome (a smaller number) rather than the mechanism.

**Live URL:** https://trimline-llm-cost-optimizer.onrender.com (Render free
tier — first hit after idle can take ~1 minute to wake; warm TTFB ~0.5 s)

**Try a sample report:** [support chat + nightly summarisation, worked
example](https://trimline-llm-cost-optimizer.onrender.com/report/eyJ2IjoxLCJsaW5lcyI6W3sibGFiZWwiOiJTdXBwb3J0IGNoYXQgYXNzaXN0YW50IiwibW9kZWxJZCI6ImNsYXVkZS1zb25uZXQtNS41IiwicmVxdWVzdHNQZXJNb250aCI6MjAwMDAwLCJhdmdJbnB1dFRva2VucyI6MzAwMCwiYXZnT3V0cHV0VG9rZW5zIjo1MDAsInRhc2tUeXBlIjoiY2hhdCIsInF1YWxpdHkiOiJnb29kLWVub3VnaCIsInJlcGVhdGVkUHJlZml4U2hhcmUiOjAuNCwiZGVsYXlhYmxlU2hhcmUiOjAuMSwicm91dGFibGVTaGFyZSI6MC41fSx7ImxhYmVsIjoiTmlnaHRseSBzdW1tYXJpc2F0aW9uIiwibW9kZWxJZCI6ImdwdC02LjItc29sIiwicmVxdWVzdHNQZXJNb250aCI6MzAwMDAsImF2Z0lucHV0VG9rZW5zIjo4MDAwLCJhdmdPdXRwdXRUb2tlbnMiOjgwMCwidGFza1R5cGUiOiJzdW1tYXJpc2F0aW9uIiwicXVhbGl0eSI6Imdvb2QtZW5vdWdoIiwicmVwZWF0ZWRQcmVmaXhTaGFyZSI6MC4yLCJkZWxheWFibGVTaGFyZSI6MC45LCJyb3V0YWJsZVNoYXJlIjowLjN9XX0)
— the workload is encoded in the link and recomputed server-side, so this
example always shows the same numbers the cost engine produces. The inputs
are illustrative, not a real customer's.

## Quick start

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # cost-engine unit tests (Vitest)
npm run build      # production build
```

Environment variables (all optional locally):

- `NEXT_PUBLIC_SITE_URL` — deployed origin, so shared report links unfurl with
  absolute OG image URLs.
- `LEADS_FILE` — where lead-capture submissions are appended as JSON Lines
  (default `./data/leads.jsonl`, gitignored).
- `LEAD_WEBHOOK_URL` — if set, each lead is also POSTed as JSON to this
  endpoint (use on hosts with ephemeral filesystems).
- `INTAKE_LLM_API_KEY` — enables the plain-English intake. Server-side
  only, never exposed to the client bundle; without it intake returns
  503 and the manual form is the path.
- `INTAKE_LLM_BASE_URL` / `INTAKE_LLM_MODEL` — OpenAI-compatible endpoint
  and extraction model (defaults: OpenAI, `gpt-6-luna`).
- `INTAKE_DAILY_BUDGET_USD` — daily visitor-cost cap for intake
  (default $4, hard-clamped under $5). See PROMPTS.md.

## Decisions (five trade-offs)

1. **Next.js + TypeScript** over a SPA + separate API: one deployable, server routes
   for the LLM intake and lead capture, typed cost engine shared by UI and tests.
2. **Deterministic cost engine, LLM only for intake:** money maths must be auditable;
   an LLM guessing prices would destroy trust in the headline number.
3. **Prices verified against official provider pages** (19 Dec 2026), with sources,
   assumptions and unmodelled fees in PRICING_SOURCES.md; the catalog type requires
   `priceVerified: true` and a check date, enforced by a test.
4. **localStorage persistence** for form state: no login wall before value, per brief.
5. **No database for reports or leads:** a shareable report encodes the
   workload in its URL and recomputes server-side (validated, bounded), so
   links cannot be edited into fake savings and there is no report table to
   leak. Leads append to a JSON Lines file with optional webhook forwarding —
   real, inspectable storage with no third-party account; the trade-off is
   durability on ephemeral hosts, which the webhook covers.

## Status

Day 1 (18 Dec 2026): scaffold, typed catalog structure, cost-engine stub, multi-workload
form with persistence, 3 unit tests.
Day 2 (19 Dec 2026): verified catalog (16 models, 6 providers), PRICING_SOURCES.md,
MODEL_TIERS.md, full lever waterfall (downgrade, routing, caching, batch, Meterline
20%), top-3 comparison, 12 unit tests. See BUILD_LOG.md.
Day 3 (20 Dec 2026): shareable report page (`/report/<encoded>`, workload in the
URL, recomputed server-side) with headline spend/savings, lever chart,
per-workload breakdown, honest low-savings and costs-more states, dynamic OG
image per report, and lead capture after results (validation, honeypot, rate
limiting, JSON Lines storage + optional webhook). 20 unit tests.
Day 4 (21 Dec 2026): plain-English intake (`POST /api/intake`, server-side LLM
extraction only — never pricing), schema validation with inferred-field
marking, manual-form fallback, rate limit + input cap + daily spend cap under
$5, PROMPTS.md. Ships dark until `INTAKE_LLM_API_KEY` is set on the host.
33 unit tests.
Day 5 (22 Dec 2026): ARCHITECTURE.md, GTM.md, UNIT_ECONOMICS.md (labelled
assumptions, no measured numbers claimed), LANDING_COPY.md, METRICS.md
(measurement plan — nothing collected yet), TESTS.md. Deployed to Render
from this repo (auto-deploy on push to main) and verified live: home 200,
shareable report 200 with correct absolute OG image URL, OG PNG 1200×630,
bad report link 404, intake 503 + manual fallback (no key configured).
Lighthouse mobile against the production build: Performance 99,
Accessibility 100, Best Practices 100 (brief targets 85/90/90).
Day 6 (23 Dec 2026): RETRO.md written from the build log (self-ratings left
for Arc), README decisions finalised and a sample report link added above,
final checklist against the brief, submission answers prepared. Known gaps
stated in RETRO.md: `.github/workflows/ci.yml` still needs a manual push
(GitHub App lacks workflows permission), plain-English intake still ships
dark until `INTAKE_LLM_API_KEY` is set on the host, and the three customer
conversations are with cost-avoiding student/indie builders, not paying
customers — willingness to pay is unproven and not claimed. Live URL
re-verified today: home page loads (after the free-tier wake-up) with the
workload form present and no errors. 33/33 tests, typecheck and lint green.
