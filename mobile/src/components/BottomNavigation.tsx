import { Pressable, StyleSheet, Text, View } from "react-native";
import type { AppScreen } from "../types";
import { colors } from "../theme";
import { Icon, type IconName } from "./Icon";

const items: { screen: AppScreen; label: string; icon: IconName }[] = [
  { screen: "home", label: "হোম", icon: "home" },
  { screen: "routine", label: "রুটিন", icon: "calendar" },
  { screen: "subjects", label: "বিষয়", icon: "book" },
  { screen: "tasks", label: "কাজ", icon: "check" },
  { screen: "settings", label: "সেটিংস", icon: "settings" },
];

export function BottomNavigation({ active, onChange }: { active: AppScreen; onChange: (screen: AppScreen) => void }) {
  const selected = active === "notes" || active === "progress" ? "settings" : active;
  return <View style={styles.wrap}><View style={styles.nav}>{items.map((item) => { const isActive = item.screen === selected; return <Pressable key={item.screen} onPress={() => onChange(item.screen)} style={({ pressed }) => [styles.item, isActive && styles.itemActive, pressed && styles.pressed]} accessibilityRole="tab" accessibilityState={{ selected: isActive }}><Icon name={item.icon} size={21} color={isActive ? colors.background : colors.textSubtle} /><Text style={[styles.label, isActive && styles.labelActive]}>{item.label}</Text></Pressable>; })}</View></View>;
}

const styles = StyleSheet.create({
  wrap: { position: "absolute", left: 0, right: 0, bottom: 0, paddingHorizontal: 12, paddingBottom: 10, paddingTop: 16, backgroundColor: "rgba(3,10,6,0.88)" }, nav: { minHeight: 62, backgroundColor: "#08170E", borderWidth: 1, borderColor: "rgba(0,230,118,0.20)", borderRadius: 23, flexDirection: "row", alignItems: "center", paddingHorizontal: 5, shadowColor: "#000", shadowOpacity: 0.35, shadowRadius: 16, elevation: 10 }, item: { flex: 1, minHeight: 48, justifyContent: "center", alignItems: "center", gap: 3, borderRadius: 17 }, itemActive: { backgroundColor: colors.primary }, label: { color: colors.textSubtle, fontSize: 9, fontWeight: "800" }, labelActive: { color: colors.background }, pressed: { opacity: 0.8, transform: [{ scale: 0.96 }] },
});
