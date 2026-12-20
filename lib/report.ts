import { isKnownModelId } from "./models";
import type { QualityRequirement, TaskType, WorkloadLine } from "./cost-engine";

/**
 * Shareable report encoding.
 *
 * A report URL carries the workload itself (versioned JSON, base64url), so a
 * shared link recomputes identical numbers server-side with no database and
 * no login. The payload is untrusted input: decoding validates every field
 * against explicit bounds before the cost engine ever sees it.
 */

export const REPORT_VERSION = 1;
export const MAX_REPORT_CHARS = 4000;
export const MAX_REPORT_LINES = 10;

const TASK_TYPES: TaskType[] = ["chat", "classification", "summarisation", "code", "rag", "agentic"];
const QUALITIES: QualityRequirement[] = ["frontier", "good-enough", "cheapest"];

// Bounds are generous for real workloads but stop absurd payloads from
// producing absurd headline numbers on a shared link.
const BOUNDS = {
  requestsPerMonth: 100_000_000,
  avgInputTokens: 2_000_000,
  avgOutputTokens: 2_000_000,
  labelChars: 80,
} as const;

type ReportPayload = { v: number; lines: unknown };

const toBase64Url = (text: string): string => {
  const bytes = new TextEncoder().encode(text);
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};

const fromBase64Url = (encoded: string): string => {
  const base64 = encoded.replace(/-/g, "+").replace(/_/g, "/");
  const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
};

export function encodeReport(lines: WorkloadLine[]): string {
  const payload = {
    v: REPORT_VERSION,
    lines: lines.slice(0, MAX_REPORT_LINES).map((l) => ({
      label: l.label,
      modelId: l.modelId,
      requestsPerMonth: l.requestsPerMonth,
      avgInputTokens: l.avgInputTokens,
      avgOutputTokens: l.avgOutputTokens,
      taskType: l.taskType,
      quality: l.quality,
      repeatedPrefixShare: l.repeatedPrefixShare,
      delayableShare: l.delayableShare,
      routableShare: l.routableShare,
    })),
  };
  return toBase64Url(JSON.stringify(payload));
}

export function reportPath(lines: WorkloadLine[]): string {
  return `/report/${encodeReport(lines)}`;
}

const isFiniteNumber = (n: unknown): n is number =>
  typeof n === "number" && Number.isFinite(n);

function validateLine(raw: unknown, index: number): WorkloadLine | null {
  if (typeof raw !== "object" || raw === null) return null;
  const r = raw as Record<string, unknown>;

  if (typeof r.modelId !== "string" || !isKnownModelId(r.modelId)) return null;
  if (!TASK_TYPES.includes(r.taskType as TaskType)) return null;
  if (!QUALITIES.includes(r.quality as QualityRequirement)) return null;

  const numeric = [
    "requestsPerMonth",
    "avgInputTokens",
    "avgOutputTokens",
    "repeatedPrefixShare",
    "delayableShare",
    "routableShare",
  ] as const;
  for (const key of numeric) {
    if (!isFiniteNumber(r[key]) || (r[key] as number) < 0) return null;
  }
  if ((r.requestsPerMonth as number) > BOUNDS.requestsPerMonth) return null;
  if ((r.avgInputTokens as number) > BOUNDS.avgInputTokens) return null;
  if ((r.avgOutputTokens as number) > BOUNDS.avgOutputTokens) return null;
  for (const key of ["repeatedPrefixShare", "delayableShare", "routableShare"] as const) {
    if ((r[key] as number) > 1) return null;
  }

  const label = typeof r.label === "string" ? r.label.slice(0, BOUNDS.labelChars) : "";
  return {
    id: `report-line-${index}`,
    label,
    modelId: r.modelId,
    requestsPerMonth: r.requestsPerMonth as number,
    avgInputTokens: r.avgInputTokens as number,
    avgOutputTokens: r.avgOutputTokens as number,
    taskType: r.taskType as TaskType,
    quality: r.quality as QualityRequirement,
    repeatedPrefixShare: r.repeatedPrefixShare as number,
    delayableShare: r.delayableShare as number,
    routableShare: r.routableShare as number,
  };
}

/** Returns validated lines, or null for any malformed/tampered payload. */
export function decodeReport(encoded: string): WorkloadLine[] | null {
  if (!encoded || encoded.length > MAX_REPORT_CHARS) return null;
  if (!/^[A-Za-z0-9_-]+$/.test(encoded)) return null;
  let payload: ReportPayload;
  try {
    payload = JSON.parse(fromBase64Url(encoded)) as ReportPayload;
  } catch {
    return null;
  }
  if (payload.v !== REPORT_VERSION || !Array.isArray(payload.lines)) return null;
  if (payload.lines.length === 0 || payload.lines.length > MAX_REPORT_LINES) return null;
  const lines = payload.lines.map(validateLine);
  if (lines.some((l) => l === null)) return null;
  return lines as WorkloadLine[];
}
