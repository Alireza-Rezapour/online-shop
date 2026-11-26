import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import {
  DEMO_EMAIL,
  DEMO_READ_ONLY_CODE,
  DEMO_READ_ONLY_MESSAGE,
} from "@/lib/demo";

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

export async function requireAdmin(req: NextRequest) {
  const session = await auth.api.getSession({ headers: req.headers });

  if (!session || session.user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  if (session.user.email === DEMO_EMAIL && !SAFE_METHODS.has(req.method)) {
    return NextResponse.json(
      {
        error: DEMO_READ_ONLY_MESSAGE,
        message: DEMO_READ_ONLY_MESSAGE,
        code: DEMO_READ_ONLY_CODE,
      },
      { status: 403 },
    );
  }

  return session;
}
