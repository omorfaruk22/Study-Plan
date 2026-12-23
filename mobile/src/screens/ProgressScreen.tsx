import { useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { RecordModal } from "../components/RecordModal";
import { ScreenFrame } from "../components/ScreenFrame";
import { Button, EmptyState, Panel, SectionTitle, StatusPill } from "../components/Ui";
import { Icon } from "../components/Icon";
import { usePlanner } from "../PlannerContext";
import { colors, radii, shadow } from "../theme";
import { addDaysToDateKey, dhakaDateKey, dueReviews, formatDate, formatMinutes, mondayFromDhakaDate } from "../lib/date";
import type { StudyLog } from "../types";

type TimeRow = { label: string; value: number; note?: string };

function trackLabel(value?: string | null) {
  if (value === "academic") return "Academic";
  if (value === "duet_department") return "DUET Department";
  if (value === "duet_non_department") return "DUET Non-Department";
  return "বিভাগ উল্লেখ নেই";
}

export function ProgressScreen() {
  const { snapshot, online, saveRecord } = usePlanner();
  const [editing, setEditing] = useState<StudyLog | null>(null);
  const [adding, setAdding] = useState(false);
  const [reviewingId, setReviewingId] = useState<string | null>(null);
  const [reviewError, setReviewError] = useState<string | null>(null);
  const data = snapshot;
  const today = dhakaDateKey();
  const monday = mondayFromDhakaDate(today);
  const total = (data?.logs || []).reduce((sum, log) => sum + Math.max(0, Number(log.actual_minutes) || 0), 0);
  const week = (data?.logs || []).filter((log) => log.study_date >= monday && log.study_date <= today).reduce((sum, log) => sum + Math.max(0, Number(log.actual_minutes) || 0), 0);
  const rows = useMemo<TimeRow[]>(() => {
    if (!data) return [];
    const byTrack = new Map<string, number>();
    for (const log of data.logs) { const key = trackLabel(log.study_track); byTrack.set(key, (byTrack.get(key) || 0) + Math.max(0, Number(log.actual_minutes) || 0)); }
    return [...byTrack.entries()].map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value);
  }, [data]);
  const subjectRows = useMemo<TimeRow[]>(() => {
    if (!data) return [];
    const bySubject = new Map<string, number>();
    for (const log of data.logs) { const label = log.subject_name || "বিষয় উল্লেখ নেই"; bySubject.set(label, (bySubject.get(label) || 0) + Math.max(0, Number(log.actual_minutes) || 0)); }
    return [...bySubject.entries()].map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value);
  }, [data]);
  const reviews = data ? dueReviews(data.logs, today) : [];
  const markReviewed = async (log: StudyLog) => {
    if (!online) return;
    setReviewingId(log.id); setReviewError(null);
    try { await saveRecord("study_logs", log.id, { last_reviewed_date: today, review_due_date: addDaysToDateKey(today, 3) }); }
    catch (error) { setReviewError(error instanceof Error ? error.message : "রিভিউ সংরক্ষণ করা যায়নি।"); }
    finally { setReviewingId(null); }
  };

  return <ScreenFrame>
    <View style={styles.header}><View><Text style={styles.eyebrow}>SAVED ACTUAL STUDY TIME</Text><Text style={styles.title}>অগ্রগতির রেখা</Text><Text style={styles.subtitle}>শুধু database-এ থাকা actual_minutes থেকে তৈরি সারাংশ।</Text></View><Button label="লগ যোগ" icon="plus" compact onPress={() => setAdding(true)} disabled={!online} /></View>
    {!online && <StatusPill label="অফলাইনে নতুন লগ বা পরিবর্তন বন্ধ" tone="warning" icon="offline" />}
    {!data ? <EmptyState icon="offline" title="অগ্রগতির data sync হয়নি" body="সুরক্ষিত sync শেষ হলে আপনার বিদ্যমান study logs থেকেই এই screen তৈরি হবে।" /> : <>
      <View style={styles.summaryGrid}><Summary icon="chart" label="মোট saved time" value={formatMinutes(total)} primary /><Summary icon="clock" label="এই সপ্তাহে" value={formatMinutes(week)} /><Summary icon="note" label="সেভ করা লগ" value={`${data.logs.length}টি`} /></View>
      {reviews.length > 0 && <><SectionTitle eyebrow="REVIEW DUE" title="আবার পড়ার সময়" action={<StatusPill label={`${reviews.length}টি বাকি`} tone="warning" icon="bell" />} /><Panel style={styles.reviewPanel}>{reviews.slice(0, 5).map((log, index) => <View key={log.id} style={[styles.reviewRow, index < Math.min(reviews.length, 5) - 1 && styles.reviewRule]}><View style={styles.reviewMarker}><Icon name="bell" size={15} color={colors.warning} /></View><View style={styles.reviewCopy}><Text style={styles.reviewTopic} numberOfLines={1}>{log.topic}</Text><Text style={styles.reviewDetail} numberOfLines={1}>{log.subject_name || trackLabel(log.study_track)} · {log.review_due_date}</Text></View><Button label={reviewingId === log.id ? "সেভ…" : "পড়েছি"} icon="check" compact variant="ghost" onPress={() => void markReviewed(log)} disabled={!online || Boolean(reviewingId)} /></View>)}{reviewError && <Text style={styles.reviewError}>{reviewError}</Text>}</Panel></>}
      {data.logs.length === 0 ? <EmptyState icon="chart" title="কোনো সেভ করা study log নেই" body="এখানে কোনো উদাহরণ chart বা কৃত্রিম সময় দেখানো হয় না। প্রথম আসল log যোগ করলে সারাংশ তৈরি হবে।" action={<Button label="লগ যোগ করুন" icon="plus" compact variant="ghost" onPress={() => setAdding(true)} disabled={!online} />} /> : <>
        <SectionTitle eyebrow="BY TRACK" title="সেভ করা সময়" />
        <TimeBars rows={rows} />
        <SectionTitle eyebrow="BY SUBJECT" title="বাস্তব study time" />
        <TimeBars rows={subjectRows} soft />
        <SectionTitle eyebrow="RECENT ARCHIVE" title="স্টাডি লগ" action={<StatusPill label={`${data.logs.length}টি`} tone="muted" />} />
        <View style={styles.logList}>{data.logs.slice(0, 8).map((log) => <Pressable key={log.id} onPress={() => setEditing(log)} style={({ pressed }) => [styles.logCard, pressed && styles.pressed]}><View style={styles.logIcon}><Icon name="clock" size={17} color={colors.primary} /></View><View style={styles.logCopy}><Text style={styles.logTopic} numberOfLines={1}>{log.topic}</Text><Text style={styles.logDetail} numberOfLines={1}>{log.subject_name || trackLabel(log.study_track)} · {formatDate(log.study_date, { day: "numeric", month: "short" })}</Text></View><View style={styles.logMinutes}><Text style={styles.logValue}>{formatMinutes(log.actual_minutes)}</Text><Icon name="edit" size={14} color={colors.textSubtle} /></View></Pressable>)}</View>
      </>}
    </>}
    <RecordModal visible={adding} collection="study_logs" onClose={() => setAdding(false)} />
    <RecordModal visible={Boolean(editing)} collection="study_logs" record={editing || undefined} onClose={() => setEditing(null)} />
  </ScreenFrame>;
}

function Summary({ icon, label, value, primary = false }: { icon: Parameters<typeof Icon>[0]["name"]; label: string; value: string; primary?: boolean }) {
  return <View style={[styles.summary, primary && styles.summaryPrimary]}><View style={[styles.summaryIcon, primary && styles.summaryIconPrimary]}><Icon name={icon} size={17} color={primary ? colors.primaryDeep : colors.primary} /></View><Text style={[styles.summaryValue, primary && styles.summaryValuePrimary]} numberOfLines={1}>{value}</Text><Text style={[styles.summaryLabel, primary && styles.summaryLabelPrimary]}>{label}</Text></View>;
}

function TimeBars({ rows, soft = false }: { rows: TimeRow[]; soft?: boolean }) {
  const highest = Math.max(...rows.map((row) => row.value), 1);
  if (!rows.length) return <Panel><Text style={styles.muted}>এই অংশে দেখানোর মতো কোনো সেভ করা সময় নেই।</Text></Panel>;
  return <Panel style={[styles.bars, soft && styles.barsSoft]}>{rows.map((row, index) => <View key={row.label} style={styles.barRow}><View style={styles.barHeading}><Text style={styles.barLabel} numberOfLines={1}>{row.label}</Text><Text style={styles.barValue}>{formatMinutes(row.value)}</Text></View><View style={styles.barTrack}><View style={[styles.barFill, index % 2 === 1 && styles.barFillAlt, { width: `${Math.max(4, (row.value / highest) * 100)}%` }]} /></View></View>)}</Panel>;
}

const styles = StyleSheet.create({
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", gap: 12 }, eyebrow: { color: colors.primary, fontSize: 9, fontWeight: "900", letterSpacing: 1.25 }, title: { color: colors.text, fontSize: 27, fontWeight: "900", letterSpacing: -0.7, marginTop: 3 }, subtitle: { color: colors.textMuted, fontSize: 12, marginTop: 5, maxWidth: 270, lineHeight: 18 },
  summaryGrid: { flexDirection: "row", gap: 8 }, summary: { flex: 1, minHeight: 112, padding: 10, borderRadius: radii.medium, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.paper, justifyContent: "space-between", ...shadow }, summaryPrimary: { backgroundColor: colors.accentSoft, borderColor: "#C7E4A5" }, summaryIcon: { width: 27, height: 27, borderRadius: 9, alignItems: "center", justifyContent: "center", backgroundColor: colors.panelStrong }, summaryIconPrimary: { backgroundColor: colors.accent }, summaryValue: { color: colors.text, fontSize: 12, fontWeight: "900" }, summaryValuePrimary: { color: colors.primaryDeep }, summaryLabel: { color: colors.textMuted, fontSize: 9, lineHeight: 13 }, summaryLabelPrimary: { color: colors.primaryDim },
  bars: { gap: 14, backgroundColor: colors.paper }, barsSoft: { backgroundColor: colors.paperWarm }, barRow: { gap: 7 }, barHeading: { flexDirection: "row", justifyContent: "space-between", gap: 12 }, barLabel: { flex: 1, color: colors.text, fontSize: 12, fontWeight: "800" }, barValue: { color: colors.primary, fontSize: 11, fontWeight: "800" }, barTrack: { height: 7, borderRadius: 4, backgroundColor: "#E4EEE1", overflow: "hidden" }, barFill: { height: "100%", borderRadius: 4, backgroundColor: colors.primary }, barFillAlt: { backgroundColor: "#93B84C" },
  reviewPanel: { paddingVertical: 2, backgroundColor: "#FFF9E9", borderColor: "#ECDFAF" }, reviewRow: { minHeight: 63, flexDirection: "row", alignItems: "center", gap: 9, paddingVertical: 9 }, reviewRule: { borderBottomWidth: 1, borderBottomColor: "#E9DEBA" }, reviewMarker: { width: 29, height: 29, borderRadius: 9, backgroundColor: colors.warningSoft, alignItems: "center", justifyContent: "center" }, reviewCopy: { flex: 1, gap: 4 }, reviewTopic: { color: colors.text, fontSize: 13, fontWeight: "800" }, reviewDetail: { color: colors.textMuted, fontSize: 10 }, reviewError: { color: colors.danger, fontSize: 12, marginTop: 6 },
  logList: { gap: 8 }, logCard: { minHeight: 68, padding: 11, flexDirection: "row", alignItems: "center", gap: 10, borderWidth: 1, borderColor: colors.border, borderRadius: radii.medium, backgroundColor: colors.paper, ...shadow }, logIcon: { width: 36, height: 36, borderRadius: 11, backgroundColor: colors.accentSoft, alignItems: "center", justifyContent: "center" }, logCopy: { flex: 1, gap: 3 }, logTopic: { color: colors.text, fontSize: 13, fontWeight: "800" }, logDetail: { color: colors.textMuted, fontSize: 10 }, logMinutes: { alignItems: "flex-end", gap: 3, maxWidth: 83 }, logValue: { color: colors.primary, fontSize: 10, fontWeight: "800", textAlign: "right" }, muted: { color: colors.textMuted, fontSize: 12 }, pressed: { transform: [{ scale: 0.985 }], opacity: 0.84 },
});
