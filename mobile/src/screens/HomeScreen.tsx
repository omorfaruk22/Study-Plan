import { Pressable, StyleSheet, Text, View } from "react-native";
import { BrandMark } from "../components/BrandMark";
import { Icon } from "../components/Icon";
import { ScreenFrame } from "../components/ScreenFrame";
import { Button, EmptyState, Panel, SectionTitle, StatusPill } from "../components/Ui";
import { usePlanner } from "../PlannerContext";
import { colors, radii } from "../theme";
import { dhakaDateKey, dueReviews, formatDate, formatMinutes, formatTime, isOpenTask, nextRoutine, todayRoutine } from "../lib/date";

function Metric({ icon, value, label, accent }: { icon: Parameters<typeof Icon>[0]["name"]; value: string; label: string; accent?: boolean }) {
  return <View style={[styles.metric, accent && styles.metricAccent]}><View style={[styles.metricIcon, accent && styles.metricIconAccent]}><Icon name={icon} size={17} color={accent ? colors.background : colors.primary} /></View><Text style={[styles.metricValue, accent && styles.metricValueAccent]} numberOfLines={1}>{value}</Text><Text style={[styles.metricLabel, accent && styles.metricLabelAccent]}>{label}</Text></View>;
}

export function HomeScreen() {
  const { snapshot, online, syncing, syncError, refresh, setActiveScreen } = usePlanner();
  const now = new Date();
  const data = snapshot;
  const todayKey = dhakaDateKey(now);
  const next = data ? nextRoutine(data.routine, now) : null;
  const routine = data ? todayRoutine(data.routine, now) : [];
  const todayMinutes = data ? data.logs.filter((log) => log.study_date === todayKey).reduce((sum, log) => sum + Math.max(0, Number(log.actual_minutes) || 0), 0) : 0;
  const openTasks = data ? data.tasks.filter((task) => isOpenTask(task.status)).length : 0;
  const reviews = data ? dueReviews(data.logs, todayKey).length : 0;

  return <ScreenFrame>
    <View style={styles.topbar}><BrandMark /><View style={styles.topActions}><StatusPill label={online ? "লাইভ" : "অফলাইন"} tone={online ? "success" : "warning"} icon={online ? "wifi" : "offline"} /><Pressable onPress={() => void refresh()} style={styles.refresh} accessibilityLabel="লাইভ data sync করুন"><Icon name="refresh" size={19} color={colors.primary} /></Pressable></View></View>
    <View style={styles.welcome}><Text style={styles.eyebrow}>আজকের STUDY FLOW</Text><Text style={styles.title}>আসসালামু আলাইকুম, Omor</Text><Text style={styles.subtitle}>{formatDate(todayKey, { weekday: "long", day: "numeric", month: "long" })} · আপনার সত্যিকারের সংরক্ষিত পরিকল্পনা</Text></View>
    {syncError && <Panel style={styles.warning}><View style={styles.warningRow}><Icon name="offline" size={18} color={colors.warning} /><View style={styles.warningText}><Text style={styles.warningTitle}>শেষ sync-এর data দেখানো হচ্ছে</Text><Text style={styles.warningBody}>{syncError}</Text></View></View></Panel>}
    <Panel style={styles.focusCard}>
      <View style={styles.focusGlow} />
      <View style={styles.focusHeader}><StatusPill label={!data ? "সিঙ্ক অপেক্ষায়" : next ? "পরবর্তী রুটিন" : "আজ কোনো রুটিন নেই"} tone={next ? "success" : "muted"} icon="clock" /><Icon name="spark" size={22} color={colors.accent} /></View>
      {next ? <><Text style={styles.focusTitle} numberOfLines={2}>{next.title}</Text><Text style={styles.focusTime}>{formatTime(next.start_time)} <Text style={styles.focusEnd}>— {formatTime(next.end_time)}</Text></Text><View style={styles.focusMeta}><Text style={styles.focusMetaText}>{next.day}</Text>{next.category ? <Text style={styles.focusMetaText}>· {next.category}</Text> : null}</View><Button label="রুটিন দেখুন" icon="arrow" compact variant="ghost" onPress={() => setActiveScreen("routine")} /></> : <><Text style={styles.focusTitle}>{data ? "পরবর্তী সেশন পাওয়া যায়নি" : "লাইভ data আসার অপেক্ষায়"}</Text><Text style={styles.focusEmpty}>{data ? "লাইভ routine-এ নতুন কিছু যোগ হলে এখানে দেখা যাবে।" : "সুরক্ষিত owner sync শেষ হলে আপনার বিদ্যমান routine ও study data এখানে দেখা যাবে।"}</Text><Button label="রুটিন খুলুন" icon="calendar" compact variant="ghost" onPress={() => setActiveScreen("routine")} /></>}
    </Panel>
    {data ? <><View style={styles.metricGrid}><Metric icon="clock" value={formatMinutes(todayMinutes)} label="আজ সেভ করা সময়" accent /><Metric icon="check" value={String(openTasks)} label="খোলা কাজ" /><Metric icon="bell" value={String(reviews)} label="রিভিউ বাকি" /></View>
    <SectionTitle eyebrow="লাইভ রুটিন" title="আজকের পরিকল্পনা" action={<Button label="সব দেখুন" compact variant="ghost" onPress={() => setActiveScreen("routine")} />} />
    {routine.length === 0 ? <EmptyState icon="calendar" title="আজ কোনো সেভ করা রুটিন নেই" body="নতুন routine যোগ করলে সেটি স্বয়ংক্রিয়ভাবে এখানে দেখা যাবে।" action={<Button label="রুটিন যোগ করুন" icon="plus" compact variant="ghost" onPress={() => setActiveScreen("routine")} />} /> : <Panel style={styles.routinePanel}>{routine.slice(0, 3).map((item, index) => <View key={item.id} style={[styles.routineRow, index < Math.min(routine.length, 3) - 1 && styles.routineBorder]}><View style={styles.timeBox}><Text style={styles.timeText}>{formatTime(item.start_time)}</Text></View><View style={styles.routineCopy}><Text style={styles.routineTitle} numberOfLines={1}>{item.title}</Text><Text style={styles.routineDetail} numberOfLines={1}>{item.subject_name || item.category || "বিস্তারিত উল্লেখ নেই"}</Text></View><Icon name="chevron" size={18} color={colors.textSubtle} /></View>)}</Panel>}</> : <EmptyState icon="offline" title="কোনো সিঙ্ক করা data নেই" body="সুরক্ষিত Google owner sign-in শেষ হলে আপনার বিদ্যমান data এখানে আসবে।" />}
    <SectionTitle eyebrow="দ্রুত যান" title="আপনার Workspace" />
    <View style={styles.quickGrid}>{[
      ["book", "বিষয়", "subjects"], ["check", "কাজ", "tasks"], ["note", "নোট", "notes"], ["chart", "অগ্রগতি", "progress"],
    ].map(([icon, label, screen]) => <Pressable key={screen} onPress={() => setActiveScreen(screen as "subjects" | "tasks" | "notes" | "progress")} style={({ pressed }) => [styles.quickCard, pressed && styles.pressed]}><View style={styles.quickIcon}><Icon name={icon as Parameters<typeof Icon>[0]["name"]} size={21} color={colors.primary} /></View><Text style={styles.quickText}>{label}</Text><Icon name="chevron" size={16} color={colors.textSubtle} /></Pressable>)}</View>
    {syncing && <View style={styles.syncing}><Icon name="refresh" size={15} color={colors.primary} /><Text style={styles.syncingText}>সর্বশেষ data sync হচ্ছে…</Text></View>}
  </ScreenFrame>;
}

const styles = StyleSheet.create({
  topbar: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 }, topActions: { flexDirection: "row", alignItems: "center", gap: 8 }, refresh: { height: 35, width: 35, borderRadius: 18, borderWidth: 1, borderColor: colors.border, alignItems: "center", justifyContent: "center", backgroundColor: "rgba(0,230,118,0.05)" },
  welcome: { gap: 5, marginTop: 5 }, eyebrow: { color: colors.primary, fontSize: 10, letterSpacing: 1.3, fontWeight: "900" }, title: { color: colors.text, fontSize: 25, letterSpacing: -0.6, fontWeight: "900" }, subtitle: { color: colors.textMuted, lineHeight: 20, fontSize: 13, maxWidth: 340 },
  warning: { padding: 13, borderColor: "rgba(255,209,102,0.25)", backgroundColor: "rgba(83,57,10,0.18)" }, warningRow: { flexDirection: "row", gap: 10, alignItems: "flex-start" }, warningText: { flex: 1, gap: 2 }, warningTitle: { color: colors.warning, fontWeight: "800", fontSize: 13 }, warningBody: { color: colors.textMuted, fontSize: 12, lineHeight: 17 },
  focusCard: { overflow: "hidden", minHeight: 215, gap: 11, backgroundColor: "#092617", borderColor: "rgba(184,255,98,0.28)" }, focusGlow: { position: "absolute", width: 190, height: 190, borderRadius: 95, right: -70, top: -90, backgroundColor: "rgba(184,255,98,0.12)" }, focusHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" }, focusTitle: { color: colors.text, fontSize: 23, fontWeight: "900", maxWidth: "92%", lineHeight: 29 }, focusTime: { color: colors.accent, fontSize: 16, fontWeight: "800" }, focusEnd: { color: colors.textMuted, fontWeight: "600" }, focusMeta: { flexDirection: "row", flexWrap: "wrap", gap: 5 }, focusMetaText: { color: colors.textMuted, fontSize: 12 }, focusEmpty: { color: colors.textMuted, fontSize: 13, lineHeight: 20, maxWidth: 260 },
  metricGrid: { flexDirection: "row", gap: 9 }, metric: { flex: 1, minHeight: 122, borderWidth: 1, borderColor: colors.border, backgroundColor: "rgba(6,25,13,0.86)", borderRadius: radii.medium, padding: 11, justifyContent: "space-between" }, metricAccent: { backgroundColor: colors.primary, borderColor: colors.primary }, metricIcon: { width: 29, height: 29, borderRadius: 15, alignItems: "center", justifyContent: "center", backgroundColor: "rgba(0,230,118,0.10)" }, metricIconAccent: { backgroundColor: "rgba(3,10,6,0.13)" }, metricValue: { color: colors.text, fontSize: 14, fontWeight: "900" }, metricValueAccent: { color: colors.background }, metricLabel: { color: colors.textMuted, fontSize: 10, lineHeight: 14 }, metricLabelAccent: { color: "rgba(3,10,6,0.72)" },
  routinePanel: { paddingVertical: 4 }, routineRow: { minHeight: 67, flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 10 }, routineBorder: { borderBottomWidth: 1, borderBottomColor: colors.border }, timeBox: { width: 74 }, timeText: { color: colors.accent, fontSize: 11, fontWeight: "800" }, routineCopy: { flex: 1, gap: 4 }, routineTitle: { color: colors.text, fontWeight: "800", fontSize: 14 }, routineDetail: { color: colors.textMuted, fontSize: 12 },
  quickGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 }, quickCard: { width: "48.5%", minHeight: 74, borderWidth: 1, borderColor: colors.border, borderRadius: radii.medium, backgroundColor: "rgba(7,28,14,0.82)", padding: 12, flexDirection: "row", alignItems: "center", gap: 9 }, quickIcon: { width: 31, height: 31, borderRadius: 10, alignItems: "center", justifyContent: "center", backgroundColor: "rgba(0,230,118,0.09)" }, quickText: { flex: 1, color: colors.text, fontSize: 13, fontWeight: "800" }, pressed: { transform: [{ scale: 0.98 }], opacity: 0.84 }, syncing: { alignSelf: "center", flexDirection: "row", gap: 7, alignItems: "center", paddingVertical: 5 }, syncingText: { color: colors.textSubtle, fontSize: 11 },
});
