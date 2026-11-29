import { useEffect, useState } from "react";
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { BrandMark } from "../components/BrandMark";
import { Icon } from "../components/Icon";
import { ScreenFrame } from "../components/ScreenFrame";
import { Button, Panel, SectionTitle, StatusPill } from "../components/Ui";
import { usePlanner } from "../PlannerContext";
import { colors, radii } from "../theme";
import { formatMinutes } from "../lib/date";
import { notificationPermissionStatus } from "../lib/notifications";

export function SettingsScreen() {
  const { snapshot, session, online, syncing, syncError, refresh, saveGoals, signIn, signOut, setActiveScreen } = usePlanner();
  const [values, setValues] = useState({ academic_minutes: "", duet_department_minutes: "", duet_non_department_minutes: "" });
  const [editingGoals, setEditingGoals] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notifications, setNotifications] = useState<boolean | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  useEffect(() => { if (snapshot) setValues({ academic_minutes: String(snapshot.goals.academic_minutes), duet_department_minutes: String(snapshot.goals.duet_department_minutes), duet_non_department_minutes: String(snapshot.goals.duet_non_department_minutes) }); }, [snapshot]);
  useEffect(() => { void notificationPermissionStatus().then(setNotifications).catch(() => setNotifications(false)); }, []);

  const save = async () => {
    setSaving(true); setMessage(null);
    try { await saveGoals({ academic_minutes: Number(values.academic_minutes), duet_department_minutes: Number(values.duet_department_minutes), duet_non_department_minutes: Number(values.duet_non_department_minutes) }); setEditingGoals(false); }
    catch (error) { setMessage(error instanceof Error ? error.message : "লক্ষ্য সংরক্ষণ করা যায়নি।"); }
    finally { setSaving(false); }
  };
  const requestSignOut = () => Alert.alert("এই ডিভাইস থেকে sign out করবেন?", "সেভ করা offline cache ও local reminders-ও মুছে যাবে।", [{ text: "বাতিল", style: "cancel" }, { text: "Sign out", style: "destructive", onPress: () => void signOut() }]);
  const syncLabel = snapshot?.syncedAt ? new Intl.DateTimeFormat("bn-BD", { dateStyle: "medium", timeStyle: "short" }).format(new Date(snapshot.syncedAt)) : "এখনো sync হয়নি";

  return <ScreenFrame>
    <View style={styles.hero}><BrandMark size={54} /><View><Text style={styles.eyebrow}>PRIVATE OWNER SPACE</Text><Text style={styles.name}>Omor Faruk</Text><Text style={styles.email}>{session?.email || "পুনরায় Google sign-in প্রয়োজন"}</Text></View></View>
    <Panel style={styles.statusPanel}><View style={styles.statusTop}><View><Text style={styles.statusTitle}>Sync & Offline cache</Text><Text style={styles.statusDetail}>শেষ সফল sync: {syncLabel}</Text></View><StatusPill label={online ? "Online" : "Offline"} tone={online ? "success" : "warning"} icon={online ? "wifi" : "offline"} /></View><View style={styles.statusButtons}><Button label={syncing ? "Sync হচ্ছে…" : "এখন sync করুন"} icon="refresh" compact onPress={() => void refresh()} disabled={!online || syncing || !session} /><Button label={session ? "আবার sign-in" : "Google sign-in"} icon="lock" compact variant="ghost" onPress={() => void signIn()} disabled={!online} /></View>{syncError && <Text style={styles.error}>{syncError}</Text>}</Panel>
    <SectionTitle eyebrow="SECURITY" title="আপনার privacy" />
    <Panel style={styles.settingsList}><Setting icon="lock" title="প্রতিবার screen lock" detail="প্রতিবার app খোলার বা আবার সামনে আসার সময় fingerprint, face বা device PIN লাগে।" /><Rule /><Setting icon="bell" title="পড়ার স্মরণিকা" detail={notifications ? "Notification অনুমতি দেওয়া আছে। Routine শুরু হওয়ার ১৫ মিনিট আগে ও প্রতিদিন ৮:০০ AM-এ review reminder।" : "Notification অনুমতি এখনো দেওয়া হয়নি। পরের সফল sync-এ অনুমতি চাইবে।"} /><Rule /><Setting icon="offline" title="Offline mode" detail="শুধু শেষ সফল sync-এর data দেখা যায়। Offline অবস্থায় কোনো save বা edit হয় না।" /></Panel>
    <SectionTitle eyebrow="DAILY GOALS" title="সংরক্ষিত লক্ষ্য" action={<Button label={editingGoals ? "বাতিল" : "সম্পাদনা"} compact variant="ghost" icon={editingGoals ? "close" : "edit"} onPress={() => { setEditingGoals((value) => !value); setMessage(null); }} disabled={!snapshot || !online} />} />
    <Panel style={styles.goals}>{([ ["Academic", "academic_minutes"], ["DUET Department", "duet_department_minutes"], ["DUET Non-Department", "duet_non_department_minutes"] ] as const).map(([label, key], index) => <View key={key} style={[styles.goalRow, index < 2 && styles.rule]}><View style={styles.goalCopy}><Text style={styles.goalTitle}>{label}</Text><Text style={styles.goalDetail}>{editingGoals ? "মিনিটে লক্ষ্য দিন" : snapshot ? formatMinutes(snapshot.goals[key]) : "Sync অপেক্ষায়"}</Text></View>{editingGoals ? <TextInput value={values[key]} onChangeText={(value) => setValues((current) => ({ ...current, [key]: value }))} keyboardType="numeric" style={styles.goalInput} placeholder="0" placeholderTextColor={colors.textSubtle} editable={online} /> : <Icon name="target" size={19} color={colors.primary} />}</View>)}{editingGoals && <View style={styles.goalSave}><Button label={saving ? "সংরক্ষণ হচ্ছে…" : "লক্ষ্য সংরক্ষণ করুন"} icon="check" onPress={() => void save()} disabled={saving || !online} />{message && <Text style={styles.error}>{message}</Text>}</View>}</Panel>
    <SectionTitle eyebrow="MORE" title="Workspace" />
    <Panel style={styles.settingsList}><Link icon="note" label="Source-based নোট" onPress={() => setActiveScreen("notes")} /><Rule /><Link icon="chart" label="বাস্তব study time" onPress={() => setActiveScreen("progress")} /><Rule /><Link icon="calendar" label="রুটিন ও ক্যালেন্ডার" onPress={() => setActiveScreen("routine")} /></Panel>
    <Button label="এই ডিভাইস থেকে Sign out" icon="logout" variant="danger" onPress={requestSignOut} />
    <Text style={styles.footer}>Omor Faruk · Personal Study Planner{`\n`}কোনো password, OAuth secret বা MongoDB credential এই app-এ রাখা হয় না।</Text>
  </ScreenFrame>;
}

function Setting({ icon, title, detail }: { icon: Parameters<typeof Icon>[0]["name"]; title: string; detail: string }) { return <View style={styles.setting}><View style={styles.settingIcon}><Icon name={icon} size={19} color={colors.primary} /></View><View style={styles.settingCopy}><Text style={styles.settingTitle}>{title}</Text><Text style={styles.settingDetail}>{detail}</Text></View></View>; }
function Link({ icon, label, onPress }: { icon: Parameters<typeof Icon>[0]["name"]; label: string; onPress: () => void }) { return <Pressable onPress={onPress} style={({ pressed }) => [styles.link, pressed && styles.pressed]}><Icon name={icon} size={20} color={colors.primary} /><Text style={styles.linkText}>{label}</Text><Icon name="chevron" size={18} color={colors.textSubtle} /></Pressable>; }
function Rule() { return <View style={styles.rule} />; }

const styles = StyleSheet.create({
  hero: { flexDirection: "row", gap: 13, alignItems: "center", paddingTop: 7 }, eyebrow: { color: colors.primary, fontSize: 10, fontWeight: "900", letterSpacing: 1.18 }, name: { color: colors.text, fontSize: 22, fontWeight: "900", marginTop: 2 }, email: { color: colors.textMuted, fontSize: 11, marginTop: 3 },
  statusPanel: { gap: 13 }, statusTop: { flexDirection: "row", justifyContent: "space-between", gap: 10, alignItems: "flex-start" }, statusTitle: { color: colors.text, fontSize: 15, fontWeight: "800" }, statusDetail: { color: colors.textMuted, fontSize: 11, marginTop: 4, maxWidth: 220 }, statusButtons: { flexDirection: "row", gap: 9, flexWrap: "wrap" }, error: { color: colors.warning, fontSize: 12, lineHeight: 18 },
  settingsList: { paddingVertical: 2 }, setting: { flexDirection: "row", gap: 11, paddingVertical: 12, alignItems: "flex-start" }, settingIcon: { width: 35, height: 35, borderRadius: 12, alignItems: "center", justifyContent: "center", backgroundColor: "rgba(0,230,118,0.09)" }, settingCopy: { flex: 1, gap: 4 }, settingTitle: { color: colors.text, fontSize: 14, fontWeight: "800" }, settingDetail: { color: colors.textMuted, fontSize: 12, lineHeight: 18 }, rule: { height: 1, backgroundColor: colors.border },
  goals: { paddingVertical: 3 }, goalRow: { minHeight: 63, flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 10, paddingVertical: 10 }, goalCopy: { flex: 1, gap: 4 }, goalTitle: { color: colors.text, fontSize: 14, fontWeight: "800" }, goalDetail: { color: colors.textMuted, fontSize: 11 }, goalInput: { height: 38, width: 76, borderRadius: 11, borderWidth: 1, borderColor: colors.borderBright, color: colors.accent, fontWeight: "800", textAlign: "center", backgroundColor: "rgba(0,230,118,0.05)" }, goalSave: { paddingTop: 10, gap: 8 },
  link: { flexDirection: "row", alignItems: "center", minHeight: 52, gap: 11 }, linkText: { flex: 1, color: colors.text, fontSize: 14, fontWeight: "700" }, footer: { color: colors.textSubtle, fontSize: 11, textAlign: "center", lineHeight: 17, marginTop: 2 }, pressed: { opacity: 0.77, transform: [{ scale: 0.99 }] },
});
