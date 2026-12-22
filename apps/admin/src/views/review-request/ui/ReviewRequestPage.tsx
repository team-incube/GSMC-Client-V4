"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { Input } from "@repo/ui";
import { useHomeroomDefault } from "@/entities/member";
import type { PendingScore } from "@/entities/score";
import { matchesSubmission, ReviewScoreModal } from "@/features/review-score";
import { INITIAL_FILTER, StudentFilterBar, type StudentListFilter } from "@/features/student-filter";
import { usePendingScoresQuery } from "../model/queries";
import { ReviewTable } from "./ReviewTable";

export function ReviewRequestPage() {
  const [filter, setFilter] = useState<StudentListFilter>(INITIAL_FILTER);
  const [submissionQuery, setSubmissionQuery] = useState("");
  const [selected, setSelected] = useState<PendingScore | null>(null);

  const { homeroomClass, isHomeroomPending } = useHomeroomDefault((next) =>
    setFilter((current) => ({ ...current, ...next })),
  );

  const { data, isError, isPlaceholderData, refetch } = usePendingScoresQuery(
    { grade: filter.grade, classNumber: filter.classNumber },
    // 담임이면 전체 목록이 잠깐 보였다 바뀌지 않도록 담임 학급을 알고 나서 조회한다.
    { enabled: !isHomeroomPending },
  );

  // 이름과 제출 내용은 받아 둔 목록에서 바로 거른다. 입력이 잦아 서버 요청 대신 화면에서 처리한다.
  // shortcut: 제출 내용도 화면에서 거름, 서버 GSMC-Server-V4#382가 반영되면 SearchPendingScoreInput.keyword로 옮길지 검토
  const nameKeyword = useDeferredValue(filter.name.trim());
  const submissionKeyword = useDeferredValue(submissionQuery.trim().toLowerCase());
  const visibleScores = useMemo(
    () =>
      nameKeyword || submissionKeyword
        ? data?.scores.filter(
            (score) =>
              score.student.name.includes(nameKeyword) &&
              (!submissionKeyword || matchesSubmission(score, submissionKeyword)),
          )
        : data?.scores,
    [data, nameKeyword, submissionKeyword],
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
          resetFilter={{ ...INITIAL_FILTER, ...homeroomClass }}
          extraSearch={{
            input: (
              <div className="w-full sm:w-60">
                <Input
                  type="search"
                  aria-label="제출 내용 검색"
                  placeholder="제출 내용 검색"
                  value={submissionQuery}
                  onChange={(event) => setSubmissionQuery(event.target.value)}
                />
              </div>
            ),
            isDirty: submissionQuery !== "",
            onReset: () => setSubmissionQuery(""),
          }}
        />
      </div>

      <div className="pt-5">
        <ReviewTable
          scores={visibleScores}
          isUpdating={isPlaceholderData}
          isError={isError}
          isSearching={!!(nameKeyword || submissionKeyword)}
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
