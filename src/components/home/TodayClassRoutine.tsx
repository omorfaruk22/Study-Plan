"use client";

import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Clock3, GraduationCap } from "lucide-react";
import type { RoutineItem } from "@/lib/types";
import { formatTimeRange, getDhakaRoutineClock, routineMatchesDay, routineTimeToMinutes, WEEKDAYS } from "@/lib/routine-time";

type Props = { routine: RoutineItem[]; loading: boolean; dataUnavailable: boolean };
function inProgress(item: RoutineItem, minutes: number) { const start = routineTimeToMinutes(item.start_time); const end = routineTimeToMinutes(item.end_time); return start !== null && end !== null && start !== end && (start < end ? minutes >= start && minutes < end : minutes >= start || minutes < end); }
function sortItems(a: RoutineItem, b: RoutineItem) { const first = routineTimeToMinutes(a.start_time); const second = routineTimeToMinutes(b.start_time); if (first !== null && second !== null) return first - second; if (first !== null) return -1; if (second !== null) return 1; return (Number(a.sort_order) || 0) - (Number(b.sort_order) || 0); }

export default function TodayClassRoutine({ routine, loading, dataUnavailable }: Props) {
  const [clock, setClock] = useState(() => getDhakaRoutineClock());
  const [offset, setOffset] = useState(0);
  useEffect(() => { const update = () => setClock(getDhakaRoutineClock()); update(); const interval = window.setInterval(update, 30_000); return () => window.clearInterval(interval); }, []);
  useEffect(() => setOffset(0), [clock.day]);
  const index = WEEKDAYS.indexOf(clock.day);
  const selectedDay = WEEKDAYS[(index + offset + WEEKDAYS.length) % WEEKDAYS.length];
  const classes = useMemo(() => routine.filter((item) => item.category === "ক্লাস রুটিন" && routineMatchesDay(item.day, selectedDay)).sort(sortItems), [routine, selectedDay]);
  const shift = (amount: number) => setOffset((value) => (value + amount + WEEKDAYS.length) % WEEKDAYS.length);

  return <section className="journal-class-card" aria-label={`${selectedDay} এর ক্লাস রুটিন`}>
    <header className="journal-class-head"><div><p><GraduationCap size={15} /> Class desk</p><h2>{offset === 0 ? "আজকের ক্লাস" : "ক্লাসের দিন"}</h2><span className="text-xs text-slate-500">{selectedDay}</span></div><div className="flex gap-2"><button type="button" className="journal-day-step" aria-label="আগের দিনের ক্লাস" onClick={() => shift(-1)}><ChevronLeft size={18} /></button><button type="button" className="journal-day-step" aria-label="পরের দিনের ক্লাস" onClick={() => shift(1)}><ChevronRight size={18} /></button></div></header>
    {loading ? <div className="journal-class-loading"><i /><i /><i /></div> : classes.length ? <div className="journal-class-list">{classes.map((item) => { const active = offset === 0 && inProgress(item, clock.minutes); return <article key={item.id} className={`journal-class-row${active ? " is-active" : ""}`}><time>{formatTimeRange(item.start_time, item.end_time)}</time><div><h3>{item.title}</h3><p>{item.subject_name || item.category}</p></div>{active && <b>এখন</b>}</article>; })}</div> : <div className="journal-class-empty"><Clock3 size={22} /><p>{dataUnavailable ? "লাইভ ক্লাসের তথ্য পাওয়া যাচ্ছে না।" : `${selectedDay} কোনো ক্লাস নেই।`}</p></div>}
  </section>;
}
