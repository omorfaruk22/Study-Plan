import Svg, { Circle, Path, Rect } from "react-native-svg";
import { colors } from "../theme";

/** A small original, generic study scene—never a personal photograph. */
export function StudyIllustration({ size = 150 }: { size?: number }) {
  return <Svg width={size} height={size * 0.78} viewBox="0 0 180 140">
    <Circle cx="138" cy="38" r="27" fill="rgba(184,255,98,0.11)" />
    <Circle cx="35" cy="20" r="2.5" fill={colors.accent} />
    <Circle cx="52" cy="42" r="1.8" fill={colors.primary} />
    <Circle cx="154" cy="17" r="2" fill={colors.primary} />
    <Path d="M23 106h132" stroke="rgba(184,255,98,0.58)" strokeWidth="2" strokeLinecap="round" />
    <Rect x="43" y="83" width="74" height="23" rx="4" fill="rgba(0,230,118,0.10)" stroke="rgba(0,230,118,0.65)" strokeWidth="2" />
    <Path d="M50 84c12-7 23-5 31 3v15c-10-7-20-9-31-4V84Zm61 0c-12-7-23-5-31 3v15c10-7 20-9 31-4V84Z" fill="rgba(184,255,98,0.07)" stroke={colors.accent} strokeWidth="2.5" strokeLinejoin="round" />
    <Path d="M81 87v15" stroke={colors.primary} strokeWidth="2.2" strokeLinecap="round" />
    <Path d="M126 100V57c0-7 5-12 12-12s12 5 12 12v43M118 101h39" stroke={colors.primary} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    <Path d="M137 45v-13M126 57l-9-7M150 57l9-7" stroke={colors.accent} strokeWidth="2" strokeLinecap="round" />
    <Path d="M34 70h30M34 78h21" stroke="rgba(154,197,168,0.55)" strokeWidth="2" strokeLinecap="round" />
  </Svg>;
}
