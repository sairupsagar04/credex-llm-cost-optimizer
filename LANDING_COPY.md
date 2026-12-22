# Landing copy

The copy actually shipped in the product, and the reasoning behind it.
Quotes are verbatim from `app/page.tsx`, `components/` and the report
page as of 22 Dec 2026 — if the UI copy changes, this file changes with it.

## Hero

> **Trimline · by Meterline**
>
> # Your LLM bill is lying to you.
>
> Most teams pick a model at launch and never revisit it. Describe your
> workload — Trimline shows what it should cost after downgrades, prompt
> caching, batch pricing and routing. No login. Results first, email later.

Why: the headline names the suspicion the visitor already has (the bill
feels wrong) without promising a number we have not computed yet. The
subhead explains the mechanism in one sentence and removes the two
frictions up front — no login, email only after results. No invented
social proof, no "teams save 60%" claim: the visitor's own workload
produces the only number on the page.

## Intake (plain-English entry)

> Describe your workload in plain English
>
> e.g. "Support chatbot on Claude Sonnet, about 200k chats a month,
> roughly 1,500 tokens in and 400 out, same system prompt every time.
> Plus nightly document summaries that can wait."
>
> Model, rough volume, what it does… *(placeholder)*
>
> **Fill the form for me** · "sent to an LLM via our server to extract
> fields; we don't store it. Anything assumed is marked "inferred" for
> you to check — or just fill the form yourself."
>
> Filled from your description. Fields marked "inferred" were assumed
> because the description did not state them — check them before trusting
> the numbers.

Why: the example teaches the format better than instructions would, the
privacy note sits beside the button, and the manual form is always there
as the alternative.
The inferred-field warning is part of the copy, not fine print: trust in
the headline number depends on the visitor knowing which inputs were
assumed.

## Form labels

- "What is it?" · "Current model" · "Quality needed" · "Task type"
- Quality options: "Frontier — hardest tasks only" / "Good enough —
  production default" / "Cheapest that works"
- "Requests / month" · "Avg input tokens" · "Avg output tokens"
- Share inputs are phrased as the visitor's own facts: "% input that
  repeats (system prompt, docs)", "% that can wait up to 24h (batch)",
  "% simple enough for a small model" — because the engine never assumes
  them; a saving the visitor did not declare is a saving we do not claim.

Why: labels ask for facts the visitor knows, not for API parameters.
Quality is framed by consequence ("hardest tasks only") rather than by
tier jargon, since that single choice drives the downgrade lever.

## Results / report

Three honest states, each with its own headline:

1. **Saving found:** "$X/mo → $Y/mo — That is $Z/mo … from the levers
   below, applied in order so nothing is double-counted. $A/mo of it is
   optimisation; the remainder is Meterline credits."
2. **Already optimal:** "You are already close to optimal. … The rest of
   the $Z/mo below is the Meterline 20% credit discount, not
   optimisation. We would rather tell you that than inflate a headline."
3. **Costs more:** "Meeting your quality bar costs more than you pay now.
   … That is the honest number; lowering the quality bar is the lever
   here."

Lever labels: "Model downgrade — cheapest model that still meets your
quality bar", "Routing — simple share sent to a small model", "Prompt
caching — repeated prefix billed at the cache-read rate", "Batch pricing
— delayable share at batch rates", "Meterline credits — 20% off the
optimised bill, applied last". Every report is stamped "official list
prices checked 19 Dec 2026".

Why: the split between optimisation and credit discount is stated in the
headline paragraph, not buried — it is the product's credibility claim.
The already-optimal state is written as a compliment with receipts,
because that visitor is the most likely to share the link.

## Lead capture (after results only)

> **Want this $Z/mo back?**
>
> Leave a work email and we will send the full breakdown plus how to claim
> the Meterline credit discount on this exact workload.
>
> Work email · Company (optional) · **Send my breakdown**
>
> *After submitting:* "You are on the list. We will email … with the full
> breakdown and how Meterline credits would apply to this workload. No
> spam, no obligation."

Why: the ask is priced in the visitor's own computed saving and tied to
"this exact workload", which is both the conversion hook and the
qualification filter. Company is optional; the email is the only
requirement.

## Share / OG

Shared report links unfurl with the report's own headline numbers
(current → optimised, monthly saving) generated per report — the copy a
recipient sees is the sender's actual result, not marketing text.

## Copy rules (applied throughout)

- No number appears that the engine did not compute from the visitor's
  inputs and sourced prices.
- No invented testimonials, logos, user counts or savings percentages.
- Assumptions are labelled where they occur ("inferred", price check
  date, "not modelled" list in PRICING_SOURCES.md), never in footnotes.
- Plain words over jargon; every lever is explained in its label.
