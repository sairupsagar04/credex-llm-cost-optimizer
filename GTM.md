# Go-to-market

Meterline (fictional, per the brief) sells discounted LLM credits — 20%
off the optimised bill in Trimline's model. Trimline is the top of that
funnel: a free, no-login calculator that proves the saving before asking
for an email. This document is the launch plan for that funnel. It
contains no measured results; where a number would normally go, it says
what to measure instead (see METRICS.md). Customer conversations that
would validate the assumptions below are tracked in
CUSTOMER_CONVERSATIONS.md.

## Who it is for

Engineering teams already paying for LLM APIs whose model choice was made
at launch and never revisited. The pain is specific: the bill is visible,
the waste is not — a frontier model doing classification, no prompt
caching on a repeated system prompt, synchronous pricing for work that
could batch overnight. Trimline speaks to the person who owns that bill
(tech lead / platform engineer), not to procurement: the output is a
per-workload breakdown they can act on, and a shareable link they can put
in front of whoever approves the switch.

Explicit non-audience: teams not yet using LLM APIs (nothing to optimise),
and workloads where quality is genuinely frontier-bound — Trimline says
"already close to optimal" to those visitors rather than inventing a
saving, because one inflated headline shared in a team chat costs more
trust than one honest zero.

## The wedge

1. **Value before identity.** No login, results first, email after — the
   lead form sits under the report and is priced in the visitor's own
   number ("Want this $X/mo back?").
2. **A shareable artefact, not a screenshot.** The report URL recomputes
   identical numbers for whoever opens it and unfurls with the headline
   saving. Every internal forward is distribution.
3. **Honesty as positioning.** Optimisation savings are separated from
   the Meterline credit discount; prices trace to official provider pages
   with a check date; inferred intake fields are tagged. In a market of
   vendor calculators that always find 60%, "we found 3%, here is the
   maths" is the differentiator.

## Launch sequence (first 30 days, if this were real)

- **Week 1 — seed with proof.** Publish the methodology (pricing sources,
  lever order, what is not modelled) as a short post; the calculator is
  the demo. Share in the places bill-owners already complain about LLM
  spend: relevant subreddits, Hacker News (Show HN), Indie Hackers, and
  provider community Discords — as a tool, not an ad, with the honest-zero
  behaviour called out.
- **Week 2 — borrowed audiences.** Offer the report as a free audit to
  small AI-product communities and newsletters: "send us your workload
  shape, get a public report link." Each audit is a shareable URL and a
  customer conversation.
- **Weeks 3–4 — make it recurring.** Prices change; a monthly "what
  changed in LLM pricing" note (re-checking the same official pages the
  catalog cites) gives past visitors a reason to return and re-run their
  report, and gives the lead list a non-spammy email. Re-run links make
  the saving delta itself the hook.
- **Ongoing — close the loop.** Every lead gets the breakdown for their
  exact workload plus how credits apply; every conversation feeds
  CUSTOMER_CONVERSATIONS.md and the tier/quality assumptions in
  MODEL_TIERS.md.

## Channels deliberately not used first

Paid ads (the calculator's conversion is unproven; buying traffic before
knowing the report→lead rate burns the budget that UNIT_ECONOMICS.md
shows is thin), SEO content farms (slow, and pricing pages churn), and
cold outbound (no list, no permission, wrong motion for a self-serve
tool).

## Risks and mitigations

- **Providers cut prices / ship their own optimiser.** The catalog is
  re-checked on a cadence and the check date is printed on every report;
  cross-provider comparison is exactly what a single provider will not
  show.
- **"Your tiers are wrong for my workload."** True for someone; the
  quality bar is the visitor's input, tier mapping and its limits are
  documented, and the recommendation is framed as "cheapest that meets
  your stated bar — validate with your evals."
- **Calculator tourists, no buyers.** The lead ask is tied to a specific
  workload and saving, which filters better than a generic newsletter
  box; METRICS.md defines the report→lead and lead→credit thresholds
  that would kill or continue the funnel.
