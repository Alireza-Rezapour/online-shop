import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import {
  DEMO_EMAIL,
  DEMO_READ_ONLY_CODE,
  DEMO_READ_ONLY_MESSAGE,
} from "@/lib/demo";

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

// POST routes the demo user may still call: sign in/out and read-only checks
const ALLOWED_PREFIXES = [
  "/api/auth/sign-in/",
  "/api/auth/sign-out",
  "/api/cart/validate",
  "/api/coupons/validate",
];

export async function proxy(req: NextRequest) {
  if (SAFE_METHODS.has(req.method)) return NextResponse.next();

  const { pathname } = req.nextUrl;
  if (ALLOWED_PREFIXES.some((p) => pathname.startsWith(p))) {
    return NextResponse.next();
  }

  const session = await auth.api.getSession({ headers: req.headers });

  if (session?.user.email === DEMO_EMAIL) {
    return NextResponse.json(
      {
        error: DEMO_READ_ONLY_MESSAGE,
        message: DEMO_READ_ONLY_MESSAGE,
        code: DEMO_READ_ONLY_CODE,
      },
      { status: 403 },
    );
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/api/:path*"],
};
