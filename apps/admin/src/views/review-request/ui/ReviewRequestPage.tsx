"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { FilterSelect, Input } from "@repo/ui";
import { useHomeroomDefault } from "@/entities/member";
import type { PendingScore, ReviewDecision, ReviewedScore } from "@/entities/score";
import { matchesSubmission, ReviewedScoreModal, ReviewScoreModal } from "@/features/review-score";
import { INITIAL_FILTER, StudentFilterBar, type StudentListFilter } from "@/features/student-filter";
import { MAX_SEARCH_LENGTH, SCORE_STATUS_LABEL } from "@/shared/config";
import { useDebouncedValue } from "@/shared/lib";
import { Pagination } from "@/shared/ui";
import { CATEGORY_TYPE_OPTIONS, getCategoryTypeLabel } from "../model/categoryType";
import { usePendingScoresQuery } from "../model/queries";
import { useReviewedScores } from "../model/useReviewedScores";
import { ReviewTable } from "./ReviewTable";
import { type ReviewTab, ReviewTabs } from "./ReviewTabs";

const DECISION_OPTIONS: ReviewDecision[] = ["APPROVED", "REJECTED"];

export function ReviewRequestPage() {
  const [tab, setTab] = useState<ReviewTab>("pending");
  const [filter, setFilter] = useState<StudentListFilter>(INITIAL_FILTER);
  const [submissionQuery, setSubmissionQuery] = useState("");
  const [status, setStatus] = useState<ReviewDecision | null>(null);
  const [categoryType, setCategoryType] = useState<string | null>(null);
  const [selected, setSelected] = useState<PendingScore | ReviewedScore | null>(null);
  const isReviewedTab = tab === "reviewed";

  const { homeroomClass, isHomeroomPending } = useHomeroomDefault((next) =>
    setFilter((current) => ({ ...current, ...next })),
  );

  const pendingQuery = usePendingScoresQuery(
    { grade: filter.grade, classNumber: filter.classNumber },
    // 담임이면 전체 목록이 잠깐 보였다 바뀌지 않도록 담임 학급을 알고 나서 조회한다.
    { enabled: !isHomeroomPending && !isReviewedTab },
  );

  // 이름과 제출 내용은 받아 둔 목록에서 바로 거른다. 입력이 잦아 서버 요청 대신 화면에서 처리한다.
  // shortcut: 제출 내용도 화면에서 거름, 서버 GSMC-Server-V4#382가 반영되면 SearchPendingScoreInput.keyword로 옮길지 검토
  const nameKeyword = useDeferredValue(filter.name.trim());
  const submissionKeyword = useDeferredValue(submissionQuery.trim().toLowerCase());
  const pendingScores = pendingQuery.data?.scores;
  const visiblePendingScores = useMemo(
    () =>
      nameKeyword || submissionKeyword
        ? pendingScores?.filter(
            (score) =>
              score.student.name.includes(nameKeyword) &&
              (!submissionKeyword || matchesSubmission(score, submissionKeyword)),
          )
        : pendingScores,
    [pendingScores, nameKeyword, submissionKeyword],
  );

  // 심사가 끝난 건은 계속 쌓여 전체를 받지 않고 서버에서 거른다.
  const reviewed = useReviewedScores(
    {
      status,
      grade: filter.grade,
      classNumber: filter.classNumber,
      categoryType,
      name: useDebouncedValue(filter.name.trim()),
      keyword: useDebouncedValue(submissionQuery.trim()),
    },
    { enabled: !isHomeroomPending && isReviewedTab },
  );

  const { isError, isPlaceholderData, refetch } = isReviewedTab ? reviewed.query : pendingQuery;
  const scores = isReviewedTab ? reviewed.query.data?.scores : visiblePendingScores;
  const count = isReviewedTab ? reviewed.query.data?.totalCount : visiblePendingScores?.length;
  const isSearching = !!(nameKeyword || submissionKeyword);
  const pendingEmptyMessage = isSearching ? "검색 결과가 없어요." : "심사를 기다리는 제출 건이 없어요.";

  return (
    <main className="mx-auto w-full max-w-[1425px] px-4 py-8 sm:px-8">
      <div className="flex items-center gap-3 whitespace-nowrap">
        <h1 className="text-[20px] leading-[30px] font-semibold text-strong">심사 요청</h1>
        {count != null && !isPlaceholderData && (
          <span
            className={`rounded-full px-2 py-0.5 text-[11px] leading-[16.5px] font-semibold ${isReviewedTab ? "bg-wash text-body" : "bg-brand text-white"}`}
          >
            {count}건 {isReviewedTab ? "완료" : "대기"}
          </span>
        )}
      </div>

      <div className="pt-5">
        <ReviewTabs value={tab} onChange={setTab} />
      </div>

      <div className="pt-5">
        <StudentFilterBar
          filter={filter}
          onFilterChange={setFilter}
          showSort={false}
          resetFilter={{ ...INITIAL_FILTER, ...homeroomClass }}
          extraSearch={{
            input: (
              <>
                <div className="w-full sm:w-60">
                  <Input
                    type="search"
                    aria-label="제출 내용 검색"
                    placeholder="제출 내용 검색"
                    maxLength={MAX_SEARCH_LENGTH}
                    value={submissionQuery}
                    onChange={(event) => setSubmissionQuery(event.target.value)}
                  />
                </div>
                {isReviewedTab && (
                  <>
                    <FilterSelect
                      label="카테고리"
                      wide
                      options={CATEGORY_TYPE_OPTIONS}
                      getLabel={getCategoryTypeLabel}
                      value={categoryType}
                      onChange={setCategoryType}
                    />
                    <FilterSelect
                      label="심사 결과"
                      options={DECISION_OPTIONS}
                      getLabel={(decision) => SCORE_STATUS_LABEL[decision]}
                      value={status}
                      onChange={setStatus}
                    />
                  </>
                )}
              </>
            ),
            isDirty: submissionQuery !== "" || (isReviewedTab && (status != null || categoryType != null)),
            onReset: () => {
              setSubmissionQuery("");
              setStatus(null);
              setCategoryType(null);
            },
          }}
        />
      </div>

      <div className="pt-5">
        <ReviewTable
          scores={scores}
          reviewed={isReviewedTab}
          isUpdating={isPlaceholderData}
          isError={isError}
          emptyMessage={isReviewedTab ? "조건에 맞는 심사 내역이 없어요." : pendingEmptyMessage}
          onRetry={() => refetch()}
          onSelect={setSelected}
        />
      </div>

      {isReviewedTab && reviewed.query.data && (
        <Pagination page={reviewed.page} totalPages={reviewed.query.data.totalPages} onPageChange={reviewed.setPage} />
      )}

      {selected &&
        ("status" in selected ? (
          <ReviewedScoreModal score={selected} open onOpenChange={(open) => !open && setSelected(null)} />
        ) : (
          <ReviewScoreModal
            key={selected.scoreId}
            score={selected}
            open
            onOpenChange={(open) => !open && setSelected(null)}
          />
        ))}
    </main>
  );
}
