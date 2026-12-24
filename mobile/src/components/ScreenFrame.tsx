import type { ReactNode } from "react";
import { Platform, ScrollView, StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { colors } from "../theme";

type Props = { children: ReactNode; scroll?: boolean; contentStyle?: StyleProp<ViewStyle>; style?: StyleProp<ViewStyle> };

/** Shared light paper canvas for every authenticated mobile desk. */
export function ScreenFrame({ children, scroll = true, contentStyle, style }: Props) {
  const body = scroll ? (
    <ScrollView contentContainerStyle={[styles.content, contentStyle]} showsVerticalScrollIndicator={false} bounces>
      {children}
    </ScrollView>
  ) : <View style={[styles.content, contentStyle]}>{children}</View>;
  return (
    <LinearGradient colors={[colors.background, colors.backgroundRaised, colors.background]} style={[styles.frame, style]}>
      <View pointerEvents="none" style={styles.topWash} />
      <View pointerEvents="none" style={styles.orbOne} />
      <View pointerEvents="none" style={styles.orbTwo} />
      <View pointerEvents="none" style={styles.ruleOne} />
      <View pointerEvents="none" style={styles.ruleTwo} />
      {body}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  frame: { flex: 1, overflow: "hidden", backgroundColor: colors.background },
  content: { paddingTop: Platform.select({ android: 16, default: 14 }), paddingHorizontal: 17, paddingBottom: 124, gap: 19 },
  topWash: { position: "absolute", top: 0, left: 0, right: 0, height: 190, backgroundColor: "rgba(201,227,162,0.07)" },
  orbOne: { position: "absolute", width: 260, height: 260, borderRadius: 130, right: -150, top: -70, backgroundColor: "rgba(8,120,74,0.08)" },
  orbTwo: { position: "absolute", width: 230, height: 230, borderRadius: 115, left: -145, bottom: 80, backgroundColor: "rgba(201,227,162,0.06)" },
  ruleOne: { position: "absolute", top: 226, left: 0, right: 0, height: 1, backgroundColor: "rgba(8,120,74,0.045)" },
  ruleTwo: { position: "absolute", top: 488, left: 0, right: 0, height: 1, backgroundColor: "rgba(8,120,74,0.035)" },
});
