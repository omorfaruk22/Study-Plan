import { useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { RecordModal } from "../components/RecordModal";
import { ScreenFrame } from "../components/ScreenFrame";
import { Button, EmptyState, Panel, SectionTitle, StatusPill } from "../components/Ui";
import { Icon } from "../components/Icon";
import { usePlanner } from "../PlannerContext";
import { colors, radii, shadow } from "../theme";
import { formatMinutes } from "../lib/date";
import type { Subject } from "../types";

function subjectMinutes(subject: Subject, logs: { subject_id?: string | null; subject_name?: string | null; actual_minutes: number }[]) {
  return logs.filter((log) => log.subject_id === subject.id || (!log.subject_id && log.subject_name === subject.name)).reduce((sum, log) => sum + Math.max(0, Number(log.actual_minutes) || 0), 0);
}

export function SubjectsScreen() {
  const { snapshot, online } = usePlanner();
  const [editing, setEditing] = useState<Subject | null>(null);
  const [adding, setAdding] = useState(false);
  const groups = useMemo(() => {
    const map = new Map<string, Subject[]>();
    for (const subject of snapshot?.subjects || []) map.set(subject.category || "বিভাগ উল্লেখ নেই", [...(map.get(subject.category || "বিভাগ উল্লেখ নেই") || []), subject]);
    return [...map.entries()];
  }, [snapshot?.subjects]);

  return <ScreenFrame>
    <View style={styles.header}><View><Text style={styles.eyebrow}>SUBJECT SHELF</Text><Text style={styles.title}>বিষয়ের তালিকা</Text><Text style={styles.subtitle}>সংরক্ষিত বিষয় ও তাদের বাস্তব study time এক জায়গায়।</Text></View><Button label="যোগ করুন" icon="plus" compact onPress={() => setAdding(true)} disabled={!online} /></View>
    <Panel style={styles.info}><View style={styles.infoIcon}><Icon name="clock" size={18} color={colors.primaryDeep} /></View><Text style={styles.infoText}>কোনো অনুমান নেই—প্রতি বিষয়ের নিচে শুধু সংরক্ষিত <Text style={styles.infoStrong}>actual study time</Text> দেখানো হয়।</Text></Panel>
    {!online && <StatusPill label="অফলাইনে সম্পাদনা বন্ধ" tone="warning" icon="offline" />}
    {!snapshot ? <EmptyState icon="offline" title="বিষয়ের data sync হয়নি" body="সুরক্ষিত owner session দিয়ে sync হলে আপনার বিদ্যমান বিষয়গুলো আসবে।" /> : groups.length === 0 ? <EmptyState icon="book" title="কোনো সেভ করা বিষয় নেই" body="এখানে কোনো নমুনা subject রাখা হয়নি। আপনি নতুন বিষয় যোগ করলে সেটিই দেখা যাবে।" action={<Button label="বিষয় যোগ করুন" icon="plus" compact variant="ghost" onPress={() => setAdding(true)} disabled={!online} />} /> : groups.map(([category, subjects]) => <View key={category} style={styles.group}><SectionTitle eyebrow="CATEGORY" title={category} action={<StatusPill label={`${subjects.length}টি`} tone="muted" />} /><View style={styles.list}>{subjects.map((subject) => <SubjectCard key={subject.id} subject={subject} minutes={subjectMinutes(subject, snapshot.logs)} onPress={() => setEditing(subject)} />)}</View></View>)}
    <RecordModal visible={adding} collection="subjects" onClose={() => setAdding(false)} />
    <RecordModal visible={Boolean(editing)} collection="subjects" record={editing || undefined} onClose={() => setEditing(null)} />
  </ScreenFrame>;
}

function SubjectCard({ subject, minutes, onPress }: { subject: Subject; minutes: number; onPress: () => void }) {
  const swatch = /^#[0-9a-f]{6}$/i.test(subject.color || "") ? subject.color! : colors.primary;
  return <Pressable onPress={onPress} style={({ pressed }) => [styles.card, pressed && styles.pressed]}><View style={styles.cardAccent}><View style={[styles.subjectIcon, { borderColor: `${swatch}90`, backgroundColor: `${swatch}18` }]}><Icon name="book" size={21} color={swatch} /></View></View><View style={styles.copy}><View style={styles.nameRow}><Text style={styles.name} numberOfLines={1}>{subject.name}</Text><Icon name="edit" size={15} color={colors.textSubtle} /></View><Text style={styles.code} numberOfLines={1}>{subject.code || subject.category || "কোড উল্লেখ নেই"}</Text><View style={styles.timeRow}><Text style={styles.minutes}>{formatMinutes(minutes)}</Text><Text style={styles.minutesLabel}>actual time</Text></View></View></Pressable>;
}

const styles = StyleSheet.create({
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", gap: 12 }, eyebrow: { color: colors.primary, fontSize: 9, fontWeight: "900", letterSpacing: 1.35 }, title: { color: colors.text, fontSize: 27, fontWeight: "900", letterSpacing: -0.7, marginTop: 3 }, subtitle: { color: colors.textMuted, fontSize: 12, marginTop: 5, maxWidth: 265, lineHeight: 18 },
  info: { flexDirection: "row", gap: 10, padding: 13, alignItems: "center", backgroundColor: colors.paperWarm }, infoIcon: { width: 35, height: 35, borderRadius: 11, alignItems: "center", justifyContent: "center", backgroundColor: colors.accent }, infoText: { flex: 1, color: colors.textMuted, fontSize: 11, lineHeight: 17 }, infoStrong: { color: colors.primaryDeep, fontWeight: "800" }, group: { gap: 10 }, list: { gap: 9 },
  card: { flexDirection: "row", gap: 11, padding: 13, borderRadius: radii.large, backgroundColor: colors.paper, borderWidth: 1, borderColor: colors.border, minHeight: 101, overflow: "hidden", ...shadow }, cardAccent: { width: 4, alignSelf: "stretch", borderRadius: 3, backgroundColor: colors.accent }, subjectIcon: { width: 45, height: 45, borderRadius: 14, alignItems: "center", justifyContent: "center", borderWidth: 1, marginLeft: 4 }, copy: { flex: 1, gap: 3 }, nameRow: { flexDirection: "row", gap: 8, alignItems: "center" }, name: { flex: 1, color: colors.text, fontSize: 16, fontWeight: "900" }, code: { color: colors.textMuted, fontSize: 11 }, timeRow: { flexDirection: "row", gap: 6, alignItems: "baseline", marginTop: 5 }, minutes: { color: colors.primary, fontWeight: "900", fontSize: 13 }, minutesLabel: { color: colors.textSubtle, fontSize: 9, fontWeight: "700" }, pressed: { opacity: 0.8, transform: [{ scale: 0.985 }] },
});
