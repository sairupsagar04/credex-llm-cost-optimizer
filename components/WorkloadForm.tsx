"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { MODELS, isKnownModelId } from "@/lib/models";
import { analyseWorkload, type QualityRequirement, type TaskType, type WorkloadLine } from "@/lib/cost-engine";
import { usd } from "@/lib/format";
import { reportPath } from "@/lib/report";
import type { IntakeField } from "@/lib/intake";
import IntakeBox from "./IntakeBox";

const STORAGE_KEY = "trimline-workload-v1";
const blankLine = (): WorkloadLine => ({
  id: Math.random().toString(36).slice(2), label: "", modelId: MODELS[0].id,
  requestsPerMonth: 50000, avgInputTokens: 1200, avgOutputTokens: 400,
  taskType: "chat", quality: "good-enough",
  repeatedPrefixShare: 0.5, delayableShare: 0, routableShare: 0,
});

/** Tolerate state saved by earlier versions (new fields, retired model ids). */
const normalise = (raw: unknown): WorkloadLine[] => {
  if (!Array.isArray(raw)) return [blankLine()];
  const lines = raw.map((entry) => {
    const base = blankLine();
    const saved = (entry ?? {}) as Partial<WorkloadLine>;
    return {
      ...base, ...saved,
      modelId: saved.modelId && isKnownModelId(saved.modelId) ? saved.modelId : base.modelId,
      repeatedPrefixShare: saved.repeatedPrefixShare ?? base.repeatedPrefixShare,
      delayableShare: saved.delayableShare ?? 0,
      routableShare: saved.routableShare ?? 0,
    };
  });
  return lines.length > 0 ? lines : [blankLine()];
};

export default function WorkloadForm() {
  const [lines, setLines] = useState<WorkloadLine[]>([blankLine()]);
  const [hydrated, setHydrated] = useState(false);
  const [copied, setCopied] = useState(false);
  // Fields the plain-English intake assumed, per line id. Editing a field
  // clears its tag: once the visitor has touched it, it is their number.
  const [inferred, setInferred] = useState<Record<string, IntakeField[]>>({});
  const [intakeWarnings, setIntakeWarnings] = useState<string[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setLines(normalise(JSON.parse(raw)));
    } catch { /* corrupted state: keep defaults */ }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
  }, [lines, hydrated]);

  const update = (id: string, patch: Partial<WorkloadLine>) => {
    setLines((ls) => ls.map((l) => (l.id === id ? { ...l, ...patch } : l)));
    setInferred((prev) => {
      if (!prev[id]) return prev;
      const remaining = prev[id].filter((f) => !(f in patch));
      return { ...prev, [id]: remaining };
    });
  };

  const applyIntake = (
    intakeLines: WorkloadLine[],
    intakeInferred: IntakeField[][],
    warnings: string[],
  ) => {
    const withIds = intakeLines.map((l) => ({
      ...l,
      id: Math.random().toString(36).slice(2),
    }));
    setLines(withIds);
    setInferred(
      Object.fromEntries(withIds.map((l, i) => [l.id, intakeInferred[i] ?? []])),
    );
    setIntakeWarnings(warnings);
  };

  const inferredTag = (line: WorkloadLine, field: IntakeField) =>
    inferred[line.id]?.includes(field) ? (
      <span className="ml-2 border border-amber-400/60 px-1 text-[10px] uppercase tracking-widest text-amber-300">
        inferred
      </span>
    ) : null;

  const totals = analyseWorkload(lines);
  const leverRows: Array<[string, number]> = [
    ["Model downgrade", totals.levers.downgradeMonthlyUsd],
    ["Routing simple requests to a small model", totals.levers.routingMonthlyUsd],
    ["Prompt caching", totals.levers.cachingMonthlyUsd],
    ["Batch pricing", totals.levers.batchMonthlyUsd],
    ["Meterline credits (−20%)", totals.levers.meterlineMonthlyUsd],
  ];

  return (
    <>
    <IntakeBox onLines={applyIntake} />
    <section aria-label="Workload" className="mx-auto w-full max-w-3xl px-6 pb-24">
      {(intakeWarnings.length > 0 ||
        Object.values(inferred).some((fields) => fields.length > 0)) && (
        <div role="status" className="mb-4 border border-amber-400/40 p-4 text-sm text-amber-100">
          <p>
            Filled from your description. Fields marked “inferred” were
            assumed because the description did not state them — check them
            before trusting the numbers.
          </p>
          {intakeWarnings.map((warning) => (
            <p key={warning} className="mt-1">{warning}</p>
          ))}
        </div>
      )}
      <div className="space-y-4">
        {lines.map((line, i) => (
          <fieldset key={line.id} className="rounded-none border border-emerald-900 bg-[#101714] p-5">
            <legend className="px-2 text-sm uppercase tracking-widest text-emerald-300">Workload {i + 1}</legend>
            <label className="block text-sm">What is it?{inferredTag(line, "label")}
              <input className="mt-1 w-full bg-[#0b0f0e] border border-emerald-900 p-2" value={line.label}
                onChange={(e) => update(line.id, { label: e.target.value })} placeholder="e.g. Support chat assistant" />
            </label>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <label className="block text-sm">Current model{inferredTag(line, "modelId")}
                <select className="mt-1 w-full bg-[#0b0f0e] border border-emerald-900 p-2" value={line.modelId}
                  onChange={(e) => update(line.id, { modelId: e.target.value })}>
                  {MODELS.map((m) => <option key={m.id} value={m.id}>{m.displayName}</option>)}
                </select>
              </label>
              <label className="block text-sm">Quality needed{inferredTag(line, "quality")}
                <select className="mt-1 w-full bg-[#0b0f0e] border border-emerald-900 p-2" value={line.quality}
                  onChange={(e) => update(line.id, { quality: e.target.value as QualityRequirement })}>
                  <option value="frontier">Frontier — hardest tasks only</option>
                  <option value="good-enough">Good enough — production default</option>
                  <option value="cheapest">Cheapest that works</option>
                </select>
              </label>
            </div>
            <label className="mt-3 block text-sm">Task type{inferredTag(line, "taskType")}
              <select className="mt-1 w-full bg-[#0b0f0e] border border-emerald-900 p-2" value={line.taskType}
                onChange={(e) => update(line.id, { taskType: e.target.value as TaskType })}>
                <option value="chat">Chat / assistant</option>
                <option value="classification">Classification / extraction</option>
                <option value="summarisation">Summarisation</option>
                <option value="code">Code</option>
                <option value="rag">RAG / search answers</option>
                <option value="agentic">Agentic workflows</option>
              </select>
            </label>
            <div className="mt-3 grid grid-cols-3 gap-3">
              {([["requestsPerMonth", "Requests / month"], ["avgInputTokens", "Avg input tokens"], ["avgOutputTokens", "Avg output tokens"]] as const).map(([key, label]) => (
                <label key={key} className="text-sm">{label}{inferredTag(line, key)}
                  <input type="number" min={0} className="mt-1 w-full bg-[#0b0f0e] border border-emerald-900 p-2"
                    value={line[key]} onChange={(e) => update(line.id, { [key]: Number(e.target.value) })} />
                </label>
              ))}
            </div>
            <div className="mt-3 grid grid-cols-3 gap-3">
              {([
                ["repeatedPrefixShare", "% input that repeats (system prompt, docs)"],
                ["delayableShare", "% that can wait up to 24h (batch)"],
                ["routableShare", "% simple enough for a small model"],
              ] as const).map(([key, label]) => (
                <label key={key} className="text-sm">{label}{inferredTag(line, key)}
                  <input type="number" min={0} max={100} className="mt-1 w-full bg-[#0b0f0e] border border-emerald-900 p-2"
                    value={Math.round(line[key] * 100)}
                    onChange={(e) => update(line.id, { [key]: Math.min(100, Math.max(0, Number(e.target.value))) / 100 })} />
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
        <p className="text-sm uppercase tracking-widest text-emerald-300">Estimate — official list prices checked 19 Dec 2026</p>
        <p className="mt-2 text-3xl">Now {usd(totals.currentMonthlyUsd)}/mo → {usd(totals.optimisedMonthlyUsd)}/mo optimised</p>
        <p className="mt-1 text-emerald-200">≈ {usd(totals.annualSavingsUsd)} saved per year.</p>
        <table className="mt-4 w-full text-sm">
          <caption className="sr-only">Savings by lever, applied in order so nothing is double-counted</caption>
          <tbody>
            {leverRows.map(([label, value]) => (
              <tr key={label} className="border-b border-emerald-950">
                <td className="py-1 pr-4">{label}</td>
                <td className="py-1 text-right">{value > 0 ? `−${usd(value)}/mo` : "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {totals.results.map((r) => (
          <div key={r.line.id} className="mt-4 text-sm text-emerald-100/80">
            <p>
              <strong className="text-emerald-100">{r.line.label || "Workload"}:</strong>{" "}
              {r.currentModel.displayName} → {r.recommendedModel.displayName}
              {r.routingModel.id !== r.recommendedModel.id && r.line.routableShare > 0
                ? `, simple share routed to ${r.routingModel.displayName}` : ""}
            </p>
            <p className="mt-1">
              Cheapest models meeting your quality bar:{" "}
              {r.top3.map((c) => `${c.model.displayName} ${usd(c.withLeversMonthlyUsd)}/mo`).join(" · ")}
            </p>
          </div>
        ))}
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Link
            href={reportPath(lines)}
            className="border border-emerald-400 bg-emerald-400 px-4 py-2 font-medium text-emerald-950"
          >
            View full report
          </Link>
          <button
            type="button"
            className="border border-emerald-700 px-4 py-2 text-sm"
            onClick={async () => {
              const url = `${window.location.origin}${reportPath(lines)}`;
              try {
                await navigator.clipboard.writeText(url);
                setCopied(true);
                setTimeout(() => setCopied(false), 2500);
              } catch {
                window.prompt("Copy your shareable report link:", url);
              }
            }}
          >
            {copied ? "Link copied ✓" : "Copy shareable report link"}
          </button>
          <span className="text-xs text-emerald-100/60">
            The link carries the workload itself — anyone opening it sees these exact numbers,
            recomputed server-side. No login.
          </span>
        </div>
        <p className="mt-4 text-xs text-emerald-100/60">
          List prices only — negotiated discounts, cache-write/storage fees and long-context
          surcharges are not modelled. See PRICING_SOURCES.md in the repo.
        </p>
      </div>
    </section>
    </>
  );
}
