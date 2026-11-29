import { NextRequest, NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getDb } from "@/lib/mongodb";
import { requireMobileOwner } from "@/lib/mobile-auth";
import { ownerFields, pickOwnerRecord, validateOwnerRecord, type OwnerCollection } from "@/lib/owner-validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function PATCH(request: NextRequest, context: { params: Promise<{ collection: string; id: string }> }) {
  const access = await requireMobileOwner(request);
  if ("error" in access) return access.error;
  const { collection, id } = await context.params;
  if (!Object.prototype.hasOwnProperty.call(ownerFields, collection) || !ObjectId.isValid(id)) return NextResponse.json({ error: "তথ্য পাওয়া যায়নি।" }, { status: 404 });
  const ownerCollection = collection as OwnerCollection;
  try {
    const data = pickOwnerRecord(await request.json(), ownerCollection);
    if (!data) return NextResponse.json({ error: "তথ্যের format সঠিক নয়।" }, { status: 400 });
    const validationError = validateOwnerRecord(ownerCollection, data);
    if (validationError) return NextResponse.json({ error: validationError }, { status: 400 });
    const result = await (await getDb()).collection(ownerCollection).updateOne(
      { _id: new ObjectId(id) }, { $set: { ...data, updatedAt: new Date() } },
    );
    if (!result.matchedCount) return NextResponse.json({ error: "তথ্য পাওয়া যায়নি।" }, { status: 404 });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error(`Update mobile ${collection} failed:`, error);
    return NextResponse.json({ error: "আপডেট হচ্ছে না।" }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, context: { params: Promise<{ collection: string; id: string }> }) {
  const access = await requireMobileOwner(request);
  if ("error" in access) return access.error;
  const { collection, id } = await context.params;
  if (!Object.prototype.hasOwnProperty.call(ownerFields, collection) || !ObjectId.isValid(id)) return NextResponse.json({ error: "তথ্য পাওয়া যায়নি।" }, { status: 404 });
  const ownerCollection = collection as OwnerCollection;
  try {
    const db = await getDb();
    const recordId = new ObjectId(id);
    const collectionRef = db.collection(ownerCollection);
    const subject = ownerCollection === "subjects"
      ? await collectionRef.findOne({ _id: recordId }, { projection: { name: 1 } })
      : null;
    if (ownerCollection === "subjects" && typeof subject?.name === "string" && subject.name.trim()) {
      const preservedName = subject.name.trim();
      const detachSubject = { $set: { subject_id: null, subject_name: preservedName, updatedAt: new Date() } };
      await Promise.all([
        db.collection("weekly_routine").updateMany({ subject_id: id }, detachSubject),
        db.collection("study_logs").updateMany({ subject_id: id }, detachSubject),
        db.collection("study_tasks").updateMany({ subject_id: id }, detachSubject),
      ]);
    }
    const result = await collectionRef.deleteOne({ _id: recordId });
    if (!result.deletedCount) return NextResponse.json({ error: "তথ্য পাওয়া যায়নি।" }, { status: 404 });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error(`Delete mobile ${collection} failed:`, error);
    return NextResponse.json({ error: "মুছে ফেলা যায়নি।" }, { status: 500 });
  }
}
