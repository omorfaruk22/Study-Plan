import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import type { MobileSnapshot } from "../types";
import { dhakaDateKey, routineMatchesDay, weekdayForDateKey, minutesFromTime } from "./date";

const MAX_ROUTINE_REMINDERS = 300;
const ROUTINE_LOOKAHEAD_DAYS = 56;

Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false }),
});

function dateKeyAfter(dateKey: string, days: number) {
  const date = new Date(`${dateKey}T12:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

function dhakaDateAt(dateKey: string, minutes: number) {
  // Bangladesh is UTC+6 without daylight-saving transitions. Saved planner date
  // keys and routine times are interpreted as Asia/Dhaka rather than the phone's
  // current locale, even if the owner travels.
  const date = new Date(`${dateKey}T00:00:00.000Z`);
  date.setUTCHours(Math.floor(minutes / 60) - 6, minutes % 60, 0, 0);
  return date;
}

function reminderForRoutine(dateKey: string, startMinutes: number) {
  return new Date(dhakaDateAt(dateKey, startMinutes).getTime() - 15 * 60 * 1000);
}

async function ensurePermission() {
  const settings = await Notifications.getPermissionsAsync();
  if (settings.granted || settings.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL) return true;
  const requested = await Notifications.requestPermissionsAsync();
  return requested.granted;
}

async function createAndroidChannel() {
  if (Platform.OS !== "android") return;
  await Notifications.setNotificationChannelAsync("study-reminders", {
    name: "Study reminders",
    importance: Notifications.AndroidImportance.HIGH,
    vibrationPattern: [0, 180, 120, 180],
    lightColor: "#00E676",
    sound: "default",
  });
}

function nextDhakaEightAm(now = new Date()) {
  const today = dhakaDateKey(now);
  const todayEight = dhakaDateAt(today, 8 * 60);
  return todayEight.getTime() > now.getTime() + 60_000 ? todayEight : dhakaDateAt(dateKeyAfter(today, 1), 8 * 60);
}

/**
 * Called only after a successful live sync. It replaces this app's reminders
 * with a bounded future window derived entirely from persisted routine/review
 * data—there is no sample timetable and no offline write queue.
 */
export async function scheduleStudyReminders(snapshot: MobileSnapshot) {
  if (!(await ensurePermission())) return { enabled: false, scheduled: 0 };
  await createAndroidChannel();
  await cancelStudyReminders();

  const now = new Date();
  const today = dhakaDateKey(now);
  const reviewDates = new Set(snapshot.logs
    .filter((log) => Boolean(log.review_due_date))
    .map((log) => log.review_due_date!)
    .filter((date) => date >= today));
  const overdueReview = snapshot.logs.some((log) => Boolean(log.review_due_date) && log.review_due_date! < today);
  const reviewTriggers = [...reviewDates]
    .map((date) => dhakaDateAt(date, 8 * 60))
    .filter((date) => date.getTime() > now.getTime() + 60_000);
  if (overdueReview) reviewTriggers.push(nextDhakaEightAm(now));

  for (const triggerAt of reviewTriggers.slice(0, 90)) {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: "রিভিউ স্মরণিকা",
        body: "আজকের review-due পড়াগুলো দেখে নিন।",
        data: { kind: "omor-faruk-review" },
        sound: "default",
      },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: triggerAt, channelId: "study-reminders" },
    });
  }

  let routineCount = 0;
  for (let offset = 0; offset <= ROUTINE_LOOKAHEAD_DAYS && routineCount < MAX_ROUTINE_REMINDERS; offset += 1) {
    const dateKey = dateKeyAfter(today, offset);
    const weekday = weekdayForDateKey(dateKey);
    if (!weekday) continue;
    for (const item of snapshot.routine) {
      if (routineCount >= MAX_ROUTINE_REMINDERS || !routineMatchesDay(item.day, weekday)) continue;
      const start = minutesFromTime(item.start_time);
      if (start === null) continue;
      const triggerAt = reminderForRoutine(dateKey, start);
      if (triggerAt.getTime() <= now.getTime() + 60_000) continue;
      await Notifications.scheduleNotificationAsync({
        content: {
          title: "পড়ার সময় আসছে",
          body: `১৫ মিনিট পর ${item.title || "নির্ধারিত রুটিন"} শুরু হবে।`,
          data: { kind: "omor-faruk-routine", routineId: item.id, date: dateKey },
          sound: "default",
        },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: triggerAt, channelId: "study-reminders" },
      });
      routineCount += 1;
    }
  }
  return { enabled: true, scheduled: routineCount + Math.min(90, reviewTriggers.length) };
}

export async function cancelStudyReminders() {
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  await Promise.all(scheduled
    .filter((item) => String(item.content.data?.kind || "").startsWith("omor-faruk-"))
    .map((item) => Notifications.cancelScheduledNotificationAsync(item.identifier)));
}

export async function notificationPermissionStatus() {
  const settings = await Notifications.getPermissionsAsync();
  return settings.granted;
}
