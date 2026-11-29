import { NextRequest, NextResponse } from "next/server";
import { redirectMobileAuthorization } from "@/lib/mobile-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const transaction = request.nextUrl.searchParams.get("transaction") || "";
  const redirectUrl = await redirectMobileAuthorization(transaction);
  if (!redirectUrl) return NextResponse.json({ error: "এই মোবাইল অনুমোদনটি আর বৈধ নয়। অ্যাপে ফিরে আবার চেষ্টা করুন।" }, { status: 400 });
  return NextResponse.redirect(redirectUrl, { status: 302 });
}
