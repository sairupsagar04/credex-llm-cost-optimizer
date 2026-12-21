"use client";
import { useState } from "react";
import type { WorkloadLine } from "@/lib/cost-engine";
import { MAX_INTAKE_CHARS, type IntakeField } from "@/lib/intake";

interface IntakeResponse {
  lines: WorkloadLine[];
  inferred: IntakeField[][];
  warnings: string[];
}

/**
 * Plain-English intake. Sends the description to /api/intake (server-side
 * LLM call; no key in the browser) and hands validated lines back to the
 * form. Every failure path points at the manual form — intake is a
 * shortcut, never a gate.
 */
export default function IntakeBox({
  onLines,
}: {
  onLines: (lines: WorkloadLine[], inferred: IntakeField[][], warnings: string[]) => void;
}) {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const submit = async () => {
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      const payload = (await response.json().catch(() => null)) as
        | IntakeResponse
        | { error?: string }
        | null;
      if (!response.ok || !payload || !("lines" in payload)) {
        setError(
          (payload && "error" in payload && payload.error) ||
            "Intake failed — the form below does the same job.",
        );
        return;
      }
      onLines(payload.lines, payload.inferred, payload.warnings);
    } catch {
      setError("Intake could not be reached — the form below does the same job.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section
      aria-label="Describe your workload"
      className="mx-auto w-full max-w-3xl px-6 pb-8"
    >
      <div className="border border-emerald-900 bg-[#101714] p-5">
        <label htmlFor="intake-text" className="block text-sm">
          Describe your workload in plain English
          <span className="mt-1 block text-emerald-100/60">
            e.g. “Support chatbot on Claude Sonnet, about 200k chats a month,
            roughly 1,500 tokens in and 400 out, same system prompt every
            time. Plus nightly document summaries that can wait.”
          </span>
        </label>
        <textarea
          id="intake-text"
          className="mt-3 w-full border border-emerald-900 bg-[#0b0f0e] p-2"
          rows={4}
          maxLength={MAX_INTAKE_CHARS}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Model, rough volume, what it does…"
        />
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={busy || text.trim().length === 0}
            onClick={submit}
            className="border border-emerald-400 bg-emerald-400 px-4 py-2 font-medium text-emerald-950 disabled:opacity-50"
          >
            {busy ? "Reading…" : "Fill the form for me"}
          </button>
          <span className="text-xs text-emerald-100/60">
            {text.length}/{MAX_INTAKE_CHARS} · sent to an LLM via our server
            to extract fields; we don’t store it. Anything assumed is marked
            “inferred” for you to check — or just fill the form yourself.
          </span>
        </div>
        {error && (
          <p role="alert" className="mt-3 text-sm text-amber-200">
            {error}
          </p>
        )}
      </div>
    </section>
  );
}
