import { useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { RecordModal } from "../components/RecordModal";
import { ScreenFrame } from "../components/ScreenFrame";
import { EmptyState, Panel, SectionTitle, StatusPill } from "../components/Ui";
import { Icon } from "../components/Icon";
import type { OwnerCollection } from "../PlannerContext";
import { usePlanner } from "../PlannerContext";
import { colors, radii } from "../theme";

type NoteItem = { id: string; collection: OwnerCollection; title: string; note: string; context: string; record: Record<string, unknown> };

export function NotesScreen() {
  const { snapshot, online } = usePlanner();
  const [selected, setSelected] = useState<NoteItem | null>(null);
  const notes = useMemo<NoteItem[]>(() => {
    if (!snapshot) return [];
    const all: NoteItem[] = [];
    snapshot.routine.forEach((item) => { if (item.notes?.trim()) all.push({ id: `routine-${item.id}`, collection: "weekly_routine", title: item.title, note: item.notes.trim(), context: `রুটিন · ${item.day}`, record: item as unknown as Record<string, unknown> }); });
    snapshot.logs.forEach((item) => { if (item.notes?.trim()) all.push({ id: `log-${item.id}`, collection: "study_logs", title: item.topic, note: item.notes.trim(), context: `স্টাডি লগ · ${item.study_date}`, record: item as unknown as Record<string, unknown> }); });
    snapshot.tasks.forEach((item) => { if (item.notes?.trim()) all.push({ id: `task-${item.id}`, collection: "study_tasks", title: item.title, note: item.notes.trim(), context: `কাজ · ${item.due_date || "তারিখ উল্লেখ নেই"}`, record: item as unknown as Record<string, unknown> }); });
    return all;
  }, [snapshot]);

  return <ScreenFrame>
    <View><Text style={styles.eyebrow}>SOURCE-BASED NOTES</Text><Text style={styles.title}>নোটসমূহ</Text><Text style={styles.subtitle}>নোট আলাদা কোনো কাল্পনিক collection নয়—রুটিন, স্টাডি লগ ও কাজের ভেতরের আসল নোটই এখানে একসাথে দেখা যায়।</Text></View>
    {!online && <StatusPill label="অফলাইনে নোট সম্পাদনা বন্ধ" tone="warning" icon="offline" />}
    {!snapshot ? <EmptyState icon="offline" title="নোটের data sync হয়নি" body="লাইভ owner data পাওয়া গেলে সংরক্ষিত নোটগুলো এখানে দেখা যাবে।" /> : notes.length === 0 ? <EmptyState icon="note" title="কোনো সংরক্ষিত নোট নেই" body="রুটিন, স্টাডি লগ বা কোনো কাজের সঙ্গে নোট সেভ করলে এখানে আসবে।" /> : <><SectionTitle eyebrow="সংরক্ষিত উৎস" title={`${notes.length}টি নোট`} /><View style={styles.list}>{notes.map((item) => <Pressable key={item.id} onPress={() => setSelected(item)} style={({ pressed }) => [styles.card, pressed && styles.pressed]}><View style={styles.noteIcon}><Icon name="note" size={20} color={colors.accent} /></View><View style={styles.copy}><View style={styles.cardTop}><Text style={styles.context}>{item.context}</Text><Icon name="edit" size={15} color={colors.textSubtle} /></View><Text style={styles.noteTitle} numberOfLines={1}>{item.title}</Text><Text style={styles.noteText} numberOfLines={3}>{item.note}</Text></View></Pressable>)}</View></>}
    <Panel style={styles.privacy}><Icon name="lock" size={18} color={colors.primary} /><Text style={styles.privacyText}>নোটগুলো শুধুমাত্র আপনার সুরক্ষিত owner session-এ load হয়। Offline mode-এ শেষ সফল sync-এর read-only copy দেখা যায়।</Text></Panel>
    {selected && <RecordModal visible collection={selected.collection} record={selected.record} title="নোট সম্পাদনা" onClose={() => setSelected(null)} />}
  </ScreenFrame>;
}

const styles = StyleSheet.create({
  eyebrow: { color: colors.primary, fontSize: 10, fontWeight: "900", letterSpacing: 1.2 }, title: { color: colors.text, fontSize: 25, fontWeight: "900", letterSpacing: -0.6, marginTop: 3 }, subtitle: { color: colors.textMuted, fontSize: 12, lineHeight: 19, marginTop: 6 }, list: { gap: 10 }, card: { flexDirection: "row", gap: 12, padding: 14, borderRadius: radii.large, borderWidth: 1, borderColor: colors.border, backgroundColor: "rgba(7,28,14,0.88)", minHeight: 108 }, noteIcon: { width: 42, height: 42, borderRadius: 14, alignItems: "center", justifyContent: "center", backgroundColor: "rgba(184,255,98,0.09)" }, copy: { flex: 1, gap: 4 }, cardTop: { flexDirection: "row", justifyContent: "space-between", gap: 8 }, context: { color: colors.primary, fontSize: 10, fontWeight: "800" }, noteTitle: { color: colors.text, fontSize: 15, fontWeight: "800" }, noteText: { color: colors.textMuted, fontSize: 12, lineHeight: 18, marginTop: 1 }, privacy: { flexDirection: "row", gap: 10, alignItems: "flex-start", padding: 13 }, privacyText: { flex: 1, color: colors.textMuted, fontSize: 12, lineHeight: 18 }, pressed: { transform: [{ scale: 0.99 }], opacity: 0.83 },
});
