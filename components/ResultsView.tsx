import type { WorkloadResult } from "@/lib/cost-engine";
import { pct, usd } from "@/lib/format";

/**
 * Results view shared by the shareable report page. Pure rendering of a
 * WorkloadResult — the same numbers the form shows, recomputed server-side
 * from the report URL so a shared link cannot be edited into fake savings
 * (any edit just describes a different workload).
 */

const LEVER_LABELS: Array<[keyof WorkloadResult["levers"], string, string]> = [
  ["downgradeMonthlyUsd", "Model downgrade", "Cheapest model that still meets your quality bar"],
  ["routingMonthlyUsd", "Routing", "Simple share sent to a small model"],
  ["cachingMonthlyUsd", "Prompt caching", "Repeated prefix billed at the cache-read rate"],
  ["batchMonthlyUsd", "Batch pricing", "Delayable share at batch rates"],
  ["meterlineMonthlyUsd", "Meterline credits", "20% off the optimised bill, applied last"],
];

export default function ResultsView({ result }: { result: WorkloadResult }) {
  const { currentMonthlyUsd, optimisedMonthlyUsd, monthlySavingsUsd, annualSavingsUsd } = result;
  const savingsShare = currentMonthlyUsd > 0 ? monthlySavingsUsd / currentMonthlyUsd : 0;
  // Honesty split: what the optimisation levers find vs what is simply the
  // Meterline credit discount. A workload that is already optimal should say so.
  const preMeterlineSavings = currentMonthlyUsd - result.optimisedPreMeterlineMonthlyUsd;
  const preMeterlineShare = currentMonthlyUsd > 0 ? preMeterlineSavings / currentMonthlyUsd : 0;
  const alreadyOptimal = preMeterlineShare < 0.05;
  const costsMore = monthlySavingsUsd < 0;
  const maxLever = Math.max(...LEVER_LABELS.map(([key]) => Math.abs(result.levers[key])), 1);

  return (
    <div>
      <p className="text-sm uppercase tracking-widest text-emerald-300">
        Trimline report · official list prices checked 19 Dec 2026
      </p>

      {costsMore ? (
        <>
          <h1 className="mt-4 text-4xl font-semibold leading-tight sm:text-5xl">
            Meeting your quality bar costs more than you pay now.
          </h1>
          <p className="mt-4 text-lg text-emerald-100/80">
            Your current models sit below the quality requirement you set, so the cheapest
            eligible setup is {usd(optimisedMonthlyUsd)}/mo against {usd(currentMonthlyUsd)}/mo
            today — even after every lever and Meterline credits. That is the honest number;
            lowering the quality bar is the lever here.
          </p>
        </>
      ) : alreadyOptimal ? (
        <>
          <h1 className="mt-4 text-4xl font-semibold leading-tight sm:text-5xl">
            You are already close to optimal.
          </h1>
          <p className="mt-4 text-lg text-emerald-100/80">
            Downgrades, routing, caching and batch pricing find only{" "}
            {usd(Math.max(preMeterlineSavings, 0))}/mo ({pct(Math.max(preMeterlineShare, 0))}) on
            your {usd(currentMonthlyUsd)}/mo bill — your model choices are already doing the
            work. The rest of the {usd(monthlySavingsUsd)}/mo below is the Meterline 20% credit
            discount, not optimisation. We would rather tell you that than inflate a headline.
          </p>
        </>
      ) : (
        <>
          <h1 className="mt-4 text-4xl font-semibold leading-tight sm:text-5xl">
            {usd(currentMonthlyUsd)}/mo → {usd(optimisedMonthlyUsd)}/mo
          </h1>
          <p className="mt-4 text-lg text-emerald-100/80">
            That is {usd(monthlySavingsUsd)}/mo — {pct(savingsShare)} of your current bill,{" "}
            {usd(annualSavingsUsd)} a year — from the levers below, applied in order so nothing
            is double-counted. {usd(Math.max(preMeterlineSavings, 0))}/mo of it is optimisation;
            the remainder is Meterline credits.
          </p>
        </>
      )}

      <section aria-labelledby="levers-heading" className="mt-10">
        <h2 id="levers-heading" className="text-sm uppercase tracking-widest text-emerald-300">
          Where the saving comes from
        </h2>
        <ul className="mt-4 space-y-3">
          {LEVER_LABELS.map(([key, label, hint]) => {
            const value = result.levers[key];
            const width = `${Math.max((Math.abs(value) / maxLever) * 100, value === 0 ? 0 : 1.5)}%`;
            return (
              <li key={key}>
                <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                  <span className="font-medium">
                    {label}{" "}
                    <span className="text-sm font-normal text-emerald-100/60">— {hint}</span>
                  </span>
                  <span className={value < 0 ? "text-amber-300" : "text-emerald-200"}>
                    {value > 0 ? `−${usd(value)}/mo` : value < 0 ? `+${usd(-value)}/mo` : "—"}
                  </span>
                </div>
                <div
                  className="mt-1 h-2 w-full bg-emerald-950"
                  role="img"
                  aria-label={`${label}: ${value === 0 ? "no saving" : `${usd(Math.abs(value))} per month ${value > 0 ? "saved" : "extra"}`}`}
                >
                  <div
                    className={`h-2 ${value < 0 ? "bg-amber-400" : "bg-emerald-400"}`}
                    style={{ width }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="lines-heading" className="mt-10">
        <h2 id="lines-heading" className="text-sm uppercase tracking-widest text-emerald-300">
          Per-workload breakdown
        </h2>
        <div className="mt-4 space-y-4">
          {result.results.map((r) => (
            <article key={r.line.id} className="border border-emerald-900 bg-[#101714] p-5">
              <h3 className="text-lg font-medium">{r.line.label || "Workload"}</h3>
              <p className="mt-1 text-sm text-emerald-100/80">
                {r.currentModel.displayName} → {r.recommendedModel.displayName}
                {r.routingModel.id !== r.recommendedModel.id && r.line.routableShare > 0
                  ? `, with ${pct(r.line.routableShare)} of requests routed to ${r.routingModel.displayName}`
                  : ""}
              </p>
              <dl className="mt-3 grid grid-cols-3 gap-3 text-sm">
                <div>
                  <dt className="text-emerald-100/60">Now</dt>
                  <dd className="text-base">{usd(r.currentMonthlyUsd)}/mo</dd>
                </div>
                <div>
                  <dt className="text-emerald-100/60">Optimised</dt>
                  <dd className="text-base">{usd(r.optimisedMonthlyUsd)}/mo</dd>
                </div>
                <div>
                  <dt className="text-emerald-100/60">Saving</dt>
                  <dd className="text-base text-emerald-200">
                    {r.totalSavingsMonthlyUsd >= 0
                      ? `${usd(r.totalSavingsMonthlyUsd)}/mo`
                      : `−${usd(-r.totalSavingsMonthlyUsd)}/mo`}
                  </dd>
                </div>
              </dl>
              <p className="mt-3 text-sm text-emerald-100/70">
                Cheapest models meeting your quality bar (with your caching/batch shares):{" "}
                {r.top3
                  .map((c) => `${c.model.displayName} ${usd(c.withLeversMonthlyUsd)}/mo`)
                  .join(" · ")}
              </p>
            </article>
          ))}
        </div>
      </section>

      <p className="mt-8 text-xs leading-relaxed text-emerald-100/60">
        List prices only, checked on official provider pricing pages on 19 Dec 2026.
        Negotiated discounts, cache-write/storage fees, long-context surcharges and
        time-of-day pricing are not modelled; same-tier models are not identical in quality —
        run your own evals before switching providers. Sources and assumptions:
        PRICING_SOURCES.md and MODEL_TIERS.md in the Trimline repo.
      </p>
    </div>
  );
}
