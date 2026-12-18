# Devlog

## 2026-12-18
Started Trimline. Chose Next.js App Router + TypeScript + Tailwind + Vitest.
Cost engine is pure functions in `lib/` so UI, tests and (later) the shareable
report page all compute identical numbers. Prices are placeholders flagged
`priceVerified: false` in the catalog type itself — the type system makes it
impossible to silently ship an unverified price as verified; Day 2 replaces them
with sourced values. CI workflow written locally; pushing it needs a manual step
(GitHub App permission), tracked for Day 2.
