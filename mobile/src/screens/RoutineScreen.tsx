import { useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { RecordModal } from "../components/RecordModal";
import { ScreenFrame } from "../components/ScreenFrame";
import { Button, EmptyState, Panel, SectionTitle, StatusPill } from "../components/Ui";
import { Icon } from "../components/Icon";
import { usePlanner } from "../PlannerContext";
import { colors, radii } from "../theme";
import { dhakaDateKey, formatDate, formatTime, routineMatchesDay, todayRoutine, weekdayForDateKey, weekDates } from "../lib/date";
import type { RoutineItem } from "../types";

function dayParts(key: string) {
  const date = new Date(`${key}T12:00:00Z`);
  return { weekday: new Intl.DateTimeFormat("bn-BD", { timeZone: "Asia/Dhaka", weekday: "short" }).format(date), date: new Intl.DateTimeFormat("bn-BD", { timeZone: "Asia/Dhaka", day: "numeric" }).format(date) };
}

export function RoutineScreen() {
  const { snapshot, online } = usePlanner();
  const [selectedDate, setSelectedDate] = useState(dhakaDateKey());
  const [editing, setEditing] = useState<RoutineItem | null>(null);
  const [adding, setAdding] = useState(false);
  const selectedWeekday = weekdayForDateKey(selectedDate) || "রবিবার";
  const days = useMemo(() => weekDates(selectedDate), [selectedDate]);
  const entries = (snapshot?.routine || []).filter((entry) => routineMatchesDay(entry.day || "", selectedWeekday)).sort((a, b) => a.start_time.localeCompare(b.start_time));
  const today = todayRoutine(snapshot?.routine || []);

  return <ScreenFrame>
    <View style={styles.header}><View><Text style={styles.eyebrow}>সাপ্তাহিক পরিকল্পনা</Text><Text style={styles.title}>রুটিন ও ক্যালেন্ডার</Text><Text style={styles.subtitle}>{formatDate(selectedDate, { weekday: "long", day: "numeric", month: "long" })}</Text></View><Button label="যোগ করুন" icon="plus" compact onPress={() => setAdding(true)} disabled={!online} /></View>
    {!online && <StatusPill label="অফলাইনে নতুন বা পরিবর্তন বন্ধ" tone="warning" icon="offline" />}
    <Panel style={styles.calendarPanel}><View style={styles.calendarHead}><View><Text style={styles.calendarLabel}>এই সপ্তাহ</Text><Text style={styles.calendarHint}>তারিখ বেছে রুটিন দেখুন</Text></View><Icon name="calendar" size={21} color={colors.primary} /></View><View style={styles.dayStrip}>{days.map((date) => { const item = dayParts(date); const active = date === selectedDate; const isToday = date === dhakaDateKey(); return <Pressable key={date} onPress={() => setSelectedDate(date)} style={[styles.day, active && styles.dayActive]}><Text style={[styles.dayName, active && styles.dayNameActive]}>{item.weekday}</Text><Text style={[styles.dayDate, active && styles.dayDateActive]}>{item.date}</Text>{isToday && <View style={[styles.todayDot, active && styles.todayDotActive]} />}</Pressable>; })}</View></Panel>
    <SectionTitle eyebrow={selectedWeekday} title="সেভ করা সেশন" action={entries.length > 0 ? <StatusPill label={`${entries.length}টি`} tone="success" /> : undefined} />
    {!snapshot ? <EmptyState icon="offline" title="কোনো সিঙ্ক করা রুটিন নেই" body="লাইভ server থেকে sync হলে আপনার সংরক্ষিত routine দেখা যাবে।" /> : entries.length === 0 ? <EmptyState icon="calendar" title="এই দিনের কোনো রুটিন নেই" body="এটি কোনো নমুনা পরিকল্পনা নয়—শুধু আপনার সত্যিকারের সেভ করা routine এখানে আসে।" action={<Button label="রুটিন যোগ করুন" icon="plus" compact variant="ghost" onPress={() => setAdding(true)} disabled={!online} />} /> : <View style={styles.list}>{entries.map((item) => <RoutineCard key={item.id} item={item} onPress={() => setEditing(item)} />)}</View>}
    <SectionTitle eyebrow="আজ" title="আজকের সেশন" />
    {!snapshot ? <Panel><Text style={styles.muted}>লাইভ routine sync হলে আজকের সেশন এখানে দেখা যাবে।</Text></Panel> : today.length === 0 ? <Panel><Text style={styles.muted}>আজকের জন্য কোনো সেভ করা routine পাওয়া যায়নি।</Text></Panel> : <Panel style={styles.todayPanel}>{today.map((item, index) => <View key={item.id} style={[styles.todayRow, index < today.length - 1 && styles.rule]}><Text style={styles.todayTime}>{formatTime(item.start_time)}</Text><View style={styles.todayCopy}><Text style={styles.todayTitle}>{item.title}</Text><Text style={styles.todayDetail}>{item.subject_name || item.category || "বিস্তারিত উল্লেখ নেই"}</Text></View></View>)}</Panel>}
    <RecordModal visible={adding} collection="weekly_routine" onClose={() => setAdding(false)} />
    <RecordModal visible={Boolean(editing)} collection="weekly_routine" record={editing || undefined} onClose={() => setEditing(null)} />
  </ScreenFrame>;
}

function RoutineCard({ item, onPress }: { item: RoutineItem; onPress: () => void }) {
  return <Pressable onPress={onPress} style={({ pressed }) => [styles.card, pressed && styles.pressed]}><View style={styles.timeline}><View style={styles.dot} /><View style={styles.line} /></View><View style={styles.cardCopy}><View style={styles.cardTop}><Text style={styles.cardTime}>{formatTime(item.start_time)} — {formatTime(item.end_time)}</Text><Icon name="edit" size={16} color={colors.textSubtle} /></View><Text style={styles.cardTitle}>{item.title}</Text><Text style={styles.cardMeta}>{item.subject_name || "বিষয় উল্লেখ নেই"}{item.category ? ` · ${item.category}` : ""}</Text>{item.notes ? <Text style={styles.cardNote} numberOfLines={2}>{item.notes}</Text> : null}</View></Pressable>;
}

const styles = StyleSheet.create({
  header: { flexDirection: "row", justifyContent: "space-between", gap: 12, alignItems: "flex-start" }, eyebrow: { color: colors.primary, fontSize: 10, fontWeight: "900", letterSpacing: 1.25 }, title: { color: colors.text, fontSize: 24, fontWeight: "900", letterSpacing: -0.5, marginTop: 3 }, subtitle: { color: colors.textMuted, fontSize: 12, marginTop: 5 },
  calendarPanel: { padding: 14 }, calendarHead: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 13 }, calendarLabel: { color: colors.text, fontWeight: "800", fontSize: 14 }, calendarHint: { color: colors.textSubtle, fontSize: 11, marginTop: 3 }, dayStrip: { flexDirection: "row", justifyContent: "space-between", gap: 3 }, day: { flex: 1, minHeight: 66, alignItems: "center", justifyContent: "center", borderRadius: 15, gap: 4 }, dayActive: { backgroundColor: colors.primary }, dayName: { color: colors.textMuted, fontSize: 10, fontWeight: "700" }, dayNameActive: { color: colors.background }, dayDate: { color: colors.text, fontSize: 14, fontWeight: "900" }, dayDateActive: { color: colors.background }, todayDot: { width: 4, height: 4, borderRadius: 2, backgroundColor: colors.accent }, todayDotActive: { backgroundColor: colors.background },
  list: { gap: 10 }, card: { flexDirection: "row", padding: 14, borderRadius: radii.large, backgroundColor: "rgba(7,28,14,0.88)", borderWidth: 1, borderColor: colors.border, minHeight: 112 }, timeline: { width: 22, alignItems: "center" }, dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.primary, marginTop: 5, borderWidth: 2, borderColor: "#083A1E" }, line: { flex: 1, width: 1, backgroundColor: "rgba(0,230,118,0.22)", marginTop: 5 }, cardCopy: { flex: 1, gap: 6, paddingLeft: 5 }, cardTop: { flexDirection: "row", justifyContent: "space-between", gap: 8 }, cardTime: { color: colors.accent, fontSize: 11, fontWeight: "800" }, cardTitle: { color: colors.text, fontSize: 16, fontWeight: "800" }, cardMeta: { color: colors.textMuted, fontSize: 12 }, cardNote: { color: colors.textSubtle, fontSize: 12, lineHeight: 17, marginTop: 2 }, pressed: { opacity: 0.82, transform: [{ scale: 0.99 }] },
  todayPanel: { paddingVertical: 3 }, todayRow: { minHeight: 62, flexDirection: "row", gap: 11, alignItems: "center", paddingVertical: 9 }, rule: { borderBottomWidth: 1, borderBottomColor: colors.border }, todayTime: { color: colors.accent, width: 76, fontSize: 11, fontWeight: "800" }, todayCopy: { flex: 1, gap: 3 }, todayTitle: { color: colors.text, fontSize: 14, fontWeight: "800" }, todayDetail: { color: colors.textMuted, fontSize: 12 }, muted: { color: colors.textMuted, fontSize: 13 },
});
