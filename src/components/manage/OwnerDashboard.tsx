"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, type CSSProperties } from "react";
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  GraduationCap,
  NotebookPen,
  Sparkles,
  Target,
} from "lucide-react";
import PlannerSettingsPanel from "@/components/manage/PlannerSettingsPanel";
import { formatMinutes, subjectLabel } from "@/components/manage/analytics/chart-utils";
import {
  addDaysToDateKey,
  formatTimeRange,
  getDhakaDateKey,
  getDhakaRoutineClock,
  getDhakaWeekdayForDateKey,
  routineMatchesDay,
  routineTimeToMinutes,
  type DhakaRoutineClock,
} from "@/lib/routine-time";
import { resolveStudyTrack } from "@/lib/study-track";
import type { RoutineItem, StudyLog, StudyTask, Subject } from "@/lib/types";

type OwnerDashboardProps = {
  routine: RoutineItem[];
  logs: StudyLog[];
  tasks: StudyTask[];
  subjects: Subject[];
  selectedDate: string;
  busy: boolean;
  onRestored: () => Promise<void>;
  onReviewed: (log: StudyLog, today: string, nextReview: string) => Promise<boolean>;
  onCompleteTask: (task: StudyTask) => Promise<boolean>;
};

type TaskFilter = "today" | "upcoming" | "all";
type UpcomingItem = RoutineItem & { dateKey: string; dayOffset: number };

const quotes = [
  "ছোট ছোট নিয়মিত অগ্রগতি—একদিন বড় পরিবর্তনে রূপ নেয়।",
  "আজকের মনোযোগই আগামীকালের আত্মবিশ্বাস।",
  "পরিকল্পনা পথ দেখায়, অভ্যাস পথ তৈরি করে।",
  "সঠিক দিকের ধীর পদক্ষেপও থেমে থাকার চেয়ে শক্তিশালী।",
];

function isTaskDone(task: StudyTask) {
  return task.status === "সম্পন্ন" || task.status === "জমা হয়েছে";
}

function dateFromKey(value: string) {
  return new Date(`${value}T12:00:00Z`);
}

function dateDifference(from: string, to: string) {
  return Math.round((dateFromKey(to).getTime() - dateFromKey(from).getTime()) / 86_400_000);
}

function dateLabel(value: string, options: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric" }) {
  if (!value) return "তারিখ বেছে নিন";
  return new Intl.DateTimeFormat("bn-BD", { ...options, timeZone: "UTC" }).format(dateFromKey(value));
}

function sortRoutineItems(first: RoutineItem, second: RoutineItem) {
  const firstStart = routineTimeToMinutes(first.start_time);
  const secondStart = routineTimeToMinutes(second.start_time);
  if (firstStart !== null && secondStart !== null) return firstStart - secondStart;
  if (firstStart !== null) return -1;
  if (secondStart !== null) return 1;
  return (Number(first.sort_order) || 0) - (Number(second.sort_order) || 0);
}

function getRoutineForDate(routine: RoutineItem[], dateKey: string) {
  const day = getDhakaWeekdayForDateKey(dateKey);
  if (!day) return [];
  return routine.filter((item) => routineMatchesDay(item.day, day)).sort(sortRoutineItems);
}

function getUpcomingRoutine(routine: RoutineItem[], clock: DhakaRoutineClock | null, today: string) {
  if (!clock || !today) return [] as UpcomingItem[];
  const occurrences: UpcomingItem[] = [];
  for (let offset = 0; offset < 7; offset += 1) {
    const dateKey = addDaysToDateKey(today, offset);
    const day = getDhakaWeekdayForDateKey(dateKey);
    if (!day) continue;
    for (const item of routine) {
      const start = routineTimeToMinutes(item.start_time);
      if (!routineMatchesDay(item.day, day)) continue;
      if (offset === 0 && start !== null && start <= clock.minutes) continue;
      occurrences.push({ ...item, dateKey, dayOffset: offset });
    }
  }
  return occurrences.sort((first, second) => first.dayOffset - second.dayOffset || sortRoutineItems(first, second)).slice(0, 4);
}

function ProgressRing({ percent }: { percent: number | null }) {
  const normalized = percent === null ? 0 : Math.min(100, Math.max(0, percent));
  return <div className="atlas-progress-ring" style={{ "--progress": `${normalized * 3.6}deg` } as CSSProperties} aria-label={percent === null ? "কোনো task progress নেই" : `${Math.round(normalized)}% কাজ সম্পন্ন`}><strong>{percent === null ? "—" : Math.round(normalized)}<small>{percent === null ? "" : "%"}</small></strong><span>{percent === null ? "No tasks" : "complete"}</span></div>;
}

function taskTone(task: StudyTask, today: string) {
  if (isTaskDone(task)) return "done";
  if (!task.due_date) return "open";
  const days = dateDifference(today, task.due_date);
  return days < 0 ? "late" : days === 0 ? "today" : days <= 2 ? "soon" : "open";
}

function taskDateLabel(task: StudyTask, today: string) {
  if (isTaskDone(task)) return "Done";
  if (!task.due_date) return "No date";
  const days = dateDifference(today, task.due_date);
  return days < 0 ? `${Math.abs(days)}d late` : days === 0 ? "Today" : days === 1 ? "Tomorrow" : `${days} days`;
}

export default function OwnerDashboard({ routine, logs, tasks, subjects, selectedDate, busy, onRestored, onReviewed, onCompleteTask }: OwnerDashboardProps) {
  const [clock, setClock] = useState<DhakaRoutineClock | null>(null);
  const [today, setToday] = useState("");
  const [taskFilter, setTaskFilter] = useState<TaskFilter>("today");

  useEffect(() => {
    const update = () => {
      const now = new Date();
      setClock(getDhakaRoutineClock(now));
      setToday(getDhakaDateKey(now));
    };
    update();
    const interval = window.setInterval(update, 30_000);
    return () => window.clearInterval(interval);
  }, []);

  const savedTotals = useMemo(() => {
    const totals = { academic: 0, duet: 0, total: 0 };
    logs.forEach((log) => {
      const minutes = Math.max(0, Number(log.actual_minutes) || 0);
      totals.total += minutes;
      const track = resolveStudyTrack(log, subjects);
      if (track === "academic") totals.academic += minutes;
      else totals.duet += minutes;
    });
    return totals;
  }, [logs, subjects]);

  const selectedRoutine = useMemo(() => getRoutineForDate(routine, selectedDate), [routine, selectedDate]);
  const completedSelectedTasks = useMemo(() => tasks.filter((task) => task.due_date === selectedDate && isTaskDone(task)).length, [selectedDate, tasks]);
  const selectedTasks = useMemo(() => tasks.filter((task) => task.due_date === selectedDate), [selectedDate, tasks]);
  // Routine entries have no completion field in the saved schema, so progress
  // is calculated only from actual task records instead of inventing status.
  const selectedPlanTotal = selectedTasks.length;
  const selectedPlanDone = completedSelectedTasks;
  const selectedPlanPercent = selectedPlanTotal ? Math.round((selectedPlanDone / selectedPlanTotal) * 100) : null;
  const todayMinutes = useMemo(() => logs.filter((log) => log.study_date === today).reduce((sum, log) => sum + Math.max(0, Number(log.actual_minutes) || 0), 0), [logs, today]);
  const weekStats = useMemo(() => {
    if (!today) return { minutes: 0, sessions: 0, days: [] as { date: string; minutes: number }[] };
    const days = Array.from({ length: 7 }, (_, index) => addDaysToDateKey(today, index - 6));
    const map = new Map(days.map((date) => [date, 0]));
    logs.forEach((log) => { if (map.has(log.study_date)) map.set(log.study_date, (map.get(log.study_date) || 0) + Math.max(0, Number(log.actual_minutes) || 0)); });
    return { minutes: [...map.values()].reduce((sum, value) => sum + value, 0), sessions: logs.filter((log) => map.has(log.study_date)).length, days: [...map.entries()].map(([date, minutes]) => ({ date, minutes })) };
  }, [logs, today]);
  const queue = useMemo(() => tasks.filter((task) => {
    if (isTaskDone(task)) return false;
    if (taskFilter === "all") return true;
    if (!task.due_date) return taskFilter === "today";
    const days = today ? dateDifference(today, task.due_date) : 0;
    return taskFilter === "today" ? days <= 0 : days >= 1;
  }).sort((first, second) => (first.due_date || "9999-12-31").localeCompare(second.due_date || "9999-12-31")).slice(0, 5), [taskFilter, tasks, today]);
  const upcoming = useMemo(() => getUpcomingRoutine(routine, clock, today), [clock, routine, today]);
  const currentRoutine = useMemo(() => {
    if (!clock) return null;
    return routine.filter((item) => routineMatchesDay(item.day, clock.day)).sort(sortRoutineItems).find((item) => {
      const start = routineTimeToMinutes(item.start_time); const end = routineTimeToMinutes(item.end_time);
      return start !== null && end !== null && start !== end && (start < end ? clock.minutes >= start && clock.minutes < end : clock.minutes >= start || clock.minutes < end);
    }) || null;
  }, [clock, routine]);
  const recentLogs = useMemo(() => logs.slice().sort((first, second) => `${second.study_date}-${second.id}`.localeCompare(`${first.study_date}-${first.id}`)).slice(0, 4), [logs]);
  const topSubjects = useMemo(() => {
    const totals = new Map<string, number>();
    logs.forEach((log) => { const minutes = Math.max(0, Number(log.actual_minutes) || 0); if (minutes) { const name = subjectLabel(subjects, log.subject_id, log.subject_name); totals.set(name, (totals.get(name) || 0) + minutes); } });
    return [...totals.entries()].map(([label, minutes]) => ({ label, minutes })).sort((a, b) => b.minutes - a.minutes || a.label.localeCompare(b.label)).slice(0, 3);
  }, [logs, subjects]);
  const quote = quotes[(dateFromKey(selectedDate || today || "2000-01-01").getUTCDate() + logs.length) % quotes.length];
  const deskSnapshots = [
    {
      label: "নির্বাচিত দিনের কাজ",
      value: selectedPlanTotal ? `${selectedPlanDone}/${selectedPlanTotal}` : "কোনো task নেই",
      detail: selectedPlanTotal ? "সম্পন্ন / মোট সেভ করা task" : "এই দিনের জন্য task পাওয়া যায়নি",
      href: "/manage/tasks",
      tone: "green",
    },
    {
      label: "আজকের focused time",
      value: formatMinutes(todayMinutes),
      detail: "আজ সেভ হওয়া বাস্তব সময়",
      href: "/manage/academic",
      tone: "lime",
    },
    {
      label: "এই সপ্তাহের sessions",
      value: `${weekStats.sessions}টি session`,
      detail: `${formatMinutes(weekStats.minutes)} সেভ করা সময়`,
      href: "/manage/progress",
      tone: "orange",
    },
  ];

  return <div className="atlas-dashboard">
    <section className="atlas-welcome" aria-labelledby="atlas-welcome-title">
      <div><p className="atlas-eyebrow"><Sparkles size={15} /> {clock?.day || "সময় লোড হচ্ছে"} · Dhaka</p><h1 id="atlas-welcome-title">আবার শুরু করা যাক।</h1><p>{dateLabel(selectedDate)} · তোমার বাস্তব study plan এখানেই গুছানো আছে।</p></div>
      <div className="atlas-welcome-quote"><span>“</span><blockquote>{quote}</blockquote><small>— StudyPlan</small></div>
    </section>

    <section className="atlas-overview" aria-label="Selected day overview">
      <article className="atlas-overview-progress"><header><div><p>Selected day</p><h2>আজকের অগ্রগতি</h2></div><Link href="/manage/progress">Details <ArrowRight size={14} /></Link></header><div className="atlas-overview-progress-content"><ProgressRing percent={selectedPlanPercent} /><div><strong>{selectedPlanDone} <small>/ {selectedPlanTotal} item complete</small></strong><p>{selectedPlanTotal ? `${selectedPlanPercent}% কাজ শেষ হয়েছে` : "এই দিনের জন্য এখনো কোনো item নেই"}</p><div className="atlas-mini-bars"><span style={{ width: `${Math.min(100, selectedPlanPercent || 0)}%` }} /></div></div></div></article>
      <article className="atlas-overview-card atlas-overview-focus"><span><Target size={18} /></span><p>এখন ফোকাস</p><h2>{currentRoutine?.title || upcoming[0]?.title || "একটি লক্ষ্য বেছে নাও"}</h2><small>{currentRoutine ? `${formatTimeRange(currentRoutine.start_time, currentRoutine.end_time)} · চলছে এখন` : upcoming[0] ? `${dateLabel(upcoming[0].dateKey, { day: "numeric", month: "short" })} · ${formatTimeRange(upcoming[0].start_time, upcoming[0].end_time)}` : "রুটিন বা কাজ থেকে শুরু করা যায়"}</small><Link href={currentRoutine || upcoming[0] ? "/manage/routine" : "/manage/tasks"}>Open focus <ChevronRight size={15} /></Link></article>
      <article className="atlas-overview-card atlas-overview-streak"><span><CalendarDays size={18} /></span><p>এই সপ্তাহ</p><h2>{weekStats.sessions}<small>টি study session</small></h2><div className="atlas-week-dots">{weekStats.days.map((day) => <i key={day.date} className={day.minutes ? "is-filled" : ""} title={`${day.date}: ${formatMinutes(day.minutes)}`} />)}</div><small>{formatMinutes(weekStats.minutes)} logged</small></article>
    </section>

    <section className="atlas-dashboard-grid">
      <article className="atlas-panel atlas-tasks-panel"><header className="atlas-panel-head"><div><p className="atlas-eyebrow">Task desk</p><h2>খোলা কাজ</h2></div><Link href="/manage/tasks">সব কাজ <ArrowRight size={15} /></Link></header><div className="atlas-task-tabs" role="group" aria-label="Task filter"><button type="button" onClick={() => setTaskFilter("today")} className={taskFilter === "today" ? "is-active" : ""}>আজ</button><button type="button" onClick={() => setTaskFilter("upcoming")} className={taskFilter === "upcoming" ? "is-active" : ""}>পরেরগুলো</button><button type="button" onClick={() => setTaskFilter("all")} className={taskFilter === "all" ? "is-active" : ""}>সব খোলা</button></div>{queue.length ? <div className="atlas-task-list">{queue.map((task) => <article key={task.id} className="atlas-task-row"><button type="button" disabled={busy} className={`atlas-task-check ${taskTone(task, today)}`} onClick={() => void onCompleteTask(task)} aria-label={`${task.title} সম্পন্ন হিসেবে চিহ্নিত করুন`}><CheckCircle2 size={15} /></button><Link href="/manage/tasks"><strong>{task.title}</strong><small>{task.subject_name || task.task_type}</small></Link><b className={`atlas-task-date ${taskTone(task, today)}`}>{taskDateLabel(task, today)}</b></article>)}</div> : <div className="atlas-panel-empty"><CheckCircle2 size={25} /><strong>{taskFilter === "today" ? "আজ আর কোনো খোলা কাজ নেই" : "এই তালিকাটি খালি"}</strong><span>নতুন কাজ যোগ করতে Tasks desk-এ যান।</span></div>}</article>
      <article className="atlas-panel atlas-routine-panel"><header className="atlas-panel-head"><div><p className="atlas-eyebrow">Routine lane</p><h2>নির্বাচিত দিনের সেশন</h2></div><Link href="/manage/routine">রুটিন <ArrowRight size={15} /></Link></header>{selectedRoutine.length ? <div className="atlas-session-list">{selectedRoutine.slice(0, 5).map((item) => { const current = currentRoutine?.id === item.id; return <Link href="/manage/routine" key={item.id} className={`atlas-session-row${current ? " is-current" : ""}`}><time>{formatTimeRange(item.start_time, item.end_time)}</time><div><strong>{item.title}</strong><small>{item.subject_name || item.category}</small></div>{current && <b>Now</b>}</Link>; })}</div> : <div className="atlas-panel-empty"><CalendarDays size={25} /><strong>এই দিনের কোনো session নেই</strong><span>রুটিন যোগ করলে তা এখানে দেখা যাবে।</span></div>}</article>
    </section>

    <section className="atlas-lower-grid">
      <article className="atlas-panel atlas-goals-panel"><header className="atlas-panel-head"><div><p className="atlas-eyebrow">Quiet momentum</p><h2>বাস্তব হিসাব</h2></div><Link href="/manage/progress">Progress <ArrowRight size={15} /></Link></header><div className="atlas-goal-list">{deskSnapshots.map((item) => <Link key={item.label} href={item.href} className="atlas-goal"><div><strong>{item.label}</strong><span>{item.value}</span></div><p>{item.detail}</p><i className={item.tone} /></Link>)}</div></article>
      <article className="atlas-panel atlas-recent-panel"><header className="atlas-panel-head"><div><p className="atlas-eyebrow">Study archive</p><h2>সাম্প্রতিক পড়া</h2></div><Link href="/manage/notes">সব নোট <ArrowRight size={15} /></Link></header>{recentLogs.length ? <div className="atlas-recent-list">{recentLogs.map((log) => { const track = resolveStudyTrack(log, subjects); return <Link href="/manage/notes" key={log.id} className="atlas-recent-row"><span className={track === "academic" ? "academic" : "duet"}>{track === "academic" ? <BookOpen size={15} /> : <GraduationCap size={15} />}</span><div><strong>{log.topic}</strong><small>{subjectLabel(subjects, log.subject_id, log.subject_name)} · {formatMinutes(log.actual_minutes)}</small></div><time>{dateLabel(log.study_date, { day: "numeric", month: "short" })}</time></Link>; })}</div> : <div className="atlas-panel-empty"><NotebookPen size={25} /><strong>এখনও কোনো study log নেই</strong><span>একটি session save করলে archive এখানে দেখা যাবে।</span></div>}</article>
      <article className="atlas-panel atlas-subjects-panel"><header className="atlas-panel-head"><div><p className="atlas-eyebrow">Real time logged</p><h2>বিষয় অনুযায়ী</h2></div><Link href="/manage/analytics">Insights <ArrowRight size={15} /></Link></header>{topSubjects.length ? <div className="atlas-subject-list">{topSubjects.map((subject) => <Link href="/manage/analytics" key={subject.label} className="atlas-subject-line"><span><BookOpen size={15} /></span><div><strong>{subject.label}</strong><small>Saved actual time</small></div><b>{formatMinutes(subject.minutes)}</b></Link>)}</div> : <div className="atlas-panel-empty"><BookOpen size={25} /><strong>কোনো subject data নেই</strong><span>পড়ার session save হলে হিসাব দেখা যাবে।</span></div>}</article>
    </section>

    <PlannerSettingsPanel id="planner-settings" logs={logs} busy={busy} onRestored={onRestored} onReviewed={onReviewed} />
  </div>;
}
