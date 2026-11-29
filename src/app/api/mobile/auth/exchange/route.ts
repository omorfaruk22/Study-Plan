import { NextRequest, NextResponse } from "next/server";
import { exchangeMobileAuthorization } from "@/lib/mobile-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const result = await exchangeMobileAuthorization(await request.json().catch(() => null));
  return result.error || NextResponse.json(result.data);
}
