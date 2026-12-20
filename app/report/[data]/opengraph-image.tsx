import { ImageResponse } from "next/og";
import { analyseWorkload } from "@/lib/cost-engine";
import { pct, usd } from "@/lib/format";
import { decodeReport } from "@/lib/report";

export const alt = "Trimline LLM cost report";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Dynamic OG image: the shared link unfurls with the actual headline numbers. */
export default async function OpenGraphImage({
  params,
}: {
  params: Promise<{ data: string }>;
}) {
  const { data } = await params;
  const lines = decodeReport(data);
  const result = lines ? analyseWorkload(lines) : null;
  const share =
    result && result.currentMonthlyUsd > 0
      ? result.monthlySavingsUsd / result.currentMonthlyUsd
      : 0;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "72px",
          background: "#0b0f0e",
          color: "#e8f0ec",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ fontSize: 30, letterSpacing: 8, color: "#6ee7b7" }}>
          TRIMLINE · BY METERLINE
        </div>
        {result && result.monthlySavingsUsd > 0 ? (
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 76, fontWeight: 700, marginTop: 36, lineHeight: 1.05 }}>
              {`${usd(result.currentMonthlyUsd)}/mo → ${usd(result.optimisedMonthlyUsd)}/mo`}
            </div>
            <div style={{ fontSize: 44, marginTop: 28, color: "#a7f3d0" }}>
              {`${usd(result.monthlySavingsUsd)}/mo saved (${pct(share)}) · ${usd(result.annualSavingsUsd)} a year`}
            </div>
          </div>
        ) : (
          <div style={{ fontSize: 84, fontWeight: 700, marginTop: 36, lineHeight: 1.1 }}>
            What should your LLM bill actually be?
          </div>
        )}
        <div style={{ fontSize: 30, marginTop: 36, color: "#9db8ab" }}>
          Downgrades · routing · caching · batch pricing — official list prices, no double-counting
        </div>
      </div>
    ),
    size,
  );
}
