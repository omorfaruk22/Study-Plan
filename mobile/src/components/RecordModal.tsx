import { useEffect, useMemo, useState } from "react";
import { Alert, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import type { OwnerCollection } from "../PlannerContext";
import { usePlanner } from "../PlannerContext";
import { colors, radii } from "../theme";
import { Icon } from "./Icon";
import { Button, StatusPill } from "./Ui";

type Source = Record<string, unknown> & { id?: string };

type Props = { visible: boolean; collection: OwnerCollection; record?: Source | null; onClose: () => void; title?: string };

type Field = { key: string; label: string; hint?: string; multiline?: boolean; numeric?: boolean };

const fields: Record<OwnerCollection, Field[]> = {
  subjects: [
    { key: "name", label: "বিষয়ের নাম" }, { key: "category", label: "বিভাগ / category" },
    { key: "code", label: "কোড (ঐচ্ছিক)" }, { key: "color", label: "রঙের hex (ঐচ্ছিক)", hint: "যেমন #08784A" },
  ],
  weekly_routine: [
    { key: "day", label: "দিন" , hint: "যেমন সোমবার বা প্রতিদিন" }, { key: "start_time", label: "শুরুর সময়", hint: "24-hour, যেমন 14:30" },
    { key: "end_time", label: "শেষের সময়", hint: "24-hour, যেমন 15:30" }, { key: "title", label: "রুটিনের শিরোনাম" },
    { key: "category", label: "বিভাগ / category" }, { key: "subject_name", label: "বিষয়ের নাম (ঐচ্ছিক)" },
    { key: "sort_order", label: "ক্রম (ঐচ্ছিক)", numeric: true }, { key: "notes", label: "নোট (ঐচ্ছিক)", multiline: true },
  ],
  study_tasks: [
    { key: "title", label: "কাজের শিরোনাম" }, { key: "subject_name", label: "বিষয়ের নাম (ঐচ্ছিক)" },
    { key: "task_type", label: "ধরন (ঐচ্ছিক)" }, { key: "due_date", label: "শেষ তারিখ (ঐচ্ছিক)", hint: "YYYY-MM-DD" },
    { key: "priority", label: "অগ্রাধিকার (ঐচ্ছিক)" }, { key: "status", label: "অবস্থা (ঐচ্ছিক)" },
    { key: "notes", label: "নোট (ঐচ্ছিক)", multiline: true },
  ],
  study_logs: [
    { key: "study_date", label: "পড়ার তারিখ", hint: "YYYY-MM-DD" }, { key: "subject_name", label: "বিষয়ের নাম (ঐচ্ছিক)" },
    { key: "topic", label: "টপিক" }, { key: "study_track", label: "ট্র্যাক (ঐচ্ছিক)", hint: "academic / duet_department / duet_non_department" },
    { key: "planned_minutes", label: "পরিকল্পিত মিনিট (ঐচ্ছিক)", numeric: true }, { key: "actual_minutes", label: "সেভ করা বাস্তব মিনিট (ঐচ্ছিক)", numeric: true },
    { key: "status", label: "অবস্থা (ঐচ্ছিক)" }, { key: "understanding", label: "বোঝাপড়া ১–৫ (ঐচ্ছিক)", numeric: true },
    { key: "review_due_date", label: "রিভিউ তারিখ (ঐচ্ছিক)", hint: "YYYY-MM-DD" }, { key: "last_reviewed_date", label: "শেষ রিভিউ (ঐচ্ছিক)", hint: "YYYY-MM-DD" },
    { key: "notes", label: "নোট (ঐচ্ছিক)", multiline: true },
  ],
};

const nullable = new Set(["code", "color", "subject_name", "due_date", "notes", "review_due_date", "last_reviewed_date"]);
const numeric = new Set(["sort_order", "planned_minutes", "actual_minutes", "understanding"]);

function displayTitle(collection: OwnerCollection) {
  return collection === "subjects" ? "বিষয়" : collection === "weekly_routine" ? "রুটিন" : collection === "study_tasks" ? "কাজ" : "স্টাডি লগ";
}

function initialValues(collection: OwnerCollection, record?: Source | null) {
  return Object.fromEntries(fields[collection].map((field) => [field.key, record?.[field.key] === null || record?.[field.key] === undefined ? "" : String(record[field.key])])) as Record<string, string>;
}

export function RecordModal({ visible, collection, record, onClose, title }: Props) {
  const { online, saveRecord, deleteRecord, snapshot } = usePlanner();
  const [values, setValues] = useState<Record<string, string>>({});
  const [selectedSubjectId, setSelectedSubjectId] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const edit = Boolean(record?.id);
  const formFields = useMemo(() => fields[collection], [collection]);

  useEffect(() => {
    if (visible) {
      setValues(initialValues(collection, record));
      setSelectedSubjectId(typeof record?.subject_id === "string" ? record.subject_id : "");
      setMessage(null);
      setSaving(false);
    }
  }, [collection, record, visible]);

  const save = async () => {
    if (!online) { setMessage("অফলাইনে পরিবর্তন সংরক্ষণ করা যায় না।"); return; }
    const body: Record<string, unknown> = {};
    for (const field of formFields) {
      const raw = values[field.key]?.trim() || "";
      if (numeric.has(field.key)) {
        if (raw) body[field.key] = Number(raw);
      } else if (nullable.has(field.key)) {
        body[field.key] = raw || null;
      } else if (raw) body[field.key] = raw;
    }
    if (collection !== "subjects") {
      const linkedSubject = snapshot?.subjects.find((subject) => subject.id === selectedSubjectId);
      if (linkedSubject) {
        body.subject_id = linkedSubject.id;
        body.subject_name = linkedSubject.name;
      } else if (selectedSubjectId === "") {
        body.subject_id = null;
      }
    }
    setSaving(true); setMessage(null);
    try { await saveRecord(collection, record?.id || null, body); onClose(); }
    catch (error) { setMessage(error instanceof Error ? error.message : "সংরক্ষণ করা যায়নি।"); }
    finally { setSaving(false); }
  };

  const remove = () => {
    if (!record?.id) return;
    Alert.alert(`${displayTitle(collection)} মুছবেন?`, "এই পরিবর্তন সরাসরি আপনার লাইভ study data-তে হবে।", [
      { text: "বাতিল", style: "cancel" },
      { text: "মুছুন", style: "destructive", onPress: async () => {
        setSaving(true); setMessage(null);
        try { await deleteRecord(collection, record.id!); onClose(); }
        catch (error) { setMessage(error instanceof Error ? error.message : "মুছে ফেলা যায়নি।"); }
        finally { setSaving(false); }
      } },
    ]);
  };

  return <Modal transparent animationType="slide" visible={visible} onRequestClose={onClose}>
    <View style={styles.backdrop}><KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={styles.keyboard}>
      <View style={styles.sheet}>
        <View style={styles.grabber} />
        <View style={styles.heading}><View><Text style={styles.title}>{title || `${edit ? "সম্পাদনা" : "যোগ করুন"} · ${displayTitle(collection)}`}</Text><Text style={styles.subtitle}>শুধু আপনার সংরক্ষিত লাইভ data-তেই পরিবর্তন হবে</Text></View><Pressable onPress={onClose} style={styles.close}><Icon name="close" size={20} color={colors.textMuted} /></Pressable></View>
        {!online && <StatusPill label="অফলাইনে সম্পাদনা বন্ধ" tone="warning" icon="offline" />}
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.form} showsVerticalScrollIndicator={false}>
          {collection !== "subjects" && snapshot?.subjects.length ? <View style={styles.field}><Text style={styles.label}>বিদ্যমান বিষয়ের সঙ্গে সংযোগ (ঐচ্ছিক)</Text><ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.subjectChoices}><Pressable disabled={!online} onPress={() => setSelectedSubjectId("")} style={[styles.subjectChoice, !selectedSubjectId && styles.subjectChoiceActive, !online && styles.choiceDisabled]}><Text style={[styles.subjectChoiceText, !selectedSubjectId && styles.subjectChoiceTextActive]}>কোনো সংযোগ নয়</Text></Pressable>{snapshot.subjects.map((subject) => <Pressable disabled={!online} key={subject.id} onPress={() => setSelectedSubjectId(subject.id)} style={[styles.subjectChoice, selectedSubjectId === subject.id && styles.subjectChoiceActive, !online && styles.choiceDisabled]}><Text style={[styles.subjectChoiceText, selectedSubjectId === subject.id && styles.subjectChoiceTextActive]}>{subject.name}</Text></Pressable>)}</ScrollView></View> : null}
          {formFields.map((field) => <View key={field.key} style={styles.field}><Text style={styles.label}>{field.label}</Text><TextInput
            value={values[field.key] || ""} onChangeText={(value) => setValues((current) => ({ ...current, [field.key]: value }))}
            placeholder={field.hint || field.label} placeholderTextColor={colors.textSubtle} style={[styles.input, field.multiline && styles.textarea]}
            multiline={field.multiline} keyboardType={field.numeric ? "numeric" : "default"} autoCapitalize="none" editable={online}
          /></View>)}
          {message && <Text style={styles.error}>{message}</Text>}
          <View style={styles.actions}><Button label={saving ? "সংরক্ষণ হচ্ছে…" : "সংরক্ষণ করুন"} icon="check" onPress={save} disabled={saving || !online} />{edit && <Button label="মুছুন" icon="trash" variant="danger" onPress={remove} disabled={saving || !online} />}</View>
        </ScrollView>
      </View>
    </KeyboardAvoidingView></View>
  </Modal>;
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: colors.overlay, justifyContent: "flex-end" },
  keyboard: { maxHeight: "94%" },
  sheet: { backgroundColor: colors.paper, borderTopLeftRadius: 28, borderTopRightRadius: 28, borderWidth: 1, borderColor: "#C8DDC9", paddingHorizontal: 18, paddingBottom: 24, maxHeight: "94%" },
  grabber: { width: 40, height: 4, borderRadius: 2, backgroundColor: "#A5B9A9", alignSelf: "center", marginVertical: 11 },
  heading: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", gap: 12, marginBottom: 14 },
  title: { color: colors.text, fontWeight: "900", fontSize: 19, letterSpacing: -0.25 },
  subtitle: { color: colors.textMuted, fontSize: 11, marginTop: 4, maxWidth: 270, lineHeight: 16 },
  close: { height: 36, width: 36, borderRadius: 11, alignItems: "center", justifyContent: "center", backgroundColor: colors.panelStrong, borderWidth: 1, borderColor: colors.border },
  form: { gap: 13, paddingTop: 14, paddingBottom: 4 },
  field: { gap: 6 },
  label: { color: colors.textMuted, fontSize: 12, fontWeight: "800" },
  subjectChoices: { gap: 8, paddingRight: 10 },
  subjectChoice: { minHeight: 35, paddingHorizontal: 11, borderRadius: radii.pill, borderWidth: 1, borderColor: colors.border, justifyContent: "center", backgroundColor: colors.paperWarm },
  subjectChoiceActive: { backgroundColor: colors.accentSoft, borderColor: colors.primary },
  choiceDisabled: { opacity: 0.45 },
  subjectChoiceText: { color: colors.textMuted, fontSize: 11, fontWeight: "700" },
  subjectChoiceTextActive: { color: colors.primaryDeep },
  input: { color: colors.text, fontSize: 14, backgroundColor: "#FFFEFA", borderWidth: 1, borderColor: colors.border, borderRadius: radii.small, minHeight: 45, paddingHorizontal: 13, paddingVertical: 10 },
  textarea: { minHeight: 94, textAlignVertical: "top" },
  error: { color: colors.danger, fontSize: 13, lineHeight: 19 },
  actions: { gap: 9, marginTop: 4 },
});
