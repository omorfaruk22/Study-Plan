"use client";

import { useEffect, useMemo, useState } from "react";
import { CalendarDays, Check, Eye } from "lucide-react";
import type { RoutineItem, Subject } from "@/lib/types";
import { formatTimeRange, getDhakaRoutineClock, routineMatchesDay, routineTimeToMinutes, WEEKDAYS } from "@/lib/routine-time";

type Props = { routine: RoutineItem[]; subjects: Subject[]; loading: boolean; dataUnavailable: boolean };
type RoutineFilter = "today" | "all" | (typeof WEEKDAYS)[number];
const shortDays = ["রবি", "সোম", "মঙ্গল", "বুধ", "বৃহঃ", "শুক্র", "শনি"];
function dayOrder(day: string) { if (day.includes("রবিবার") && day.includes("বৃহস্পতিবার")) return -1; const index = WEEKDAYS.findIndex((item) => day.includes(item)); return index < 0 ? WEEKDAYS.length : index; }
function sortItems(a: RoutineItem, b: RoutineItem) { const first = routineTimeToMinutes(a.start_time); const second = routineTimeToMinutes(b.start_time); if (first !== null && second !== null) return first - second; if (first !== null) return -1; if (second !== null) return 1; return (Number(a.sort_order) || 0) - (Number(b.sort_order) || 0); }

export default function PublicRoutine({ routine, subjects, loading, dataUnavailable }: Props) {
  const [clock, setClock] = useState(() => getDhakaRoutineClock());
  const [selected, setSelected] = useState<RoutineFilter>("today");
  useEffect(() => { const update = () => setClock(getDhakaRoutineClock()); update(); const interval = window.setInterval(update, 30_000); return () => window.clearInterval(interval); }, []);
  const active = useMemo(() => routine.filter((item) => routineMatchesDay(item.day, clock.day)).sort(sortItems).find((item) => { const start = routineTimeToMinutes(item.start_time); const end = routineTimeToMinutes(item.end_time); return start !== null && end !== null && start !== end && (start < end ? clock.minutes >= start && clock.minutes < end : clock.minutes >= start || clock.minutes < end); }), [clock, routine]);
  const visible = useMemo(() => routine.filter((item) => selected === "all" || routineMatchesDay(item.day, selected === "today" ? clock.day : selected)).sort((a, b) => { if (selected === "all") { const difference = dayOrder(a.day) - dayOrder(b.day); if (difference) return difference; } return sortItems(a, b); }), [clock.day, routine, selected]);
  const filters: { id: RoutineFilter; label: string }[] = [{ id: "today", label: `আজ · ${clock.day}` }, { id: "all", label: "সব দিন" }, ...WEEKDAYS.map((day, index) => ({ id: day, label: shortDays[index] }))];
  const subjectName = (item: RoutineItem) => item.subject_name?.trim() || subjects.find((subject) => subject.id === item.subject_id)?.name || "";

  return <section id="routine" className="journal-routine-section" aria-labelledby="public-routine-title"><header className="journal-section-heading"><div><p className="journal-section-kicker"><CalendarDays size={15} /> Weekly planner</p><h2 id="public-routine-title">সাপ্তাহিক রুটিন</h2><span>দিন নির্বাচন করে প্রকাশিত সময়সূচি দেখুন।</span></div><span className="journal-count"><Eye size={13} /> শুধু দেখা যাবে</span></header><div className="journal-routine-card"><div className="journal-routine-tabs" role="group" aria-label="রুটিনের দিন বেছে নিন">{filters.map((item) => <button key={item.id} type="button" onClick={() => setSelected(item.id)} className={selected === item.id ? "is-active" : ""} aria-pressed={selected === item.id}>{item.label}</button>)}</div>{loading ? <div className="journal-routine-grid">{Array.from({ length: 4 }, (_, index) => <i key={index} className="journal-routine-skeleton" />)}</div> : visible.length ? <div className="journal-routine-grid">{visible.map((item) => { const isActive = selected === "today" && item.id === active?.id; return <article key={item.id} className={`journal-routine-item${isActive ? " is-active" : ""}`}><time>{formatTimeRange(item.start_time, item.end_time)}</time>{selected === "all" && <span className="journal-routine-day">{item.day}</span>}<h3>{item.title}</h3><p>{item.category}{subjectName(item) ? ` · ${subjectName(item)}` : ""}</p>{isActive && <b><Check size={11} /> এখন চলছে</b>}</article>; })}</div> : <div className="journal-routine-empty"><CalendarDays size={25} /><strong>{dataUnavailable ? "লাইভ রুটিন এখন পাওয়া যাচ্ছে না" : "এই দিনের জন্য কোনো রুটিন প্রকাশিত হয়নি"}</strong><span>{dataUnavailable ? "সংযোগ ফিরলে কেবল সংরক্ষিত রুটিনই দেখা যাবে।" : "উপরের দিনগুলো থেকে অন্য একটি দিন বেছে নিন।"}</span></div>}<footer className="journal-routine-footer"><span>{selected === "today" ? `${clock.day} · আজকের রুটিন` : selected === "all" ? "সকল প্রকাশিত দিন" : selected}</span><strong>{loading ? "লোড হচ্ছে" : dataUnavailable ? "তথ্য নেই" : `${visible.length}টি item`}</strong></footer></div></section>;
}
