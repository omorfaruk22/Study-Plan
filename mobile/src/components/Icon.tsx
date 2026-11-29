import Svg, { Circle, Path, Polyline, Rect } from "react-native-svg";
import { colors } from "../theme";

export type IconName =
  | "home" | "calendar" | "book" | "check" | "note" | "chart" | "settings"
  | "lock" | "refresh" | "plus" | "chevron" | "clock" | "target" | "wifi"
  | "offline" | "edit" | "trash" | "logout" | "bell" | "arrow" | "close" | "spark";

type Props = { name: IconName; size?: number; color?: string; strokeWidth?: number };

export function Icon({ name, size = 22, color = colors.text, strokeWidth = 1.8 }: Props) {
  const common = { stroke: color, strokeWidth, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, fill: "none" };
  const svg = (children: React.ReactNode) => <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">{children}</Svg>;
  switch (name) {
    case "home": return svg(<><Path {...common} d="m3.5 10 8.5-7 8.5 7v10a1 1 0 0 1-1 1h-5v-6h-5v6h-5a1 1 0 0 1-1-1V10Z" /><Path {...common} d="M8 8.4h8" opacity={0.45} /></>);
    case "calendar": return svg(<><Rect {...common} x="3" y="4.5" width="18" height="16" rx="2.5" /><Path {...common} d="M7.5 2.8v3.5M16.5 2.8v3.5M3 9h18" /><Path {...common} d="M7.2 13h.01M12 13h.01M16.8 13h.01M7.2 16.8h.01M12 16.8h.01" strokeWidth={3} /></>);
    case "book": return svg(<><Path {...common} d="M4 5.5c2.8-1.3 5.2-.9 8 1.1v12c-2.8-2-5.2-2.4-8-1.1v-12Z" /><Path {...common} d="M20 5.5c-2.8-1.3-5.2-.9-8 1.1v12c2.8-2 5.2-2.4 8-1.1v-12Z" /><Path {...common} d="M7 9h2.2M15 9h2.2" opacity={0.55} /></>);
    case "check": return svg(<><Circle {...common} cx="12" cy="12" r="9" /><Path {...common} d="m8 12.2 2.5 2.6L16.5 9" /></>);
    case "note": return svg(<><Path {...common} d="M6 3.5h9l3 3V20a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4.5a1 1 0 0 1 1-1Z" /><Path {...common} d="M15 3.5V7h3M8.5 11h7M8.5 15h5" /></>);
    case "chart": return svg(<><Path {...common} d="M4 20V4M4 20h17" /><Path {...common} d="m7.5 16 4-4 3 2.2 4.8-6" /><Circle cx="7.5" cy="16" r="1.1" fill={color} /><Circle cx="11.5" cy="12" r="1.1" fill={color} /><Circle cx="14.5" cy="14.2" r="1.1" fill={color} /><Circle cx="19.3" cy="8.2" r="1.1" fill={color} /></>);
    case "settings": return svg(<><Circle {...common} cx="12" cy="12" r="3" /><Path {...common} d="M19.4 13.5a1.7 1.7 0 0 0 .3 1.9l.1.1-2.1 2.1-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5v.2h-3v-.2a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1-2.1-2.1.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H5v-3h.2a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.9l-.1-.1 2.1-2.1.1.1a1.7 1.7 0 0 0 1.9.3 1.7 1.7 0 0 0 1-1.5V3h3v.2a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1 2.1 2.1-.1.1a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0 1.5 1h.2v3h-.2a1.7 1.7 0 0 0-1.5 1Z" /></>);
    case "lock": return svg(<><Rect {...common} x="4.5" y="10" width="15" height="10.5" rx="2" /><Path {...common} d="M7.5 10V7.3a4.5 4.5 0 0 1 9 0V10M12 14v2.5" /></>);
    case "refresh": return svg(<><Path {...common} d="M20 7.5V4l-2 2a8 8 0 1 0 1.3 9.4" /><Path {...common} d="M20 4h-3.5" /></>);
    case "plus": return svg(<><Circle {...common} cx="12" cy="12" r="9" /><Path {...common} d="M12 8v8M8 12h8" /></>);
    case "chevron": return svg(<Path {...common} d="m9 5 7 7-7 7" />);
    case "clock": return svg(<><Circle {...common} cx="12" cy="12" r="9" /><Path {...common} d="M12 7v5l3.5 2" /></>);
    case "target": return svg(<><Circle {...common} cx="12" cy="12" r="8.5" /><Circle {...common} cx="12" cy="12" r="4.2" /><Circle cx="12" cy="12" r="1.2" fill={color} /></>);
    case "wifi": return svg(<><Path {...common} d="M3.5 9.5a12.5 12.5 0 0 1 17 0M6.5 13a8.2 8.2 0 0 1 11 0M9.5 16.5a4 4 0 0 1 5 0" /><Circle cx="12" cy="19.5" r="1.25" fill={color} /></>);
    case "offline": return svg(<><Path {...common} d="M3.5 9.5a12.5 12.5 0 0 1 17 0M6.5 13a8.2 8.2 0 0 1 11 0M9.5 16.5a4 4 0 0 1 5 0" /><Path {...common} d="M3 3 21 21" /><Circle cx="12" cy="19.5" r="1.25" fill={color} /></>);
    case "edit": return svg(<><Path {...common} d="m4 16.8-.7 3.9 3.9-.7L19 8.2 15.8 5 4 16.8Z" /><Path {...common} d="m14.8 6 3.2 3.2M4 16.8l3.2 3.2" /></>);
    case "trash": return svg(<><Path {...common} d="M4.5 7h15M9.5 3.5h5l.8 3.5H8.7l.8-3.5ZM6.5 7l.8 13h9.4l.8-13M10 10.5v6M14 10.5v6" /></>);
    case "logout": return svg(<><Path {...common} d="M10 4H5.5A1.5 1.5 0 0 0 4 5.5v13A1.5 1.5 0 0 0 5.5 20H10" /><Path {...common} d="m14 8 4 4-4 4M8 12h10" /></>);
    case "bell": return svg(<><Path {...common} d="M18.5 10.5c0-3.6-2.1-6-6.5-6s-6.5 2.4-6.5 6c0 5-2 5.6-2 7h17c0-1.4-2-2-2-7ZM9.5 20a2.7 2.7 0 0 0 5 0" /></>);
    case "arrow": return svg(<><Path {...common} d="M4 12h15M14 6l6 6-6 6" /></>);
    case "close": return svg(<Path {...common} d="m6 6 12 12M18 6 6 18" />);
    case "spark": return svg(<><Path {...common} d="m12 3 1.5 5.7L19 10l-5.5 1.4L12 17l-1.5-5.6L5 10l5.5-1.3L12 3Z" /><Path {...common} d="m19 16 .6 2.3L22 19l-2.4.6L19 22l-.6-2.4L16 19l2.4-.7L19 16Z" /></>);
  }
}
