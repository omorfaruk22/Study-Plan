import { NextRequest, NextResponse } from "next/server";
import { revokeMobileOwner } from "@/lib/mobile-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  await revokeMobileOwner(request);
  return NextResponse.json({ success: true });
}
