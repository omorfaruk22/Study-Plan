"use client";

import { useEffect, useMemo, useState } from "react";
import { CalendarClock, Clock3, Sparkles } from "lucide-react";
import type { RoutineItem, Subject } from "@/lib/types";
import { formatTimeRange, getDhakaRoutineClock, routineMatchesDay, routineTimeToMinutes, type DhakaRoutineClock } from "@/lib/routine-time";

type Props = { routine: RoutineItem[]; subjects: Subject[]; loading: boolean; dataUnavailable: boolean };

function sortRoutineItems(first: RoutineItem, second: RoutineItem) {
  const a = routineTimeToMinutes(first.start_time); const b = routineTimeToMinutes(second.start_time);
  if (a !== null && b !== null) return a - b;
  if (a !== null) return -1;
  if (b !== null) return 1;
  return (Number(first.sort_order) || 0) - (Number(second.sort_order) || 0);
}

export default function StudyFocusCards({ routine, subjects, loading, dataUnavailable }: Props) {
  const [clock, setClock] = useState<DhakaRoutineClock | null>(null);
  useEffect(() => { const update = () => setClock(getDhakaRoutineClock()); update(); const interval = window.setInterval(update, 30_000); return () => window.clearInterval(interval); }, []);
  const todayAll = useMemo(() => !clock ? [] : routine.filter((item) => routineMatchesDay(item.day, clock.day)).sort(sortRoutineItems), [clock, routine]);
  const todayItems = todayAll.slice(0, 3);
  const subjectName = (item: RoutineItem) => item.subject_name?.trim() || subjects.find((subject) => subject.id === item.subject_id)?.name || "";

  return (
    <section className="journal-focus" aria-labelledby="live-focus-title">
      <header className="journal-focus-header">
        <div><p className="journal-section-kicker"><Sparkles size={14} /> আজকের রেখাচিত্র</p><h2 id="live-focus-title">আজ কোন পড়াগুলো সামনে?</h2><span>{clock ? `${clock.day} · Dhaka সময়` : "সময় যাচাই হচ্ছে…"}</span></div>
        <span className="journal-count"><CalendarClock size={14} /> {loading ? "লোড হচ্ছে" : dataUnavailable ? "তথ্য নেই" : `${todayAll.length}টি রুটিন`}</span>
      </header>
      {loading ? <div className="journal-focus-list">{Array.from({ length: 3 }, (_, index) => <i key={index} className="journal-focus-skeleton" />)}</div> : todayItems.length ? <div className="journal-focus-list">{todayItems.map((item) => <article key={item.id} className="journal-focus-card"><span className="journal-focus-icon"><Clock3 size={18} /></span><div><time>{formatTimeRange(item.start_time, item.end_time)}</time><h3>{item.title}</h3><p>{item.category}{subjectName(item) ? ` · ${subjectName(item)}` : ""}</p></div></article>)}</div> : <div className="journal-focus-empty"><CalendarClock size={24} /><strong>{dataUnavailable ? "লাইভ রুটিন পাওয়া যাচ্ছে না" : "আজকের জন্য কোনো রুটিন নেই"}</strong><span>{dataUnavailable ? "সংযোগ ফিরলে বাস্তব data-ই এখানে দেখা যাবে।" : "নিচের সাপ্তাহিক রুটিন থেকে অন্য দিন বেছে দেখুন।"}</span></div>}
      <aside className="journal-focus-note"><span><Sparkles size={13} /> ছোট একটি মনে রাখা</span><h3>পরিকল্পনা ছোট রাখো, ধারাবাহিকতা বড় রাখো।</h3><p>আজকের সবকিছু একসাথে শেষ করতে হবে না—পরের একটি session-এ মন দাও।</p></aside>
    </section>
  );
}
