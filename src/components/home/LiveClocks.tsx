"use client";

import { useEffect, useState } from "react";
import { Clock3, MapPin } from "lucide-react";

type Props = { compact?: boolean };

export default function LiveClocks({ compact = false }: Props) {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => { const update = () => setNow(new Date()); update(); const interval = window.setInterval(update, 1_000); return () => window.clearInterval(interval); }, []);
  const time = now ? new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Dhaka", hour: "numeric", minute: "2-digit", second: "2-digit", hour12: true }).format(now) : "--:--:--";
  const date = now ? new Intl.DateTimeFormat("bn-BD", { timeZone: "Asia/Dhaka", weekday: "short", day: "numeric", month: "short" }).format(now) : "সময় লোড হচ্ছে";
  return <section aria-label="বাংলাদেশের বর্তমান সময়" className="journal-clock"><span className="journal-clock-icon" aria-hidden="true"><Clock3 size={15} /></span><div className="journal-clock-copy"><p><MapPin size={10} /> Bangladesh</p><time dateTime={now?.toISOString()}>{time}</time></div>{compact && <small>{date}</small>}</section>;
}
