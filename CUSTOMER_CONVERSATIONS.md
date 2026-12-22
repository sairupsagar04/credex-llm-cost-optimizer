# Customer conversations

Three real conversations, recorded 22 December 2026. Arc asked friends
who build with LLMs how they cut their API costs, and relayed their
replies; the notes below paraphrase what each person said. Names are
withheld at Arc's instruction — each person is described only as an
anonymous student/indie builder.

**Honest limitation.** The brief asks for three conversations with
people who pay for LLM APIs. These three are student/indie builders
whose whole strategy is to avoid paying, or to pay as little as
possible: none of them stated a monthly API spend, and none is
presented here as a paying customer. No spend figures, company names
or verbatim quotes are recorded, because none were given. What these
conversations do show is how cost-sensitive builders actually behave
today — which is the behaviour Trimline's recommendations and
Meterline's offer have to beat — but they are not evidence of
willingness to pay, and this file does not claim otherwise.

## Conversation 1 — gateway + local model + orchestrator

- **Who:** Anonymous student/indie builder (name withheld).
- **Date:** 22 December 2026.
- **How it happened:** Arc asked friends how they cut off their API
  costs and relayed the reply.
- **What they do:** They use a gateway (they named Antseed as the
  example) to get access to free models and their tokens, combine
  that with a local model such as Qwen running on their own machine,
  and put a good orchestrator on top with low limits. In their
  framing, once those three pieces are in place, the cost problem is
  essentially done.
- **Pain / insight:** The pain is not any single model's price — it
  is having no control layer. Free capacity exists (gateway tokens,
  local inference), but it only becomes usable when something routes
  work to it and enforces limits so a runaway agent cannot burn
  through paid quota. The orchestrator and its caps are the product;
  the models are interchangeable supply.
- **Implication for Trimline/Meterline:** Trimline should model
  free/local capacity as a first-class lever, not only paid-model
  downgrades: a workload line that can run on a local or free-tier
  model is a 100% saving on that line, which dwarfs a 20% committed
  discount. Meterline's gateway pitch should lead with routing plus
  hard per-workload limits, because that is what this builder built
  for themselves — the paid version has to be more reliable than the
  free gateway, not just cheaper per token.

## Conversation 2 — agentic coding with skills/context discipline

- **Who:** Anonymous student/indie builder (name withheld).
- **Date:** 22 December 2026.
- **How it happened:** Arc asked friends how they cut off their API
  costs and relayed the reply.
- **What they do:** They use Claude Code in an agentic way and pull
  in community git repositories — they named Andrej Karpathy-style
  skills collections and "Caveman" among them — specifically to cut
  token cost. The mechanism is context discipline: curated skills
  and terse, structured context mean the agent needs fewer tokens
  per task and re-reads less of the codebase on every step.
- **Pain / insight:** For agentic coding, the bill is driven by
  context, not by the sticker price of the model. Every repeated
  file read, verbose instruction and bloated system prompt is paid
  for on every turn. Cutting tokens through better context beats
  switching to a cheaper model that then needs more turns to finish
  the same task.
- **Implication for Trimline/Meterline:** Trimline's caching lever
  only captures part of this. A "context hygiene" lever belongs in
  the model: repeated-prefix share is already an input, but the
  report should also surface that shrinking the repeated context
  itself (skills files, repo maps, terse instructions) reduces both
  the cached and uncached portions. For Meterline, selling committed
  capacity to agent users without addressing context bloat leaves
  the biggest lever untouched — the gateway could report
  tokens-per-task, not just tokens-per-month.

## Conversation 3 — free models first, frontier model only for the hard part

- **Who:** Anonymous student/indie builder (name withheld).
- **Date:** 22 December 2026.
- **How it happened:** Arc asked friends how they cut off their API
  costs and relayed the reply.
- **What they do:** They use free models for the maximum share of
  tasks. When a complex task comes up, they first use a free model
  to create the prompt and requirements, paste that prepared prompt
  into a higher-reasoning model for the hard part, and then
  integrate the result through lower models. The expensive model
  sees a small, well-specified slice of the work instead of the
  whole messy task.
- **Pain / insight:** This is manual routing by task difficulty, and
  the preparation step is the trick: a cheap model drafting the
  prompt means the frontier model spends its tokens reasoning, not
  clarifying. The pain is that this tiering is entirely manual —
  copy-pasting between models — and depends on the builder judging
  difficulty correctly every time.
- **Implication for Trimline/Meterline:** This validates Trimline's
  routing/downgrade levers and suggests the routing split should be
  framed as "share of tasks that need frontier reasoning" rather
  than a flat percentage of requests. It also points at a product
  Meterline does not yet claim: automatic difficulty-based routing
  with a cheap-model prompt-preparation step in front of the
  frontier call. That is a stronger pitch than a flat discount,
  because it replicates what this builder already does by hand.

## What the three conversations say together

1. **Nobody mentioned list prices.** All three strategies are about
   *where work runs* (free gateway, local model, lower tier) and
   *how many tokens it takes* (context discipline, prompt
   preparation), not about negotiating a cheaper rate card. A flat
   20% committed-capacity discount is the weakest lever in the
   room unless it is bundled with routing and limits.
2. **The control layer is the valued piece.** Orchestrator limits,
   skills/context setup and manual tiering are all control layers
   these builders assembled themselves. Meterline's gateway is that
   layer as a product; Trimline should quantify the manual version's
   saving to make the case.
3. **Free is the competitor.** Two of three route around paid APIs
   entirely for most work. Trimline's honest low-savings state
   matters here: for a builder already on free/local models, the
   correct report is "you are already near zero — here is the small
   paid slice worth optimising", not an invented saving.
4. **Willingness to pay is unproven by these conversations.** They
   show cost-avoidance behaviour, not budgets. The next
   conversations to have are with teams already paying four figures
   a month, where the same routing/context levers translate into
   money rather than avoided spend.
