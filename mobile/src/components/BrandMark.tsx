import { StyleSheet, Text, View } from "react-native";
import Svg, { Path } from "react-native-svg";
import { colors } from "../theme";

type Props = { compact?: boolean; size?: number };

/** Original OF + open-book mark, drawn locally instead of relying on a photo or stock brand. */
export function BrandMark({ compact = false, size = 42 }: Props) {
  return (
    <View style={[styles.wrap, { gap: compact ? 0 : 10 }]}>
      <View style={[styles.mark, { width: size, height: size, borderRadius: size * 0.34 }]}>
        <Text style={[styles.letters, { fontSize: size * 0.34 }]}>OF</Text>
        <Svg width={size * 0.5} height={size * 0.27} viewBox="0 0 50 27" style={styles.book}>
          <Path d="M2 5c7-3 14-1.6 23 4v13c-9-5.6-16-7-23-4V5Zm46 0c-7-3-14-1.6-23 4v13c9-5.6 16-7 23-4V5Z" fill="none" stroke={colors.accent} strokeWidth="2.2" strokeLinejoin="round" />
          <Path d="M25 9v13" stroke={colors.primary} strokeWidth="2" strokeLinecap="round" />
        </Svg>
      </View>
      {!compact && <View><Text style={styles.name}>Omor Faruk</Text><Text style={styles.tagline}>PERSONAL STUDY PLANNER</Text></View>}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: "row", alignItems: "center" },
  mark: { backgroundColor: "#06351E", borderWidth: 1, borderColor: "rgba(184,255,98,0.44)", alignItems: "center", justifyContent: "center", overflow: "hidden" },
  letters: { color: colors.text, fontWeight: "900", letterSpacing: -1.4, marginTop: -6 },
  book: { position: "absolute", bottom: 4 },
  name: { color: colors.text, fontSize: 16, fontWeight: "800", letterSpacing: 0.15 },
  tagline: { color: colors.textSubtle, fontSize: 8, letterSpacing: 1.15, marginTop: 2, fontWeight: "700" },
});
