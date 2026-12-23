import { useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { RecordModal } from "../components/RecordModal";
import { ScreenFrame } from "../components/ScreenFrame";
import { EmptyState, Panel, SectionTitle, StatusPill } from "../components/Ui";
import { Icon } from "../components/Icon";
import type { OwnerCollection } from "../PlannerContext";
import { usePlanner } from "../PlannerContext";
import { colors, radii, shadow } from "../theme";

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
    <View><Text style={styles.eyebrow}>SOURCE-BASED NOTES</Text><Text style={styles.title}>নোটের পাতা</Text><Text style={styles.subtitle}>নোট আলাদা collection নয়—রুটিন, study log ও কাজের ভেতরের আসল নোটগুলোই এখানে গুছিয়ে দেখা যায়।</Text></View>
    {!online && <StatusPill label="অফলাইনে নোট সম্পাদনা বন্ধ" tone="warning" icon="offline" />}
    {!snapshot ? <EmptyState icon="offline" title="নোটের data sync হয়নি" body="লাইভ owner data পাওয়া গেলে সংরক্ষিত নোটগুলো এখানে দেখা যাবে।" /> : notes.length === 0 ? <EmptyState icon="note" title="কোনো সংরক্ষিত নোট নেই" body="রুটিন, study log বা কোনো কাজের সঙ্গে নোট সেভ করলে এখানে আসবে।" /> : <><SectionTitle eyebrow="SAVED SOURCE" title={`${notes.length}টি নোট`} /><View style={styles.list}>{notes.map((item, index) => <Pressable key={item.id} onPress={() => setSelected(item)} style={({ pressed }) => [styles.card, index % 3 === 1 && styles.cardWarm, index % 3 === 2 && styles.cardMint, pressed && styles.pressed]}><View style={styles.noteTop}><Text style={styles.context}>{item.context}</Text><Icon name="edit" size={15} color={colors.textSubtle} /></View><View style={styles.noteBody}><View style={styles.noteIcon}><Icon name="note" size={19} color={colors.primary} /></View><View style={styles.copy}><Text style={styles.noteTitle} numberOfLines={1}>{item.title}</Text><Text style={styles.noteText} numberOfLines={3}>{item.note}</Text></View></View></Pressable>)}</View></>}
    <Panel style={styles.privacy}><View style={styles.privacyIcon}><Icon name="lock" size={18} color={colors.primaryDeep} /></View><Text style={styles.privacyText}>নোটগুলো শুধুমাত্র আপনার সুরক্ষিত owner session-এ load হয়। Offline mode-এ শেষ সফল sync-এর read-only copy দেখা যায়।</Text></Panel>
    {selected && <RecordModal visible collection={selected.collection} record={selected.record} title="নোট সম্পাদনা" onClose={() => setSelected(null)} />}
  </ScreenFrame>;
}

const styles = StyleSheet.create({
  eyebrow: { color: colors.primary, fontSize: 9, fontWeight: "900", letterSpacing: 1.35 }, title: { color: colors.text, fontSize: 27, fontWeight: "900", letterSpacing: -0.7, marginTop: 3 }, subtitle: { color: colors.textMuted, fontSize: 12, lineHeight: 19, marginTop: 6 },
  list: { gap: 10 }, card: { gap: 10, padding: 14, borderRadius: radii.large, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.paper, minHeight: 111, ...shadow }, cardWarm: { backgroundColor: "#FFF9E9" }, cardMint: { backgroundColor: "#F0F7EC" }, noteTop: { flexDirection: "row", justifyContent: "space-between", gap: 8 }, context: { color: colors.primary, fontSize: 9, fontWeight: "900", letterSpacing: .4 }, noteBody: { flexDirection: "row", gap: 11 }, noteIcon: { width: 38, height: 38, borderRadius: 12, alignItems: "center", justifyContent: "center", backgroundColor: colors.accentSoft }, copy: { flex: 1, gap: 4 }, noteTitle: { color: colors.text, fontSize: 15, fontWeight: "900" }, noteText: { color: colors.textMuted, fontSize: 11, lineHeight: 17, marginTop: 1 }, privacy: { flexDirection: "row", gap: 10, alignItems: "flex-start", padding: 13, backgroundColor: colors.paperWarm }, privacyIcon: { width: 34, height: 34, borderRadius: 11, alignItems: "center", justifyContent: "center", backgroundColor: colors.accent }, privacyText: { flex: 1, color: colors.textMuted, fontSize: 11, lineHeight: 17 }, pressed: { transform: [{ scale: 0.985 }], opacity: 0.83 },
});
