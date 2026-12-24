import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { StatusBar } from "expo-status-bar";
import { BrandMark } from "./BrandMark";
import { Icon } from "./Icon";
import { StudyIllustration } from "./StudyIllustration";
import { Button, Panel, StatusPill } from "./Ui";
import { colors, radii } from "../theme";
import { googleClientIsConfigured } from "../lib/auth";
import { isApiConfigured } from "../config";
import type { MobileSnapshot } from "../types";

type GateProps = { busy?: boolean; error?: string | null; onAuthorize: () => void; reauthorize?: boolean };

function Shell({ children }: { children: React.ReactNode }) {
  return <LinearGradient colors={["#063F2B", "#075333", "#06442C"]} style={styles.shell}><StatusBar style="light" /><View style={styles.ringOne} /><View style={styles.ringTwo} /><View style={styles.paperFold} />{children}</LinearGradient>;
}

export function StartupScreen() { return <Shell><View style={styles.center}><BrandMark compact size={76} /><ActivityIndicator color={colors.accent} size="large" /><Text style={styles.loading}>আপনার ব্যক্তিগত study desk প্রস্তুত হচ্ছে…</Text></View></Shell>; }

export function AuthorizationGate({ busy, error, onAuthorize, reauthorize }: GateProps) {
  const configured = isApiConfigured && googleClientIsConfigured();
  return <Shell><View style={styles.gate}><View style={styles.brandScene}><BrandMark compact size={70} /><StudyIllustration size={126} /></View><View style={styles.intro}><StatusPill label="PRIVATE ANDROID COMPANION" tone="success" icon="lock" /><Text style={styles.title}>{reauthorize ? "আবার নিরাপদে সংযুক্ত করুন" : "তোমার পড়ার\nনিজস্ব জায়গা।"}</Text><Text style={styles.body}>Google owner account দিয়ে অনুমোদন করুন। এই ফোনে fingerprint, face অথবা device PIN ছাড়া planner খোলা যাবে না।</Text></View><Panel style={styles.features}><Text style={styles.featuresTitle}>যা সুরক্ষিত থাকবে</Text><Feature icon="lock" text="Server-side owner email verification" /><Feature icon="offline" text="শেষ সফল sync-এর read-only offline cache" /><Feature icon="bell" text="রুটিন ও review-এর ব্যক্তিগত reminder" /></Panel>{!configured && <Panel style={styles.setup}><Icon name="settings" size={20} color={colors.warning} /><View style={styles.setupCopy}><Text style={styles.setupTitle}>সংযোগ সেটআপ প্রয়োজন</Text><Text style={styles.setupBody}>এই build-এ public server URL বা Android Google Client ID দেওয়া হয়নি। mobile/.env এবং server environment আগে সেট করুন—কোনো গোপন তথ্য APK-তে দেবেন না।</Text></View></Panel>}{error && <Text style={styles.error}>{error}</Text>}<Button label={busy ? "অনুমোদন হচ্ছে…" : reauthorize ? "Google দিয়ে পুনঃসংযোগ" : "Google দিয়ে শুরু করুন"} icon="lock" onPress={onAuthorize} disabled={busy || !configured} /><Text style={styles.fine}>Omor Faruk · Personal Study Desk{`\n`}কোনো password, OAuth secret বা MongoDB credential এই app-এ নেই।</Text></View></Shell>;
}

export function LockScreen({ onUnlock, busy, error, cache }: { onUnlock: () => void; busy?: boolean; error?: string | null; cache: MobileSnapshot | null }) {
  const synced = cache?.syncedAt ? new Intl.DateTimeFormat("bn-BD", { dateStyle: "medium", timeStyle: "short" }).format(new Date(cache.syncedAt)) : null;
  return <Shell><View style={styles.lock}><BrandMark compact size={66} /><View style={styles.lockPaper}><View style={styles.lockRing}><Icon name="lock" size={33} color={colors.primaryDeep} /></View><Text style={styles.lockTitle}>Study desk লক করা আছে</Text><Text style={styles.lockBody}>চালিয়ে যেতে fingerprint, face অথবা আপনার ফোনের PIN দিয়ে পরিচয় নিশ্চিত করুন।</Text>{synced && <StatusPill label={`শেষ sync: ${synced}`} tone="muted" icon="offline" />}{error && <Text style={styles.error}>{error}</Text>}<Button label={busy ? "যাচাই হচ্ছে…" : "Unlock করুন"} icon="lock" onPress={onUnlock} disabled={busy} /><Pressable onPress={onUnlock} style={styles.smallUnlock}><Text style={styles.smallUnlockText}>Device credential ব্যবহার করুন</Text></Pressable></View></View></Shell>;
}

function Feature({ icon, text }: { icon: Parameters<typeof Icon>[0]["name"]; text: string }) { return <View style={styles.feature}><View style={styles.featureIcon}><Icon name={icon} size={17} color={colors.primary} /></View><Text style={styles.featureText}>{text}</Text></View>; }

const styles = StyleSheet.create({
  shell: { flex: 1, padding: 23, justifyContent: "center", overflow: "hidden" },
  ringOne: { position: "absolute", width: 330, height: 330, borderRadius: 165, right: -190, top: -120, borderWidth: 1, borderColor: "rgba(232,247,213,0.25)" },
  ringTwo: { position: "absolute", width: 270, height: 270, borderRadius: 135, left: -170, bottom: -105, borderWidth: 22, borderColor: "rgba(201,227,162,0.07)" },
  paperFold: { position: "absolute", width: 170, height: 170, right: -76, bottom: 48, backgroundColor: "rgba(255,253,247,0.07)", transform: [{ rotate: "31deg" }] },
  center: { alignItems: "center", gap: 19 }, loading: { color: "#D5EAD7", fontSize: 13, fontWeight: "700" },
  gate: { gap: 16, maxWidth: 430, alignSelf: "center", width: "100%" }, brandScene: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", minHeight: 89 }, intro: { gap: 10 }, title: { color: colors.paper, fontSize: 31, fontWeight: "900", letterSpacing: -1.0, lineHeight: 36 }, body: { color: "#CCE2D0", fontSize: 13, lineHeight: 21, maxWidth: 360 },
  features: { gap: 11, padding: 15, backgroundColor: "rgba(255,253,247,0.96)", borderColor: "rgba(255,255,255,0.55)" }, featuresTitle: { color: colors.text, fontSize: 12, fontWeight: "900", letterSpacing: .45 }, feature: { flexDirection: "row", gap: 10, alignItems: "center" }, featureIcon: { width: 33, height: 33, borderRadius: 10, alignItems: "center", justifyContent: "center", backgroundColor: colors.accentSoft }, featureText: { flex: 1, color: colors.textMuted, fontSize: 11, lineHeight: 16, fontWeight: "600" },
  setup: { flexDirection: "row", gap: 10, padding: 13, backgroundColor: colors.warningSoft, borderColor: "#E9D584" }, setupCopy: { flex: 1, gap: 4 }, setupTitle: { color: colors.warning, fontSize: 13, fontWeight: "800" }, setupBody: { color: colors.textMuted, fontSize: 11, lineHeight: 17 }, error: { color: "#FFD6D9", fontSize: 12, textAlign: "center", lineHeight: 18 }, fine: { color: "#B2CDB8", fontSize: 10, textAlign: "center", lineHeight: 16 },
  lock: { maxWidth: 390, width: "100%", alignSelf: "center", alignItems: "center", gap: 17 }, lockPaper: { width: "100%", alignItems: "center", gap: 15, borderRadius: radii.large, padding: 24, backgroundColor: colors.paper, borderWidth: 1, borderColor: "rgba(255,255,255,0.6)" }, lockRing: { width: 78, height: 78, borderRadius: 22, borderWidth: 1, borderColor: "#B6D8B8", backgroundColor: colors.accent, alignItems: "center", justifyContent: "center", marginTop: 2 }, lockTitle: { color: colors.text, fontSize: 23, fontWeight: "900", letterSpacing: -0.5 }, lockBody: { color: colors.textMuted, fontSize: 13, lineHeight: 20, textAlign: "center", maxWidth: 290 }, smallUnlock: { minHeight: 28, justifyContent: "center", paddingHorizontal: 10 }, smallUnlockText: { color: colors.primary, fontWeight: "800", fontSize: 12 },
});
