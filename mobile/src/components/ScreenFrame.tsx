import type { ReactNode } from "react";
import { Platform, ScrollView, StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { colors } from "../theme";

type Props = { children: ReactNode; scroll?: boolean; contentStyle?: StyleProp<ViewStyle>; style?: StyleProp<ViewStyle> };

export function ScreenFrame({ children, scroll = true, contentStyle, style }: Props) {
  const body = scroll ? (
    <ScrollView contentContainerStyle={[styles.content, contentStyle]} showsVerticalScrollIndicator={false} bounces>
      {children}
    </ScrollView>
  ) : <View style={[styles.content, contentStyle]}>{children}</View>;
  return (
    <LinearGradient colors={[colors.background, "#041108", colors.background]} style={[styles.frame, style]}>
      <View pointerEvents="none" style={styles.orbOne} />
      <View pointerEvents="none" style={styles.orbTwo} />
      {body}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  frame: { flex: 1, overflow: "hidden" },
  content: { paddingTop: Platform.select({ android: 18, default: 14 }), paddingHorizontal: 18, paddingBottom: 120, gap: 16 },
  orbOne: { position: "absolute", width: 320, height: 320, borderRadius: 160, right: -170, top: -115, backgroundColor: "rgba(0,230,118,0.09)" },
  orbTwo: { position: "absolute", width: 230, height: 230, borderRadius: 115, left: -150, bottom: 60, backgroundColor: "rgba(184,255,98,0.05)" },
});
