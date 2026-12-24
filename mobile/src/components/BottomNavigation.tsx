import { Pressable, StyleSheet, Text, View } from "react-native";
import type { AppScreen } from "../types";
import { colors, shadow } from "../theme";
import { Icon, type IconName } from "./Icon";

const items: { screen: AppScreen; label: string; icon: IconName }[] = [
  { screen: "home", label: "হোম", icon: "home" },
  { screen: "routine", label: "রুটিন", icon: "calendar" },
  { screen: "subjects", label: "বিষয়", icon: "book" },
  { screen: "tasks", label: "কাজ", icon: "check" },
  { screen: "settings", label: "আরও", icon: "settings" },
];

export function BottomNavigation({ active, onChange }: { active: AppScreen; onChange: (screen: AppScreen) => void }) {
  const selected = active === "notes" || active === "progress" ? "settings" : active;
  return <View pointerEvents="box-none" style={styles.wrap}><View style={styles.nav}>{items.map((item) => { const isActive = item.screen === selected; return <Pressable key={item.screen} onPress={() => onChange(item.screen)} style={({ pressed }) => [styles.item, isActive && styles.itemActive, pressed && styles.pressed]} accessibilityRole="tab" accessibilityState={{ selected: isActive }}><View style={[styles.iconSlot, isActive && styles.iconSlotActive]}><Icon name={item.icon} size={19} color={isActive ? colors.onPrimary : colors.textMuted} /></View><Text style={[styles.label, isActive && styles.labelActive]}>{item.label}</Text></Pressable>; })}</View></View>;
}

const styles = StyleSheet.create({
  wrap: { position: "absolute", left: 0, right: 0, bottom: 0, paddingHorizontal: 13, paddingBottom: 10, paddingTop: 18, backgroundColor: "rgba(246,243,233,0.82)" },
  nav: { minHeight: 65, backgroundColor: colors.paper, borderWidth: 1, borderColor: colors.border, borderRadius: 19, flexDirection: "row", alignItems: "center", paddingHorizontal: 4, ...shadow },
  item: { flex: 1, minHeight: 53, justifyContent: "center", alignItems: "center", gap: 3, borderRadius: 14 },
  itemActive: { backgroundColor: colors.panelStrong }, iconSlot: { width: 28, height: 26, alignItems: "center", justifyContent: "center", borderRadius: 9 }, iconSlotActive: { backgroundColor: colors.primary },
  label: { color: colors.textSubtle, fontSize: 9, fontWeight: "800" }, labelActive: { color: colors.primaryDeep }, pressed: { opacity: 0.8, transform: [{ scale: 0.96 }] },
});
