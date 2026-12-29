import { NextResponse } from "next/server";
import {
  checkRateLimit,
  createSession,
  requestIp,
  sameOrigin,
  verifyCredentials,
} from "@/lib/auth";

export async function POST(request: Request) {
  if (!sameOrigin(request))
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  try {
    const ip = await requestIp();
    if (!(await checkRateLimit(`login:${ip}`, 8, 15 * 60_000)))
      return NextResponse.json(
        { error: "Too many attempts. Try again in 15 minutes." },
        { status: 429 },
      );
    const { email, password } = await request.json();
    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !(await verifyCredentials(email, password))
    ) {
      return NextResponse.json(
        { error: "Invalid email or password" },
        { status: 401 },
      );
    }
    await createSession();
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Could not sign in" }, { status: 500 });
  }
}
