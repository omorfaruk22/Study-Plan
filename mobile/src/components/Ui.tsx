import type { ReactNode } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from "react-native";
import { colors, radii, shadow } from "../theme";
import { Icon, type IconName } from "./Icon";

type ButtonProps = { label: string; onPress?: () => void; icon?: IconName; variant?: "primary" | "ghost" | "danger"; disabled?: boolean; compact?: boolean };

export function Button({ label, onPress, icon, variant = "primary", disabled, compact }: ButtonProps) {
  const isPrimary = variant === "primary";
  const isDanger = variant === "danger";
  return <Pressable
    accessibilityRole="button"
    onPress={onPress}
    disabled={disabled}
    style={({ pressed }) => [styles.button, compact && styles.buttonCompact, isPrimary && styles.buttonPrimary, variant === "ghost" && styles.buttonGhost, isDanger && styles.buttonDanger, disabled && styles.disabled, pressed && !disabled && styles.pressed]}
  >
    {icon && <Icon name={icon} size={compact ? 16 : 18} color={isPrimary ? colors.background : isDanger ? colors.danger : colors.primary} />}
    <Text style={[styles.buttonText, compact && styles.buttonTextCompact, isPrimary && styles.buttonTextPrimary, isDanger && styles.buttonTextDanger]}>{label}</Text>
  </Pressable>;
}

export function SectionTitle({ eyebrow, title, action }: { eyebrow?: string; title: string; action?: ReactNode }) {
  return <View style={styles.sectionHeader}><View style={styles.sectionCopy}>{eyebrow && <Text style={styles.eyebrow}>{eyebrow}</Text>}<Text style={styles.sectionTitle}>{title}</Text></View>{action}</View>;
}

export function Panel({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.panel, style]}>{children}</View>;
}

export function StatusPill({ label, tone = "default", icon }: { label: string; tone?: "default" | "success" | "warning" | "muted" | "danger"; icon?: IconName }) {
  const toneStyle = tone === "success" ? styles.pillSuccess : tone === "warning" ? styles.pillWarning : tone === "danger" ? styles.pillDanger : tone === "muted" ? styles.pillMuted : styles.pillDefault;
  const textStyle = tone === "success" ? styles.pillTextSuccess : tone === "warning" ? styles.pillTextWarning : tone === "danger" ? styles.pillTextDanger : tone === "muted" ? styles.pillTextMuted : styles.pillTextDefault;
  return <View style={[styles.pill, toneStyle]}>{icon && <Icon name={icon} size={13} color={tone === "warning" ? colors.warning : tone === "danger" ? colors.danger : tone === "muted" ? colors.textSubtle : colors.primary} />}<Text style={[styles.pillText, textStyle]}>{label}</Text></View>;
}

export function EmptyState({ icon = "spark", title, body, action }: { icon?: IconName; title: string; body: string; action?: ReactNode }) {
  return <View style={styles.empty}><View style={styles.emptyIcon}><Icon name={icon} size={27} color={colors.accent} /></View><Text style={styles.emptyTitle}>{title}</Text><Text style={styles.emptyBody}>{body}</Text>{action && <View style={styles.emptyAction}>{action}</View>}</View>;
}

export function LoadingState({ label = "তথ্য প্রস্তুত করা হচ্ছে…" }: { label?: string }) {
  return <View style={styles.loading}><ActivityIndicator color={colors.primary} /><Text style={styles.loadingText}>{label}</Text></View>;
}

export function Divider() { return <View style={styles.divider} />; }

const styles = StyleSheet.create({
  button: { minHeight: 46, paddingHorizontal: 17, borderRadius: radii.pill, alignItems: "center", justifyContent: "center", flexDirection: "row", gap: 8, borderWidth: 1 },
  buttonCompact: { minHeight: 36, paddingHorizontal: 12 },
  buttonPrimary: { backgroundColor: colors.primary, borderColor: colors.primary, ...shadow },
  buttonGhost: { borderColor: colors.borderBright, backgroundColor: "rgba(0,230,118,0.05)" },
  buttonDanger: { borderColor: "rgba(255,125,136,0.38)", backgroundColor: "rgba(255,125,136,0.07)" },
  disabled: { opacity: 0.43 }, pressed: { transform: [{ scale: 0.98 }], opacity: 0.84 },
  buttonText: { color: colors.primary, fontSize: 14, fontWeight: "800" }, buttonTextCompact: { fontSize: 12 }, buttonTextPrimary: { color: colors.background }, buttonTextDanger: { color: colors.danger },
  sectionHeader: { flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between", gap: 10 }, sectionCopy: { flexShrink: 1, gap: 3 }, eyebrow: { color: colors.primary, fontSize: 10, letterSpacing: 1.25, fontWeight: "900", textTransform: "uppercase" }, sectionTitle: { color: colors.text, fontSize: 20, fontWeight: "800", letterSpacing: -0.2 },
  panel: { backgroundColor: colors.panelGlass, borderWidth: 1, borderColor: colors.border, borderRadius: radii.large, padding: 16 },
  pill: { minHeight: 26, paddingHorizontal: 9, borderRadius: radii.pill, flexDirection: "row", alignItems: "center", gap: 5, alignSelf: "flex-start", borderWidth: 1 },
  pillDefault: { backgroundColor: "rgba(0,230,118,0.10)", borderColor: "rgba(0,230,118,0.25)" }, pillSuccess: { backgroundColor: "rgba(184,255,98,0.11)", borderColor: "rgba(184,255,98,0.27)" }, pillWarning: { backgroundColor: "rgba(255,209,102,0.11)", borderColor: "rgba(255,209,102,0.27)" }, pillDanger: { backgroundColor: "rgba(255,125,136,0.11)", borderColor: "rgba(255,125,136,0.27)" }, pillMuted: { backgroundColor: "rgba(154,197,168,0.08)", borderColor: "rgba(154,197,168,0.18)" },
  pillText: { fontSize: 11, fontWeight: "800" }, pillTextDefault: { color: colors.primary }, pillTextSuccess: { color: colors.accent }, pillTextWarning: { color: colors.warning }, pillTextDanger: { color: colors.danger }, pillTextMuted: { color: colors.textMuted },
  empty: { paddingVertical: 27, paddingHorizontal: 18, alignItems: "center", justifyContent: "center", borderRadius: radii.medium, borderWidth: 1, borderStyle: "dashed", borderColor: colors.border, backgroundColor: "rgba(4,20,10,0.55)" }, emptyIcon: { width: 52, height: 52, borderRadius: 26, backgroundColor: "rgba(0,230,118,0.09)", alignItems: "center", justifyContent: "center", marginBottom: 11 }, emptyTitle: { color: colors.text, fontSize: 16, fontWeight: "800", textAlign: "center" }, emptyBody: { color: colors.textMuted, fontSize: 13, lineHeight: 20, textAlign: "center", marginTop: 7, maxWidth: 300 }, emptyAction: { marginTop: 15 },
  loading: { flex: 1, minHeight: 200, alignItems: "center", justifyContent: "center", gap: 12 }, loadingText: { color: colors.textMuted, fontSize: 14 }, divider: { height: 1, backgroundColor: colors.border, marginVertical: 2 },
});
