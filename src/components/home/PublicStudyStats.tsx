"use client";

import { useEffect, useState } from "react";
import { BookOpen, CalendarDays, Clock3, GraduationCap, LibraryBig, type LucideIcon } from "lucide-react";
import type { PublicStudyStats as StudyStats } from "@/lib/types";

type PublicStudyStatsProps = { stats: StudyStats; subjectCount: number; routineCount: number; loading: boolean; dataUnavailable: boolean };
type Metric = { label: string; detail: string; value: number; minutes?: boolean; icon: LucideIcon };

function formatDuration(totalMinutes: number) {
  const minutes = Math.max(0, Math.round(totalMinutes));
  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;
  return hours ? `${hours} ঘণ্টা${remainder ? ` ${remainder} মিনিট` : ""}` : `${remainder} মিনিট`;
}

function useAnimatedValue(target: number, enabled: boolean) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (!enabled) { setValue(0); return; }
    const startedAt = performance.now();
    const duration = Math.min(850, 320 + Math.sqrt(Math.max(0, target) + 1) * 35);
    let frame = 0;
    const tick = (now: number) => {
      const progress = Math.min(1, (now - startedAt) / duration);
      setValue(Math.round(Math.max(0, target) * (1 - Math.pow(1 - progress, 3))));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [enabled, target]);
  return value;
}

function MetricValue({ value, minutes, loading, unavailable }: { value: number; minutes?: boolean; loading: boolean; unavailable: boolean }) {
  const animated = useAnimatedValue(value, !loading && !unavailable);
  if (loading) return <i className="journal-stat-skeleton" aria-label="Loading live data" />;
  if (unavailable) return <>—</>;
  return <>{minutes ? formatDuration(animated) : animated.toLocaleString("bn-BD")}</>;
}

export default function PublicStudyStats({ stats, subjectCount, routineCount, loading, dataUnavailable }: PublicStudyStatsProps) {
  const duetMinutes = stats.duet_department_minutes + stats.duet_non_department_minutes;
  const totalMinutes = Number.isFinite(stats.total_minutes) ? Math.max(0, stats.total_minutes) : stats.academic_minutes + duetMinutes;
  const metrics: Metric[] = [
    { label: "বিষয়", detail: "প্রকাশিত তালিকা", value: subjectCount, icon: BookOpen },
    { label: "রুটিন আইটেম", detail: "সেভ করা সময়সূচি", value: routineCount, icon: CalendarDays },
    { label: "Academic পড়া", detail: "সেভ করা সময়", value: stats.academic_minutes, minutes: true, icon: LibraryBig },
    { label: "DUET পড়া", detail: "দুই track মিলিয়ে", value: duetMinutes, minutes: true, icon: GraduationCap },
    { label: "মোট পড়া", detail: "সব session", value: totalMinutes, minutes: true, icon: Clock3 },
  ];

  return <section aria-label="লাইভ পড়াশোনার সারসংক্ষেপ" className="journal-stat-strip">{metrics.map(({ label, detail, value, minutes, icon: Icon }) => (
    <article key={label} className="journal-stat"><span className="journal-stat-icon"><Icon size={17} /></span><strong className="journal-stat-value"><MetricValue value={value} minutes={minutes} loading={loading} unavailable={dataUnavailable} /></strong><span className="journal-stat-label">{label}</span><small className="journal-stat-detail">{dataUnavailable ? "Live data পাওয়া যাচ্ছে না" : detail}</small></article>
  ))}</section>;
}
