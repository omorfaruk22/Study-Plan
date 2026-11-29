import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";
import { requireMobileOwner } from "@/lib/mobile-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Track = "academic" | "duet_department" | "duet_non_department";

function serialize(doc: Record<string, unknown>): Record<string, unknown> & { id: string } {
  const { _id, ...rest } = doc;
  return { ...rest, id: String(_id) };
}

function normalized(value: unknown) {
  return typeof value === "string"
    ? value.trim().toLocaleLowerCase().replace(/[–—]/g, "-").replace(/[_\s-]+/g, " ")
    : "";
}

function categoryTrack(value: unknown): Track | null {
  if (value === "academic" || value === "duet_department" || value === "duet_non_department") return value;
  const category = normalized(value);
  if (["academic", "college", "web development", "webdevelopment", "কলেজ"].includes(category)) return "academic";
  if (category.includes("duet") && (category.includes("non") || category.includes("নন"))) return "duet_non_department";
  if (category.includes("duet") && category.includes("department")) return "duet_department";
  return null;
}

/**
 * Older logs can identify a study track only through their linked subject. This
 * derives a display value in the response without rewriting any MongoDB record.
 */
function withResolvedTrack(log: Record<string, unknown>, subjects: readonly (Record<string, unknown> & { id: string })[]) {
  if (categoryTrack(log.study_track)) return log;
  const direct = categoryTrack(log.studyTrack) || categoryTrack(log.track) || categoryTrack(log.category) || categoryTrack(log.study_category) || categoryTrack(log.subject_category);
  if (direct) return { ...log, study_track: direct };
  const subjectId = typeof log.subject_id === "string" ? log.subject_id : "";
  const subjectName = normalized(log.subject_name);
  const matched = subjectId
    ? subjects.find((subject) => subject.id === subjectId)
    : subjectName ? subjects.find((subject) => normalized(subject.name) === subjectName) : undefined;
  const track = matched ? categoryTrack(matched.category) : null;
  return track ? { ...log, study_track: track } : log;
}

export async function GET(request: NextRequest) {
  const access = await requireMobileOwner(request);
  if ("error" in access) return access.error;
  try {
    const db = await getDb();
    const [routine, logs, tasks, subjects] = await Promise.all([
      db.collection("weekly_routine").find({}).sort({ sort_order: 1, day: 1, start_time: 1 }).toArray(),
      db.collection("study_logs").find({}).sort({ study_date: -1, createdAt: -1 }).toArray(),
      db.collection("study_tasks").find({}).sort({ due_date: 1, createdAt: -1 }).toArray(),
      db.collection("subjects").find({}).sort({ category: 1, name: 1 }).toArray(),
    ]);
    const serializedSubjects = subjects.map(serialize);
    return NextResponse.json({
      routine: routine.map(serialize),
      logs: logs.map(serialize).map((log) => withResolvedTrack(log, serializedSubjects)),
      tasks: tasks.map(serialize),
      subjects: serializedSubjects,
    });
  } catch (error) {
    console.error("Mobile owner bootstrap failed:", error);
    return NextResponse.json({ error: "লাইভ study data পাওয়া যাচ্ছে না।" }, { status: 503 });
  }
}
