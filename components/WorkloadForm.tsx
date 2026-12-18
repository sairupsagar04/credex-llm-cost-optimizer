"use client";
import { useEffect, useState } from "react";
import { MODELS } from "@/lib/models";
import { analyseWorkload, type WorkloadLine } from "@/lib/cost-engine";

const STORAGE_KEY = "trimline-workload-v1";
const blankLine = (): WorkloadLine => ({
  id: Math.random().toString(36).slice(2), label: "", modelId: MODELS[0].id,
  requestsPerMonth: 50000, avgInputTokens: 1200, avgOutputTokens: 400,
  taskType: "chat", quality: "good-enough", repeatedPrefixShare: 0.5, delayableShare: 0,
});

export default function WorkloadForm() {
  const [lines, setLines] = useState<WorkloadLine[]>([blankLine()]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setLines(JSON.parse(raw) as WorkloadLine[]);
    } catch { /* corrupted state: keep defaults */ }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
  }, [lines, hydrated]);

  const update = (id: string, patch: Partial<WorkloadLine>) =>
    setLines((ls) => ls.map((l) => (l.id === id ? { ...l, ...patch } : l)));

  const totals = analyseWorkload(lines);
  const usd = (n: number) => n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

  return (
    <section aria-label="Workload" className="mx-auto w-full max-w-3xl px-6 pb-24">
      <div className="space-y-4">
        {lines.map((line, i) => (
          <fieldset key={line.id} className="rounded-none border border-emerald-900 bg-[#101714] p-5">
            <legend className="px-2 text-sm uppercase tracking-widest text-emerald-300">Workload {i + 1}</legend>
            <label className="block text-sm">What is it?
              <input className="mt-1 w-full bg-[#0b0f0e] border border-emerald-900 p-2" value={line.label}
                onChange={(e) => update(line.id, { label: e.target.value })} placeholder="e.g. Support chat assistant" />
            </label>
            <label className="mt-3 block text-sm">Current model
              <select className="mt-1 w-full bg-[#0b0f0e] border border-emerald-900 p-2" value={line.modelId}
                onChange={(e) => update(line.id, { modelId: e.target.value })}>
                {MODELS.map((m) => <option key={m.id} value={m.id}>{m.displayName}</option>)}
              </select>
            </label>
            <div className="mt-3 grid grid-cols-3 gap-3">
              {([["requestsPerMonth", "Requests / month"], ["avgInputTokens", "Avg input tokens"], ["avgOutputTokens", "Avg output tokens"]] as const).map(([key, label]) => (
                <label key={key} className="text-sm">{label}
                  <input type="number" min={0} className="mt-1 w-full bg-[#0b0f0e] border border-emerald-900 p-2"
                    value={line[key]} onChange={(e) => update(line.id, { [key]: Number(e.target.value) })} />
                </label>
              ))}
            </div>
            {lines.length > 1 && (
              <button type="button" className="mt-3 text-sm text-red-300 underline"
                onClick={() => setLines((ls) => ls.filter((l) => l.id !== line.id))}>Remove workload</button>
            )}
          </fieldset>
        ))}
      </div>
      <button type="button" onClick={() => setLines((ls) => [...ls, blankLine()])}
        className="mt-4 border border-emerald-700 px-4 py-2 text-sm">+ Add another workload</button>
      <div className="mt-8 border-t border-emerald-900 pt-6" aria-live="polite">
        <p className="text-sm uppercase tracking-widest text-emerald-300">Early estimate (placeholder prices, Day 1)</p>
        <p className="mt-2 text-3xl">Now {usd(totals.currentMonthlyUsd)}/mo → {usd(totals.optimisedMonthlyUsd)}/mo with caching + batch</p>
        <p className="mt-1 text-emerald-200">≈ {usd(totals.annualSavingsUsd)} saved per year. Full lever breakdown lands this week.</p>
      </div>
    </section>
  );
}
