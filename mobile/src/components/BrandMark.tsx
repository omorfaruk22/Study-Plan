import { StyleSheet, Text, View } from "react-native";
import Svg, { Path } from "react-native-svg";
import { colors } from "../theme";

type Props = { compact?: boolean; size?: number };

/** Original OF + open-book mark, now treated as a stamped paper desk seal. */
export function BrandMark({ compact = false, size = 42 }: Props) {
  return (
    <View style={[styles.wrap, { gap: compact ? 0 : 10 }]}>
      <View style={[styles.mark, { width: size, height: size, borderRadius: size * 0.31 }]}>
        <Text style={[styles.letters, { fontSize: size * 0.33 }]}>OF</Text>
        <Svg width={size * 0.51} height={size * 0.27} viewBox="0 0 50 27" style={styles.book}>
          <Path d="M2 5c7-3 14-1.6 23 4v13c-9-5.6-16-7-23-4V5Zm46 0c-7-3-14-1.6-23 4v13c9-5.6 16-7 23-4V5Z" fill="none" stroke={colors.primaryDeep} strokeWidth="2.2" strokeLinejoin="round" />
          <Path d="M25 9v13" stroke={colors.primary} strokeWidth="2" strokeLinecap="round" />
        </Svg>
      </View>
      {!compact && <View><Text style={styles.name}>Omor Faruk</Text><Text style={styles.tagline}>PERSONAL STUDY DESK</Text></View>}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: "row", alignItems: "center" },
  mark: { backgroundColor: colors.accent, borderWidth: 1, borderColor: "#9CCB98", alignItems: "center", justifyContent: "center", overflow: "hidden", shadowColor: colors.primaryDeep, shadowOffset: { width: 3, height: 4 }, shadowOpacity: 0.14, shadowRadius: 0, elevation: 2 },
  letters: { color: colors.primaryDeep, fontWeight: "900", letterSpacing: -1.4, marginTop: -6 },
  book: { position: "absolute", bottom: 4 },
  name: { color: colors.text, fontSize: 16, fontWeight: "900", letterSpacing: -0.15 },
  tagline: { color: colors.textSubtle, fontSize: 8, letterSpacing: 1.15, marginTop: 2, fontWeight: "800" },
});
