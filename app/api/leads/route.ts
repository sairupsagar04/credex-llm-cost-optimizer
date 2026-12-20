import { NextResponse } from "next/server";
import { RateLimiter, validateLead } from "@/lib/leads";
import { storeLead } from "@/lib/lead-store";

export const runtime = "nodejs";

// 5 submissions per IP per 10 minutes: generous for a person, hostile to a script.
const limiter = new RateLimiter(5, 10 * 60 * 1000);
const MAX_BODY_BYTES = 8192;

export async function POST(request: Request) {
  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown";
  if (!limiter.allow(ip)) {
    return NextResponse.json(
      { error: "Too many submissions — wait a few minutes and try again." },
      { status: 429 },
    );
  }

  const text = await request.text();
  if (text.length > MAX_BODY_BYTES) {
    return NextResponse.json({ error: "Request too large." }, { status: 413 });
  }
  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  // Honeypot: bots fill the hidden "website" field; pretend success, store nothing.
  if (
    typeof body === "object" &&
    body !== null &&
    typeof (body as Record<string, unknown>).website === "string" &&
    ((body as Record<string, unknown>).website as string).length > 0
  ) {
    return NextResponse.json({ ok: true }, { status: 201 });
  }

  const validation = validateLead(body);
  if (!validation.ok) {
    return NextResponse.json({ error: validation.error }, { status: 400 });
  }

  try {
    await storeLead(validation.lead);
  } catch {
    return NextResponse.json(
      { error: "Could not save your details — try again shortly." },
      { status: 500 },
    );
  }
  return NextResponse.json({ ok: true }, { status: 201 });
}
