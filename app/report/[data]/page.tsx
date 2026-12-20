import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import LeadCapture from "@/components/LeadCapture";
import ResultsView from "@/components/ResultsView";
import { analyseWorkload } from "@/lib/cost-engine";
import { pct, usd } from "@/lib/format";
import { decodeReport } from "@/lib/report";

type Props = { params: Promise<{ data: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { data } = await params;
  const lines = decodeReport(data);
  if (!lines) return { title: "Report not found — Trimline" };
  const result = analyseWorkload(lines);
  const share =
    result.currentMonthlyUsd > 0 ? result.monthlySavingsUsd / result.currentMonthlyUsd : 0;
  const title =
    result.monthlySavingsUsd > 0
      ? `Saving ${usd(result.monthlySavingsUsd)}/mo (${pct(share)}) on LLM spend — Trimline report`
      : "LLM cost report — Trimline by Meterline";
  return {
    title,
    description: `Current ${usd(result.currentMonthlyUsd)}/mo → optimised ${usd(result.optimisedMonthlyUsd)}/mo. Downgrades, routing, caching, batch pricing and Meterline credits, priced from official provider pages.`,
    openGraph: { title, type: "website" },
    twitter: { card: "summary_large_image", title },
  };
}

export default async function ReportPage({ params }: Props) {
  const { data } = await params;
  const lines = decodeReport(data);
  if (!lines) notFound();
  const result = analyseWorkload(lines);

  return (
    <main className="mx-auto w-full max-w-3xl px-6 py-14">
      <ResultsView result={result} />
      <LeadCapture reportPath={`/report/${data}`} monthlySavingsUsd={result.monthlySavingsUsd} />
      <p className="mt-8 text-sm">
        <Link href="/" className="text-emerald-300 underline">
          Run your own workload through Trimline →
        </Link>
      </p>
    </main>
  );
}
