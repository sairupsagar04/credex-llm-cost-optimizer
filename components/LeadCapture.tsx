"use client";
import { useState } from "react";
import { usd } from "@/lib/format";

/**
 * Lead capture shown after results, never before (brief: value first).
 * Posts to /api/leads, which validates, rate-limits and stores server-side.
 */
export default function LeadCapture({
  reportPath,
  monthlySavingsUsd,
}: {
  reportPath: string;
  monthlySavingsUsd: number;
}) {
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [error, setError] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setState("sending");
    setError("");
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, company, website, reportPath, monthlySavingsUsd }),
      });
      const body = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(body.error ?? "Something went wrong — try again.");
        setState("error");
        return;
      }
      setState("done");
    } catch {
      setError("Network error — try again.");
      setState("error");
    }
  };

  if (state === "done") {
    return (
      <section aria-label="Next steps" className="mt-10 border border-emerald-800 bg-[#101714] p-5">
        <h2 className="text-lg font-medium">You are on the list.</h2>
        <p className="mt-1 text-sm text-emerald-100/80">
          We will email {email} with the full breakdown and how Meterline credits would apply to
          this workload. No spam, no obligation.
        </p>
      </section>
    );
  }

  return (
    <section aria-labelledby="lead-heading" className="mt-10 border border-emerald-800 bg-[#101714] p-5">
      <h2 id="lead-heading" className="text-lg font-medium">
        Want this {usd(Math.max(monthlySavingsUsd, 0))}/mo back?
      </h2>
      <p className="mt-1 text-sm text-emerald-100/80">
        Leave a work email and we will send the full breakdown plus how to claim the Meterline
        credit discount on this exact workload.
      </p>
      <form onSubmit={submit} className="mt-4 grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
        <label className="block text-sm">
          Work email
          <input
            type="email"
            required
            autoComplete="email"
            className="mt-1 w-full border border-emerald-900 bg-[#0b0f0e] p-2"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@company.com"
          />
        </label>
        <label className="block text-sm">
          Company (optional)
          <input
            type="text"
            autoComplete="organization"
            className="mt-1 w-full border border-emerald-900 bg-[#0b0f0e] p-2"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
          />
        </label>
        {/* Honeypot: hidden from people, tempting to bots. */}
        <label className="hidden" aria-hidden="true">
          Website
          <input
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
          />
        </label>
        <button
          type="submit"
          disabled={state === "sending"}
          className="self-end border border-emerald-400 bg-emerald-400 px-4 py-2 font-medium text-emerald-950 disabled:opacity-60"
        >
          {state === "sending" ? "Sending…" : "Send my breakdown"}
        </button>
      </form>
      {state === "error" && (
        <p role="alert" className="mt-3 text-sm text-amber-300">
          {error}
        </p>
      )}
    </section>
  );
}
