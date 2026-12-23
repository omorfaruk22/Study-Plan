"use client";

import Header from "@/components/Header";
import OwnerNotice from "@/components/home/OwnerNotice";
import PublicReveal from "@/components/home/PublicReveal";
import PublicRoutine from "@/components/home/PublicRoutine";
import PublicStudyStats from "@/components/home/PublicStudyStats";
import StudyFocusCards from "@/components/home/StudyFocusCards";
import StudyHero from "@/components/home/StudyHero";
import SubjectList from "@/components/home/SubjectList";
import TodayClassRoutine from "@/components/home/TodayClassRoutine";
import { usePublicStudyData } from "@/hooks/usePublicStudyData";

export default function PublicHomePage() {
  const { routine, subjects, studyStats, loading, dataUnavailable } = usePublicStudyData();

  return (
    <div className="journal-site">
      <Header publicMode />
      <main className="journal-main">
        <div className="journal-container journal-page">
          <StudyHero />
          <PublicReveal delay={40}>
            <PublicStudyStats stats={studyStats} subjectCount={subjects.length} routineCount={routine.length} loading={loading} dataUnavailable={dataUnavailable} />
          </PublicReveal>
          <PublicReveal delay={70}>
            <StudyFocusCards routine={routine} subjects={subjects} loading={loading} dataUnavailable={dataUnavailable} />
          </PublicReveal>
          <div className="journal-today">
            <PublicReveal delay={90}><TodayClassRoutine routine={routine} loading={loading} dataUnavailable={dataUnavailable} /></PublicReveal>
            <PublicReveal delay={110}><OwnerNotice dataUnavailable={dataUnavailable} /></PublicReveal>
          </div>
          <PublicReveal delay={130}>
            <PublicRoutine routine={routine} subjects={subjects} loading={loading} dataUnavailable={dataUnavailable} />
          </PublicReveal>
          <div className="journal-lower">
            <PublicReveal delay={150}><SubjectList subjects={subjects} loading={loading} dataUnavailable={dataUnavailable} /></PublicReveal>
            <PublicReveal delay={170}><OwnerNotice compact dataUnavailable={dataUnavailable} /></PublicReveal>
          </div>
        </div>
      </main>
      <footer className="journal-footer"><div className="journal-container">© {new Date().getFullYear()} StudyPlan · নিজের গতিতে, নিজের পরিকল্পনায়</div></footer>
    </div>
  );
}
