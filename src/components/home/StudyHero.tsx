import Link from "next/link";
import { ArrowRight, BookOpenCheck, Sparkles } from "lucide-react";

export default function StudyHero() {
  return (
    <section className="journal-hero" aria-labelledby="public-hero-title">
      <div className="journal-hero-copy">
        <p className="journal-kicker"><Sparkles size={15} /> Personal study desk</p>
        <h1 id="public-hero-title">পড়ার পরিকল্পনা,<br /><em>নিজের ছন্দে।</em></h1>
        <p>কোনো জটিলতা নয়—তোমার সংরক্ষিত রুটিন, বিষয় ও পড়ার অগ্রগতি গুছিয়ে দেখতে একটি শান্ত, ব্যক্তিগত জায়গা।</p>
        <div className="journal-hero-actions">
          <Link href="#routine" className="journal-hero-primary"><BookOpenCheck size={17} /> রুটিন দেখুন <ArrowRight size={15} /></Link>
          <a href="#about" className="journal-hero-secondary">কীভাবে কাজ করে</a>
        </div>
      </div>
      <div className="journal-hero-art" aria-hidden="true">
        <i className="journal-hero-orbit" />
        <div className="journal-hero-notebook"><strong>আজকের লক্ষ্য</strong><span /><span /><span /><span /></div>
      </div>
    </section>
  );
}
