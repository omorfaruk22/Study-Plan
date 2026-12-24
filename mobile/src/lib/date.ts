import type { RoutineItem, StudyLog } from "../types";

export const WEEKDAYS_BN = ["রবিবার", "সোমবার", "মঙ্গলবার", "বুধবার", "বৃহস্পতিবার", "শুক্রবার", "শনিবার"] as const;

const weekdayAliases: Record<string, string> = {
  "রবিবার": "রবিবার", "রবি": "রবিবার", sunday: "রবিবার", sun: "রবিবার",
  "সোমবার": "সোমবার", "সোম": "সোমবার", monday: "সোমবার", mon: "সোমবার",
  "মঙ্গলবার": "মঙ্গলবার", "মঙ্গল": "মঙ্গলবার", tuesday: "মঙ্গলবার", tue: "মঙ্গলবার", tues: "মঙ্গলবার",
  "বুধবার": "বুধবার", "বুধ": "বুধবার", wednesday: "বুধবার", wed: "বুধবার",
  "বৃহস্পতিবার": "বৃহস্পতিবার", "বৃহঃ": "বৃহস্পতিবার", "বৃহ": "বৃহস্পতিবার", thursday: "বৃহস্পতিবার", thu: "বৃহস্পতিবার", thur: "বৃহস্পতিবার", thurs: "বৃহস্পতিবার",
  "শুক্রবার": "শুক্রবার", "শুক্র": "শুক্রবার", friday: "শুক্রবার", fri: "শুক্রবার",
  "শনিবার": "শনিবার", "শনি": "শনিবার", saturday: "শনিবার", sat: "শনিবার",
};

function parts(date = new Date()) {
  const list = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Dhaka", year: "numeric", month: "2-digit", day: "2-digit",
  }).formatToParts(date);
  const find = (type: Intl.DateTimeFormatPartTypes) => list.find((part) => part.type === type)?.value || "";
  return { year: find("year"), month: find("month"), day: find("day") };
}

export function dhakaDateKey(date = new Date()) {
  const value = parts(date);
  return `${value.year}-${value.month}-${value.day}`;
}

export function dhakaWeekday(date = new Date()) {
  const english = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Dhaka", weekday: "long" }).format(date).toLowerCase();
  return weekdayAliases[english] || "রবিবার";
}

export function dhakaNowParts(date = new Date()) {
  const result = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Dhaka", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).formatToParts(date);
  const hour = Number(result.find((part) => part.type === "hour")?.value || 0);
  const minute = Number(result.find((part) => part.type === "minute")?.value || 0);
  return { hour, minute, minutes: hour * 60 + minute };
}

export function canonicalDay(value: string) {
  return weekdayAliases[value.trim().toLocaleLowerCase().replace(/\s+/g, "")] || null;
}

export function routineMatchesDay(scheduleDay: string, weekday: string) {
  const target = canonicalDay(weekday);
  if (!target) return false;
  const normalized = scheduleDay.trim().replace(/[–—]/g, "-").replace(/\s+/g, "");
  const lower = normalized.toLocaleLowerCase();
  if (["প্রতিদিন", "সবদিন", "everyday", "daily", "all"].includes(lower)) return true;
  const range = lower.split("-");
  if (range.length === 2) {
    const start = canonicalDay(range[0]);
    const end = canonicalDay(range[1]);
    if (start && end) {
      const targetIndex = WEEKDAYS_BN.indexOf(target as (typeof WEEKDAYS_BN)[number]);
      const startIndex = WEEKDAYS_BN.indexOf(start as (typeof WEEKDAYS_BN)[number]);
      const endIndex = WEEKDAYS_BN.indexOf(end as (typeof WEEKDAYS_BN)[number]);
      return startIndex <= endIndex ? targetIndex >= startIndex && targetIndex <= endIndex : targetIndex >= startIndex || targetIndex <= endIndex;
    }
  }
  return lower.split(/[,/|+&]/).some((day) => canonicalDay(day) === target);
}

export function minutesFromTime(value?: string | null) {
  if (!value) return null;
  const direct = value.trim().match(/^([01]\d|2[0-3]):([0-5]\d)$/);
  if (direct) return Number(direct[1]) * 60 + Number(direct[2]);
  const twelve = value.trim().match(/^(\d{1,2}):([0-5]\d)\s*(AM|PM|am|pm)$/);
  if (!twelve) return null;
  let hour = Number(twelve[1]);
  if (hour < 1 || hour > 12) return null;
  const isPm = twelve[3].toLowerCase() === "pm";
  if (isPm && hour !== 12) hour += 12;
  if (!isPm && hour === 12) hour = 0;
  return hour * 60 + Number(twelve[2]);
}

export function formatTime(value?: string | null) {
  const minutes = minutesFromTime(value);
  if (minutes === null) return value || "সময় উল্লেখ নেই";
  const hour = Math.floor(minutes / 60);
  const minute = minutes % 60;
  const label = hour >= 12 ? "PM" : "AM";
  const displayHour = hour % 12 || 12;
  return `${displayHour}:${String(minute).padStart(2, "0")} ${label}`;
}

export function formatMinutes(value: number) {
  const minutes = Math.max(0, Math.round(Number(value) || 0));
  if (minutes < 60) return `${minutes} মিনিট`;
  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;
  return remainder ? `${hours} ঘন্টা ${remainder} মিনিট` : `${hours} ঘন্টা`;
}

export function formatDate(value?: string | null, options: Intl.DateTimeFormatOptions = {}) {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return "তারিখ উল্লেখ নেই";
  const date = new Date(`${value}T12:00:00Z`);
  if (Number.isNaN(date.getTime())) return "তারিখ উল্লেখ নেই";
  return new Intl.DateTimeFormat("bn-BD", {
    timeZone: "Asia/Dhaka", day: "numeric", month: "short", year: "numeric", ...options,
  }).format(date);
}

export function todayRoutine(routine: RoutineItem[], now = new Date()) {
  const weekday = dhakaWeekday(now);
  return routine
    .filter((item) => routineMatchesDay(item.day || "", weekday))
    .sort((a, b) => (minutesFromTime(a.start_time) || 0) - (minutesFromTime(b.start_time) || 0));
}

export function nextRoutine(routine: RoutineItem[], now = new Date()) {
  const today = dhakaDateKey(now);
  const current = dhakaNowParts(now).minutes;

  // Never fall back to the first session after it has already finished. Look
  // ahead through the real saved weekly routine instead.
  for (let offset = 0; offset < 7; offset += 1) {
    const dateKey = addDaysToDateKey(today, offset);
    const weekday = weekdayForDateKey(dateKey);
    if (!weekday) continue;
    const candidates = routine
      .filter((item) => routineMatchesDay(item.day || "", weekday))
      .map((item) => ({ item, minutes: minutesFromTime(item.start_time) }))
      .filter((entry): entry is { item: RoutineItem; minutes: number } => entry.minutes !== null)
      .filter((entry) => offset > 0 || entry.minutes > current)
      .sort((first, second) => first.minutes - second.minutes || (Number(first.item.sort_order) || 0) - (Number(second.item.sort_order) || 0));
    if (candidates[0]) return candidates[0].item;
  }

  return null;
}

export function dueReviews(logs: StudyLog[], dateKey = dhakaDateKey()) {
  // The web workspace advances review_due_date after a review. Follow that
  // persisted field rather than infer completion from a separate date.
  return logs.filter((log) => Boolean(log.review_due_date) && log.review_due_date! <= dateKey);
}

export function isDone(status?: string | null) {
  return /^(completed|complete|done|finished|সম্পন্ন|জমা হয়েছে|জমা হয়েছে)$/i.test((status || "").trim());
}

export function isOpenTask(status?: string | null) {
  return !isDone(status) && !/^(cancelled|canceled|archived)$/i.test((status || "").trim());
}

export function weekdayForDateKey(dateKey: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) return null;
  const date = new Date(`${dateKey}T12:00:00Z`);
  if (Number.isNaN(date.getTime())) return null;
  return dhakaWeekday(date);
}

export function addDaysToDateKey(dateKey: string, days: number) {
  const date = new Date(`${dateKey}T12:00:00Z`);
  if (Number.isNaN(date.getTime()) || !Number.isFinite(days)) return dateKey;
  date.setUTCDate(date.getUTCDate() + Math.trunc(days));
  return date.toISOString().slice(0, 10);
}

export function mondayFromDhakaDate(dateKey = dhakaDateKey()) {
  const date = new Date(`${dateKey}T12:00:00Z`);
  const jsDay = date.getUTCDay();
  const mondayOffset = (jsDay + 6) % 7;
  date.setUTCDate(date.getUTCDate() - mondayOffset);
  return date.toISOString().slice(0, 10);
}

export function weekDates(dateKey = dhakaDateKey()) {
  const monday = new Date(`${mondayFromDhakaDate(dateKey)}T12:00:00Z`);
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(monday);
    date.setUTCDate(monday.getUTCDate() + index);
    return date.toISOString().slice(0, 10);
  });
}
