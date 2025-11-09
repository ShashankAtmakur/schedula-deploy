import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// Dev-only helper to mark a user verified so Twilio/OTP isn't required in development.
// POST: { identifier: string }  -> marks user where email == identifier OR mobileNumber == identifier
// Requires header: x-dev-bypass === process.env.DEV_BYPASS_TOKEN

export async function POST(request: Request) {
  try {
    const devBypass = process.env.DEV_BYPASS_TOKEN;
    const header = request.headers.get("x-dev-bypass");

    if (!devBypass || header !== devBypass) {
      return NextResponse.json({ error: "unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { identifier } = body as { identifier?: string };

    if (!identifier) {
      return NextResponse.json({ error: "missing identifier" }, { status: 400 });
    }

    const user = await prisma.user.findFirst({
      where: {
        OR: [{ email: identifier }, { mobileNumber: identifier }],
      },
    });

    if (!user) {
      return NextResponse.json({ error: "user not found" }, { status: 404 });
    }

  const updated = await prisma.user.update({ where: { id: user.id }, data: { isActive: true } });

  return NextResponse.json({ ok: true, user: { id: updated.id, email: updated.email, isActive: updated.isActive } });
  } catch (error) {
    // keep errors readable in dev
    console.error("dev-verify error", error);
    return NextResponse.json({ error: "internal" }, { status: 500 });
  }
}

// GET: lightweight info & echo. Useful when you open the route in a browser and want JSON
export async function GET(request: Request) {
  const url = new URL(request.url);
  const query = Object.fromEntries(url.searchParams.entries());

  return NextResponse.json({
    ok: true,
    route: "/api/v1/auth/dev-verify",
    method: "GET",
    usage: {
      POST: {
        description: "Send JSON { identifier: string } with header x-dev-bypass",
        requiredHeader: "x-dev-bypass: process.env.DEV_BYPASS_TOKEN",
      },
    },
    echoQuery: query,
  });
}
