import { NextResponse } from "next/server";
import { RateLimiter } from "@/lib/leads";
import { validateIntakeText } from "@/lib/intake";
import { runIntake } from "@/lib/intake-server";

export const runtime = "nodejs";

// 5 intake calls per IP per 10 minutes. Each call costs real money, so this
// is tighter than a human needs and hostile to a script; the daily spend
// cap in lib/intake-server.ts is the second line of defence.
const limiter = new RateLimiter(5, 10 * 60 * 1000);
const MAX_BODY_BYTES = 8192;

export async function POST(request: Request) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown";
  if (!limiter.allow(ip)) {
    return NextResponse.json(
      {
        error: "Too many intake requests — wait a few minutes, or use the form below.",
        code: "rate_limited",
      },
      { status: 429 },
    );
  }

  const text = await request.text();
  if (text.length > MAX_BODY_BYTES) {
    return NextResponse.json({ error: "Request too large.", code: "too_large" }, { status: 413 });
  }
  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    return NextResponse.json({ error: "Invalid request.", code: "invalid" }, { status: 400 });
  }

  const description =
    typeof body === "object" && body !== null
      ? (body as Record<string, unknown>).text
      : undefined;
  const validation = validateIntakeText(description);
  if (!validation.ok) {
    return NextResponse.json({ error: validation.error, code: "invalid" }, { status: 400 });
  }

  const outcome = await runIntake(validation.text);
  if (!outcome.ok) {
    return NextResponse.json(
      { error: outcome.error, code: outcome.code },
      { status: outcome.status },
    );
  }
  return NextResponse.json(outcome.result, { status: 200 });
}
