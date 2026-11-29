import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";
import { requireMobileOwner } from "@/lib/mobile-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const defaultGoals = { academic_minutes: 0, duet_department_minutes: 0, duet_non_department_minutes: 0 };
const goalKeys = Object.keys(defaultGoals) as (keyof typeof defaultGoals)[];

export async function GET(request: NextRequest) {
  const access = await requireMobileOwner(request);
  if ("error" in access) return access.error;
  try {
    const record = await (await getDb()).collection("study_preferences").findOne({ key: "daily-goals" });
    const goals = Object.fromEntries(goalKeys.map((key) => [key, Number(record?.[key]) || 0]));
    return NextResponse.json({ goals });
  } catch (error) {
    console.error("Load mobile study goals failed:", error);
    return NextResponse.json({ error: "দৈনিক লক্ষ্য লোড করা যায়নি।" }, { status: 503 });
  }
}

export async function PUT(request: NextRequest) {
  const access = await requireMobileOwner(request);
  if ("error" in access) return access.error;
  try {
    const body = await request.json() as { goals?: Record<string, unknown> };
    const supplied = body.goals || {};
    const goals = Object.fromEntries(goalKeys.map((key) => {
      const value = Number(supplied[key]);
      return [key, Number.isFinite(value) && Number.isInteger(value) && value >= 0 && value <= 1440 ? value : NaN];
    })) as typeof defaultGoals;
    if (Object.values(goals).some((value) => !Number.isFinite(value))) {
      return NextResponse.json({ error: "প্রতি বিভাগের দৈনিক লক্ষ্য ০ থেকে ১৪৪০ মিনিটের মধ্যে পূরণ করুন।" }, { status: 400 });
    }
    const now = new Date();
    await (await getDb()).collection("study_preferences").updateOne(
      { key: "daily-goals" },
      { $set: { ...goals, updatedAt: now }, $setOnInsert: { key: "daily-goals", createdAt: now } },
      { upsert: true },
    );
    return NextResponse.json({ goals });
  } catch (error) {
    console.error("Save mobile study goals failed:", error);
    return NextResponse.json({ error: "দৈনিক লক্ষ্য সংরক্ষণ করা যায়নি।" }, { status: 500 });
  }
}
