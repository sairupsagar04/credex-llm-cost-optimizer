import { describe, expect, it } from "vitest";
import { analyseWorkload, type WorkloadLine } from "../lib/cost-engine";
import { decodeReport, encodeReport, reportPath } from "../lib/report";

const line: WorkloadLine = {
  id: "l1", label: "Support chat — हिन्दी", modelId: "gpt-6.3-astra",
  requestsPerMonth: 100_000, avgInputTokens: 1_000, avgOutputTokens: 500,
  taskType: "chat", quality: "good-enough",
  repeatedPrefixShare: 0.8, delayableShare: 0.5, routableShare: 0.4,
};

describe("shareable report encoding", () => {
  it("round-trips a workload (including non-ASCII labels) with identical numbers", () => {
    const decoded = decodeReport(encodeReport([line]));
    expect(decoded).not.toBeNull();
    expect(decoded![0].label).toBe(line.label);
    expect(decoded![0].modelId).toBe(line.modelId);
    expect(analyseWorkload(decoded!).monthlySavingsUsd).toBeCloseTo(
      analyseWorkload([line]).monthlySavingsUsd,
      6,
    );
    expect(reportPath([line])).toMatch(/^\/report\/[A-Za-z0-9_-]+$/);
  });

  it("rejects tampered, malformed and oversized payloads", () => {
    expect(decodeReport("not-base64!!")).toBeNull();
    expect(decodeReport("")).toBeNull();
    expect(decodeReport("a".repeat(4001))).toBeNull();
    const tampered = encodeReport([line]).slice(0, -4) + "AAAA";
    // Either undecodable or a different workload — never a crash.
    expect(() => decodeReport(tampered)).not.toThrow();
  });

  it("rejects unknown models, bad enums and out-of-bounds numbers", () => {
    const encode = (lines: unknown[]) =>
      Buffer.from(JSON.stringify({ v: 1, lines }), "utf8").toString("base64url");
    const base = { ...line } as Record<string, unknown>;
    delete base.id;
    expect(decodeReport(encode([{ ...base, modelId: "free-money-9000" }]))).toBeNull();
    expect(decodeReport(encode([{ ...base, quality: "perfect" }]))).toBeNull();
    expect(decodeReport(encode([{ ...base, requestsPerMonth: 1e12 }]))).toBeNull();
    expect(decodeReport(encode([{ ...base, repeatedPrefixShare: 1.5 }]))).toBeNull();
    expect(decodeReport(encode([{ ...base, avgInputTokens: -5 }]))).toBeNull();
    expect(decodeReport(encode([]))).toBeNull();
    expect(decodeReport(encode(Array(11).fill(base)))).toBeNull();
  });

  it("rejects other payload versions", () => {
    const v2 = Buffer.from(JSON.stringify({ v: 2, lines: [] }), "utf8").toString("base64url");
    expect(decodeReport(v2)).toBeNull();
  });
});
