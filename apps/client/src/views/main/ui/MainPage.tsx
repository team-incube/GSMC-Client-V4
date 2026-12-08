"use client";

import { Suspense } from "react";
import { useMyCertificationQuery, useMyGradeTopPercentileQuery } from "@/entities/certification";
import { CategorySection } from "./CategorySection";
import { ProjectSection } from "./ProjectSection";
import { ScoreRadarSection } from "./ScoreRadarSection";
import { ScoreSummary, ScoreSummaryError, ScoreSummarySkeleton } from "./ScoreSummary";

export function MainPage() {
  const { data: certification, isError, refetch } = useMyCertificationQuery();
  const { data: gradeTopPercentile } = useMyGradeTopPercentileQuery();

  return (
    <main className="mx-auto w-full max-w-2xl px-6 py-12">
      {certification ? (
        <ScoreSummary certification={certification} gradeTopPercentile={gradeTopPercentile} />
      ) : isError ? (
        <ScoreSummaryError onRetry={() => refetch()} />
      ) : (
        <ScoreSummarySkeleton />
      )}
      <div className="flex flex-col gap-6 pt-10">
        {certification && <ScoreRadarSection categories={certification.categories} />}
        {/* CategorySection이 useSearchParams를 쓰므로 Suspense로 감싼다. */}
        <Suspense fallback={null}>
          <CategorySection />
        </Suspense>
        <ProjectSection />
      </div>
    </main>
  );
}
