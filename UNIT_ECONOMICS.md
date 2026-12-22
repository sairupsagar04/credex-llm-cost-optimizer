# Unit economics

Meterline is fictional (per the brief), so this is a model, not a report:
every input below is a labelled assumption, and the arithmetic is shown so
the assumptions can be challenged. Nothing here is measured revenue,
measured conversion, or a quote from a real customer. The customer
conversations that would test these assumptions are in
CUSTOMER_CONVERSATIONS.md.

## What Meterline sells

Discounted LLM credits: the customer routes spend through Meterline and
pays 20% less than the optimised list-price bill (the discount Trimline
applies last in its waterfall). For that to be a business rather than a
subsidy, Meterline must acquire credits/compute at more than 20% below
list — through committed-use agreements, reseller margins, or provider
partner programmes. **That supply-side margin is the whole business** and
is assumed, not established, below.

## Assumptions (illustrative)

| Input | Assumed value | Why / how it would be validated |
| --- | --- | --- |
| Customer's optimised LLM bill | $2,000/mo | Mid-size product team; validated by the workloads visitors enter and customer conversations. Sensitivity below covers $500–$10,000. |
| Discount to customer | 20% of optimised bill | From the brief. |
| Meterline's acquisition cost | 65% of list (35% below list) | **Key unproven assumption.** Needs a real provider/reseller agreement; if acquisition is only 20% below list, gross margin is zero. |
| Gross margin | 15% of list bill | 80% charged − 65% cost. |
| Trimline visitor cost | < $5/day total | Brief cap; enforced in code for the LLM intake (default $4/day budget, PROMPTS.md). Hosting at this scale is a small fixed cost. |
| Report → lead conversion | 5% of completed reports | Assumption to measure (METRICS.md), not a benchmark claim. |
| Lead → paying customer | 10% | Assumption to measure; the lead is workload-qualified, which is the reason it could beat a generic signup. |
| Monthly churn | 5% | Assumption; credits are sticky only while the discount beats going direct. |

## Per-customer maths (at the assumed $2,000/mo bill)

- Customer pays Meterline: 80% × $2,000 = **$1,600/mo** (saves $400/mo).
- Meterline's cost: 65% × $2,000 = **$1,300/mo**.
- Gross profit: **$300/mo per customer** (15% of list).
- Expected lifetime at 5% monthly churn: 1 / 0.05 = 20 months →
  **LTV (gross profit) ≈ $6,000**.
- CAC ceiling for LTV:CAC ≥ 3:1 → **≤ $2,000 per customer**. Trimline's
  marginal cost per lead is near zero (visitor cost capped under $5/day
  in total), so the binding constraint is conversion, not media spend:
  at the assumed 5% report→lead and 10% lead→customer, one customer
  needs 200 completed reports — the funnel has to earn those organically
  (GTM.md), because paid traffic at any plausible CPC would need the
  conversion assumptions to be far better than assumed.

## Sensitivity: gross profit per customer per month

| Optimised bill | At 15% margin | At 10% margin | At 5% margin |
| --- | ---: | ---: | ---: |
| $500/mo | $75 | $50 | $25 |
| $2,000/mo | $300 | $200 | $100 |
| $10,000/mo | $1,500 | $1,000 | $500 |

Reading: small bills only work with near-zero CAC (self-serve, organic);
the business is made or lost on (a) the supply-side margin actually
achievable and (b) landing a few large bills, not on calculator traffic
volume.

## What would break this

1. **Acquisition margin < 20%.** Then every customer loses money and no
   funnel fixes it. First validation task before building anything else.
2. **Providers match the discount direct.** Committed-use discounts from
   providers compress the gap Meterline arbitrages; the defence is
   cross-provider optimisation (Trimline's levers) bundled with credits,
   not credits alone.
3. **Adverse selection.** Customers whose usage is hardest to discount
   (peak-time, frontier-only) are the most eager to buy 20% off; pricing
   may need workload-based eligibility, which Trimline's report already
   computes.
4. **Churn when prices fall.** If list prices drop, the customer's saving
   shrinks in absolute terms; the monthly price-change re-run (GTM.md)
   is the retention mechanic.

## Cost of Trimline itself

Deliberately tiny: one small Node service, no database, static catalog.
The only variable cost is the plain-English intake LLM, hard-capped
under $5/day in code (worst-case reservation before each call). At the
assumed conversion rates the calculator pays for itself with a single
converted customer; its real cost is maintenance — re-checking provider
pricing pages on a cadence so the catalog's check date stays honest.
