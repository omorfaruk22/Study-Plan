import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";
import { requireMobileOwner } from "@/lib/mobile-auth";
import { ownerFields, pickOwnerRecord, validateOwnerRecord, type OwnerCollection } from "@/lib/owner-validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: NextRequest, context: { params: Promise<{ collection: string }> }) {
  const access = await requireMobileOwner(request);
  if ("error" in access) return access.error;
  const { collection } = await context.params;
  if (!Object.prototype.hasOwnProperty.call(ownerFields, collection)) return NextResponse.json({ error: "অবৈধ collection।" }, { status: 404 });
  const ownerCollection = collection as OwnerCollection;
  try {
    const data = pickOwnerRecord(await request.json(), ownerCollection);
    if (!data) return NextResponse.json({ error: "তথ্যের format সঠিক নয়।" }, { status: 400 });
    const validationError = validateOwnerRecord(ownerCollection, data, true);
    if (validationError) return NextResponse.json({ error: validationError }, { status: 400 });
    const now = new Date();
    const result = await (await getDb()).collection(ownerCollection).insertOne({ ...data, createdAt: now, updatedAt: now });
    return NextResponse.json({ id: result.insertedId.toString() }, { status: 201 });
  } catch (error) {
    console.error(`Create mobile ${collection} failed:`, error);
    return NextResponse.json({ error: "তথ্য সংরক্ষণ করা যায়নি।" }, { status: 500 });
  }
}
