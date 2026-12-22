# Metrics

What Trimline would measure, how, and what decision each metric drives.
**No metrics have been collected yet** — the product has just deployed,
there is no analytics instrumentation in the codebase, and no traffic or
conversion numbers are claimed anywhere in this repo. This document is
the measurement plan; the first real numbers belong in BUILD_LOG/RETRO
once they exist.

## North star

**Qualified leads with a computed saving** — a lead (work email) attached
to a report whose optimisation levers found a real saving. It is the only
metric that connects the calculator to Meterline revenue
(UNIT_ECONOMICS.md), and it cannot be gamed by traffic that never
completes a workload.

## Funnel (each step defined so it can be counted honestly)

| Step | Definition | Decision it drives |
| --- | --- | --- |
| Landing view | Home page load (unique visitor/day) | Is distribution (GTM.md) working at all? |
| Workload started | First form edit or intake submission | Does the hero copy convert curiosity into effort? |
| Report completed | "View full report" / shareable link created | Is the form too heavy? Where do people stop? |
| Report shared | Copy-link click; inbound report views with no prior landing view | Is the artefact actually travelling inside teams? |
| Lead submitted | Valid email stored via `/api/leads` | Report → lead rate vs the 5% assumption in UNIT_ECONOMICS.md |
| Lead → customer | Credit purchase (outside this codebase) | Lead → customer rate vs the 10% assumption; LTV:CAC check |

Derived rates to watch: start rate, completion rate, share rate,
report→lead, lead→customer, and median computed saving per report
(split optimisation vs credit, as the report itself splits it).

## Product-health metrics

- **Honest-zero rate:** share of reports in the "already close to
  optimal" or "costs more" states. Too low suggests the engine or copy
  is inflating; a healthy rate is evidence the honesty positioning is
  real. Also segments leads: already-optimal leads are credit-only
  prospects.
- **Intake usage and correction rate:** share of workloads started via
  plain-English intake, and how often inferred fields get edited.
  High correction on a field means the prompt/defaults for it are wrong
  (PROMPTS.md).
- **Intake cost per day** against the <$5 cap, and 429/503 rates on both
  API routes (abuse or a broken key shows up here first).
- **Catalog freshness:** days since prices were last checked against
  official pages (printed on every report). Target: re-check monthly,
  sooner when a provider announces changes.
- **Performance:** Lighthouse mobile Performance ≥ 85, Accessibility
  ≥ 90, Best Practices ≥ 90 (brief targets), checked on the deployed
  URL; results recorded in BUILD_LOG.md.

## Instrumentation plan (not yet built)

Privacy-light and first-party: count the funnel events above server-side
(page/report views, lead and intake outcomes already pass through route
handlers) with no third-party tracker and no fingerprinting. Report URLs
encode workloads, so analytics must log event types and aggregate saving
bands only — never the encoded payload or an email address. Lead storage
already exists (`data/leads.jsonl` / webhook); funnel counts would sit
beside it.

## Kill / continue thresholds (from UNIT_ECONOMICS.md assumptions)

- If report→lead stays under ~1% after real distribution effort, the
  wedge is wrong — fix the offer before buying or begging more traffic.
- If leads convert but median bill is under ~$500/mo, self-serve only;
  no sales time (margin table in UNIT_ECONOMICS.md).
- If the supply-side credit margin cannot beat 20%, the business does
  not work regardless of funnel metrics — that check comes first.
