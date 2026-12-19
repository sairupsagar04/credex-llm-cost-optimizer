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
