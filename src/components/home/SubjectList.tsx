import { BookOpen, Sparkles } from "lucide-react";
import type { Subject } from "@/lib/types";

type Props = { subjects: Subject[]; loading: boolean; dataUnavailable: boolean };

export default function SubjectList({ subjects, loading, dataUnavailable }: Props) {
  return <section id="subjects" className="journal-subject-card" aria-labelledby="public-subject-title"><header className="journal-section-heading"><div><p className="journal-section-kicker"><BookOpen size={15} /> Subject shelf</p><h2 id="public-subject-title">বিষয় তালিকা</h2><span>প্রকাশিত বিষয়গুলো এক নজরে।</span></div><span className="journal-count">{dataUnavailable ? "তথ্য নেই" : `${subjects.length}টি বিষয়`}</span></header>{loading ? <div className="journal-subject-loading">{Array.from({ length: 6 }, (_, index) => <i key={index} />)}</div> : subjects.length ? <div className="journal-subject-grid">{subjects.map((subject) => <article key={subject.id} className="journal-subject-item"><span className="journal-subject-icon"><BookOpen size={16} /></span><div><p>{subject.category}{subject.code ? ` · ${subject.code}` : ""}</p><h3>{subject.name}</h3></div></article>)}</div> : <div className="journal-subject-empty"><Sparkles size={22} /><strong>{dataUnavailable ? "লাইভ বিষয় তালিকা পাওয়া যাচ্ছে না" : "এখনও কোনো বিষয় যোগ করা হয়নি"}</strong><span>{dataUnavailable ? "সংযোগ ফিরলে সংরক্ষিত বিষয় দেখা যাবে।" : "বিষয় যোগ হলে এটি এখানে আসবে।"}</span></div>}</section>;
}
