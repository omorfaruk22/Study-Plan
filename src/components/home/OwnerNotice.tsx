import { LockKeyhole, Quote, ShieldCheck } from "lucide-react";

type Props = { dataUnavailable: boolean; compact?: boolean };

export default function OwnerNotice({ dataUnavailable, compact = false }: Props) {
  if (compact) {
    return <section id="about" className="journal-about-card" aria-labelledby="public-about-title"><div className="journal-private-note"><span><LockKeyhole size={21} /></span><div><p><ShieldCheck size={13} /> Private study space</p><h2 id="public-about-title">Data থাকে মালিকের নিয়ন্ত্রণে</h2><div>Public page-এ শুধু প্রকাশিত রুটিন, বিষয় ও মোট পড়ার সারাংশ দেখা যায়। নোট, কাজ এবং বিস্তারিত study log ব্যক্তিগত workspace-এ সুরক্ষিত থাকে।</div>{dataUnavailable && <small>Live study data এখন পাওয়া যাচ্ছে না।</small>}</div></div></section>;
  }

  return <section className="journal-about-card" aria-label="Study planner quote"><div className="journal-quote"><Quote size={28} /><blockquote>“নিয়মিত পড়াই<br /><strong>সাফল্যের চাবিকাঠি।”</strong></blockquote><span>– StudyPlan</span></div></section>;
}
