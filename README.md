# Trimline — LLM Cost Optimizer by Meterline

Trimline shows engineering teams what their LLM workload *should* cost: enter your
current models and volumes, get current spend, cheaper models that still meet your
quality bar, missed caching/batch/routing levers, and total monthly + annual savings.
Built for the Credex Web Development Intern assignment (Round 1, fictional company Meterline).

**Name:** "Trimline" = trimming the bill down to the line it should be on. Short,
sayable, and it describes the outcome (a smaller number) rather than the mechanism.

**Live URL:** TODO (deploy Day 3-4)
**Screenshots / demo video:** TODO (Day 5-6)

## Quick start

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # cost-engine unit tests (Vitest)
npm run build      # production build
```

Environment variables: none yet. The plain-English intake (Day 3) will add a
server-side LLM key — never exposed to the client bundle.

## Decisions (draft — five trade-offs, finalised Day 6)

1. **Next.js + TypeScript** over a SPA + separate API: one deployable, server routes
   for the LLM intake and lead capture, typed cost engine shared by UI and tests.
2. **Deterministic cost engine, LLM only for intake:** money maths must be auditable;
   an LLM guessing prices would destroy trust in the headline number.
3. **Prices verified against official provider pages** (19 Dec 2026), with sources,
   assumptions and unmodelled fees in PRICING_SOURCES.md; the catalog type requires
   `priceVerified: true` and a check date, enforced by a test.
4. **localStorage persistence** for form state: no login wall before value, per brief.
5. TODO: storage choice for leads/reports (Day 4).

## Status

Day 1 (18 Dec 2026): scaffold, typed catalog structure, cost-engine stub, multi-workload
form with persistence, 3 unit tests.
Day 2 (19 Dec 2026): verified catalog (16 models, 6 providers), PRICING_SOURCES.md,
MODEL_TIERS.md, full lever waterfall (downgrade, routing, caching, batch, Meterline
20%), top-3 comparison, 12 unit tests. See BUILD_LOG.md.
