"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { useHomeroomDefault } from "@/entities/member";
import type { PendingScore } from "@/entities/score";
import { ReviewScoreModal } from "@/features/review-score";
import { INITIAL_FILTER, StudentFilterBar, type StudentListFilter } from "@/features/student-filter";
import { usePendingScoresQuery } from "../model/queries";
import { ReviewTable } from "./ReviewTable";

export function ReviewRequestPage() {
  const [filter, setFilter] = useState<StudentListFilter>(INITIAL_FILTER);
  const [selected, setSelected] = useState<PendingScore | null>(null);

  const { homeroom, isHomeroomPending } = useHomeroomDefault((next) =>
    setFilter((current) => ({ ...current, grade: next?.grade ?? null, classNumber: next?.classNumber ?? null })),
  );

  const { data, isError, isPlaceholderData, refetch } = usePendingScoresQuery(
    { grade: filter.grade, classNumber: filter.classNumber },
    // 담임이면 전체 목록이 잠깐 보였다 바뀌지 않도록 담임 학급을 알고 나서 조회한다.
    { enabled: !isHomeroomPending },
  );

  // 이름은 받아 둔 목록에서 바로 거른다. 입력이 잦아 서버 요청 대신 화면에서 처리한다.
  const keyword = useDeferredValue(filter.name.trim());
  const visibleScores = useMemo(
    () => (keyword ? data?.scores.filter((score) => score.student.name.includes(keyword)) : data?.scores),
    [data, keyword],
  );

  return (
    <main className="mx-auto w-full max-w-[1425px] px-4 py-8 sm:px-8">
      <div className="flex items-center gap-3 whitespace-nowrap">
        <h1 className="text-[20px] leading-[30px] font-semibold text-strong">심사 요청</h1>
        {visibleScores && !isPlaceholderData && (
          <span className="rounded-full bg-brand px-2 py-0.5 text-[11px] leading-[16.5px] font-semibold text-white">
            {visibleScores.length}건 대기
          </span>
        )}
      </div>

      <div className="pt-6">
        <StudentFilterBar
          filter={filter}
          onFilterChange={setFilter}
          showSort={false}
          resetFilter={{ ...INITIAL_FILTER, grade: homeroom?.grade ?? null, classNumber: homeroom?.classNumber ?? null }}
        />
      </div>

      <div className="pt-5">
        <ReviewTable
          scores={visibleScores}
          isUpdating={isPlaceholderData}
          isError={isError}
          onRetry={() => refetch()}
          onSelect={setSelected}
        />
      </div>

      {selected && (
        <ReviewScoreModal
          key={selected.scoreId}
          score={selected}
          open
          onOpenChange={(open) => !open && setSelected(null)}
        />
      )}
    </main>
  );
}
