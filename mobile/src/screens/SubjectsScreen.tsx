import { useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { RecordModal } from "../components/RecordModal";
import { ScreenFrame } from "../components/ScreenFrame";
import { Button, EmptyState, Panel, SectionTitle, StatusPill } from "../components/Ui";
import { Icon } from "../components/Icon";
import { usePlanner } from "../PlannerContext";
import { colors, radii } from "../theme";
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
    <View style={styles.header}><View><Text style={styles.eyebrow}>আপনার লাইভ তালিকা</Text><Text style={styles.title}>বিষয়সমূহ</Text><Text style={styles.subtitle}>শুধু সেভ করা বিষয় ও তাদের বাস্তব পড়ার সময়</Text></View><Button label="যোগ করুন" icon="plus" compact onPress={() => setAdding(true)} disabled={!online} /></View>
    <Panel style={styles.info}><Icon name="clock" size={19} color={colors.accent} /><Text style={styles.infoText}>কোনো শতাংশ বা অনুমান নেই—প্রতি বিষয়ের নিচে শুধু সংরক্ষিত <Text style={styles.infoStrong}>actual study time</Text> দেখানো হয়।</Text></Panel>
    {!online && <StatusPill label="অফলাইনে সম্পাদনা বন্ধ" tone="warning" icon="offline" />}
    {!snapshot ? <EmptyState icon="offline" title="বিষয়ের data sync হয়নি" body="সুরক্ষিত owner session দিয়ে sync হলে আপনার বিদ্যমান বিষয়গুলো আসবে।" /> : groups.length === 0 ? <EmptyState icon="book" title="কোনো সেভ করা বিষয় নেই" body="এখানে কোনো নমুনা subject রাখা হয়নি। আপনি নতুন বিষয় যোগ করলে সেটিই দেখা যাবে।" action={<Button label="বিষয় যোগ করুন" icon="plus" compact variant="ghost" onPress={() => setAdding(true)} disabled={!online} />} /> : groups.map(([category, subjects]) => <View key={category} style={styles.group}><SectionTitle eyebrow="CATEGORY" title={category} action={<StatusPill label={`${subjects.length}টি`} tone="muted" />} /><View style={styles.list}>{subjects.map((subject) => <SubjectCard key={subject.id} subject={subject} minutes={subjectMinutes(subject, snapshot.logs)} onPress={() => setEditing(subject)} />)}</View></View>)}
    <RecordModal visible={adding} collection="subjects" onClose={() => setAdding(false)} />
    <RecordModal visible={Boolean(editing)} collection="subjects" record={editing || undefined} onClose={() => setEditing(null)} />
  </ScreenFrame>;
}

function SubjectCard({ subject, minutes, onPress }: { subject: Subject; minutes: number; onPress: () => void }) {
  const swatch = /^#[0-9a-f]{6}$/i.test(subject.color || "") ? subject.color! : colors.primary;
  return <Pressable onPress={onPress} style={({ pressed }) => [styles.card, pressed && styles.pressed]}><View style={[styles.subjectIcon, { borderColor: `${swatch}88`, backgroundColor: `${swatch}19` }]}><Icon name="book" size={22} color={swatch} /></View><View style={styles.copy}><View style={styles.nameRow}><Text style={styles.name} numberOfLines={1}>{subject.name}</Text><Icon name="edit" size={15} color={colors.textSubtle} /></View><Text style={styles.code} numberOfLines={1}>{subject.code || subject.category || "কোড উল্লেখ নেই"}</Text><Text style={styles.minutes}>{formatMinutes(minutes)}</Text><Text style={styles.minutesLabel}>সেভ করা বাস্তব সময়</Text></View></Pressable>;
}

const styles = StyleSheet.create({
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", gap: 12 }, eyebrow: { color: colors.primary, fontSize: 10, fontWeight: "900", letterSpacing: 1.2 }, title: { color: colors.text, fontSize: 25, fontWeight: "900", letterSpacing: -0.6, marginTop: 3 }, subtitle: { color: colors.textMuted, fontSize: 12, marginTop: 5, maxWidth: 265 }, info: { flexDirection: "row", gap: 10, padding: 13, alignItems: "flex-start", backgroundColor: "rgba(184,255,98,0.06)", borderColor: "rgba(184,255,98,0.19)" }, infoText: { flex: 1, color: colors.textMuted, fontSize: 12, lineHeight: 18 }, infoStrong: { color: colors.accent, fontWeight: "800" }, group: { gap: 10 }, list: { gap: 9 }, card: { flexDirection: "row", gap: 12, padding: 14, borderRadius: radii.large, backgroundColor: "rgba(7,28,14,0.85)", borderWidth: 1, borderColor: colors.border, minHeight: 105 }, subjectIcon: { width: 47, height: 47, borderRadius: 15, alignItems: "center", justifyContent: "center", borderWidth: 1 }, copy: { flex: 1, gap: 3 }, nameRow: { flexDirection: "row", gap: 8, alignItems: "center" }, name: { flex: 1, color: colors.text, fontSize: 16, fontWeight: "800" }, code: { color: colors.textMuted, fontSize: 11 }, minutes: { color: colors.primary, fontWeight: "900", fontSize: 14, marginTop: 4 }, minutesLabel: { color: colors.textSubtle, fontSize: 10 }, pressed: { opacity: 0.8, transform: [{ scale: 0.99 }] },
});
