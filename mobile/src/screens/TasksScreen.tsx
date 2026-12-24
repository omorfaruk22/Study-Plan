import { useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { RecordModal } from "../components/RecordModal";
import { ScreenFrame } from "../components/ScreenFrame";
import { Button, EmptyState, Panel, SectionTitle, StatusPill } from "../components/Ui";
import { Icon } from "../components/Icon";
import { usePlanner } from "../PlannerContext";
import { colors, radii, shadow } from "../theme";
import { formatDate, isDone, isOpenTask } from "../lib/date";
import type { StudyTask } from "../types";

type Filter = "all" | "open" | "done";

export function TasksScreen() {
  const { snapshot, online } = usePlanner();
  const [filter, setFilter] = useState<Filter>("all");
  const [editing, setEditing] = useState<StudyTask | null>(null);
  const [adding, setAdding] = useState(false);
  const counts = useMemo(() => ({ all: snapshot?.tasks.length || 0, open: (snapshot?.tasks || []).filter((task) => isOpenTask(task.status)).length, done: (snapshot?.tasks || []).filter((task) => isDone(task.status)).length }), [snapshot?.tasks]);
  const list = (snapshot?.tasks || []).filter((task) => filter === "all" ? true : filter === "open" ? isOpenTask(task.status) : isDone(task.status));

  return <ScreenFrame>
    <View style={styles.header}><View><Text style={styles.eyebrow}>ASSIGNMENTS & EXAMS</Text><Text style={styles.title}>কাজের তালিকা</Text><Text style={styles.subtitle}>সেভ করা কাজ, deadline ও অবস্থা এক জায়গায় রাখুন।</Text></View><Button label="যোগ করুন" icon="plus" compact onPress={() => setAdding(true)} disabled={!online} /></View>
    {!online && <StatusPill label="অফলাইনে সম্পাদনা বন্ধ" tone="warning" icon="offline" />}
    <View style={styles.filters}>{(["all", "open", "done"] as Filter[]).map((item) => <Pressable key={item} onPress={() => setFilter(item)} style={({ pressed }) => [styles.filter, filter === item && styles.filterActive, pressed && styles.pressed]}><Text style={[styles.filterText, filter === item && styles.filterTextActive]}>{item === "all" ? "সব" : item === "open" ? "খোলা" : "সম্পন্ন"}</Text><Text style={[styles.filterCount, filter === item && styles.filterCountActive]}>{counts[item]}</Text></Pressable>)}</View>
    {!snapshot ? <EmptyState icon="offline" title="কাজের data sync হয়নি" body="লাইভ owner data পাওয়া গেলে আপনার সেভ করা কাজগুলো এখানে থাকবে।" /> : list.length === 0 ? <EmptyState icon="check" title={filter === "all" ? "কোনো সেভ করা কাজ নেই" : filter === "open" ? "কোনো খোলা কাজ নেই" : "কোনো সম্পন্ন কাজ নেই"} body="এখানে কোনো নমুনা assignment বা exam যোগ করা হয়নি।" action={filter === "all" ? <Button label="কাজ যোগ করুন" icon="plus" compact variant="ghost" onPress={() => setAdding(true)} disabled={!online} /> : undefined} /> : <View style={styles.list}>{list.map((task) => <TaskCard key={task.id} task={task} onPress={() => setEditing(task)} />)}</View>}
    <SectionTitle eyebrow="PRIVATE DATA" title="লাইভ পরিবর্তন" />
    <Panel style={styles.note}><View style={styles.noteIcon}><Icon name="lock" size={18} color={colors.primaryDeep} /></View><Text style={styles.noteText}>কোনো কাজ খুলে সম্পাদনা করলে পরিবর্তন সরাসরি আপনার owner data-তে যাবে। নেট না থাকলে সব লেখা view-only থাকে।</Text></Panel>
    <RecordModal visible={adding} collection="study_tasks" onClose={() => setAdding(false)} />
    <RecordModal visible={Boolean(editing)} collection="study_tasks" record={editing || undefined} onClose={() => setEditing(null)} />
  </ScreenFrame>;
}

function TaskCard({ task, onPress }: { task: StudyTask; onPress: () => void }) {
  const done = isDone(task.status);
  const priority = task.priority || "অগ্রাধিকার উল্লেখ নেই";
  return <Pressable onPress={onPress} style={({ pressed }) => [styles.card, done && styles.cardDone, pressed && styles.pressed]}><View style={[styles.doneIcon, done && styles.doneIconDone]}><Icon name={done ? "check" : "target"} size={19} color={done ? colors.onPrimary : colors.primary} /></View><View style={styles.copy}><View style={styles.cardTop}><Text style={[styles.taskTitle, done && styles.taskTitleDone]} numberOfLines={2}>{task.title}</Text><Icon name="edit" size={15} color={colors.textSubtle} /></View><Text style={styles.subject} numberOfLines={1}>{task.subject_name || task.task_type || "বিষয় উল্লেখ নেই"}</Text><View style={styles.meta}><StatusPill label={task.status || "অবস্থা উল্লেখ নেই"} tone={done ? "success" : "default"} />{task.due_date ? <Text style={styles.date}>{formatDate(task.due_date, { day: "numeric", month: "short" })}</Text> : null}</View><Text style={styles.priority}>{priority}</Text></View></Pressable>;
}

const styles = StyleSheet.create({
  header: { flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between", gap: 11 }, eyebrow: { color: colors.primary, fontSize: 9, letterSpacing: 1.28, fontWeight: "900" }, title: { color: colors.text, fontSize: 27, fontWeight: "900", letterSpacing: -0.7, marginTop: 3 }, subtitle: { color: colors.textMuted, fontSize: 12, marginTop: 5, maxWidth: 260, lineHeight: 18 },
  filters: { flexDirection: "row", gap: 7, padding: 4, backgroundColor: colors.paperWarm, borderRadius: 14, borderWidth: 1, borderColor: colors.border }, filter: { flex: 1, height: 38, borderRadius: 10, alignItems: "center", justifyContent: "center", flexDirection: "row", gap: 6 }, filterActive: { backgroundColor: colors.primary }, filterText: { color: colors.textMuted, fontSize: 11, fontWeight: "800" }, filterTextActive: { color: colors.paper }, filterCount: { color: colors.textSubtle, fontSize: 10, fontWeight: "800" }, filterCountActive: { color: colors.onPrimary },
  list: { gap: 9 }, card: { flexDirection: "row", gap: 12, padding: 14, borderRadius: radii.large, backgroundColor: colors.paper, borderWidth: 1, borderColor: colors.border, minHeight: 115, ...shadow }, cardDone: { backgroundColor: "#F5F7F1", opacity: 0.86 }, doneIcon: { width: 42, height: 42, borderRadius: 13, alignItems: "center", justifyContent: "center", backgroundColor: colors.accentSoft, borderWidth: 1, borderColor: "#CDE6B1" }, doneIconDone: { backgroundColor: colors.primary, borderColor: colors.primary }, copy: { flex: 1, gap: 5 }, cardTop: { flexDirection: "row", gap: 8, alignItems: "flex-start" }, taskTitle: { color: colors.text, fontSize: 15, fontWeight: "900", flex: 1, lineHeight: 21 }, taskTitleDone: { textDecorationLine: "line-through", color: colors.textMuted }, subject: { color: colors.textMuted, fontSize: 11 }, meta: { flexDirection: "row", alignItems: "center", gap: 8, flexWrap: "wrap", marginTop: 1 }, date: { color: colors.primary, fontSize: 10, fontWeight: "800" }, priority: { color: colors.textSubtle, fontSize: 10, marginTop: 1 }, pressed: { transform: [{ scale: 0.985 }], opacity: 0.84 },
  note: { flexDirection: "row", gap: 10, alignItems: "flex-start", padding: 13, backgroundColor: colors.paperWarm }, noteIcon: { width: 34, height: 34, borderRadius: 11, alignItems: "center", justifyContent: "center", backgroundColor: colors.accent }, noteText: { flex: 1, color: colors.textMuted, fontSize: 11, lineHeight: 17 },
});
