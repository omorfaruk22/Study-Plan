import { NextRequest, NextResponse } from "next/server";
import { authorizeMobileChallenge } from "@/lib/mobile-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const result = await authorizeMobileChallenge(await request.json().catch(() => null), request.nextUrl.origin);
  return result.error || NextResponse.json(result.data);
}
