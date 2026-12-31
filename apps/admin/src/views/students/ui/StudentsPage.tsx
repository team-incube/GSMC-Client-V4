"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { Input } from "@repo/ui";
import { useHomeroomDefault } from "@/entities/member";
import { usePendingRequestTimesQuery, useSubmissionMemberIdsQuery } from "@/entities/score";
import { useStudentsQuery } from "@/entities/student";
import { ExportScoreSheetButton } from "@/features/export-score-sheet";
import { HomeroomSettingButton } from "@/features/homeroom-setup";
import { INITIAL_FILTER, StudentFilterBar, type StudentListFilter } from "@/features/student-filter";
import { MAX_SEARCH_LENGTH } from "@/shared/config";
import { useDebouncedValue } from "@/shared/lib";
import { sortStudents } from "../lib/sortStudents";
import { StudentTable } from "./StudentTable";

export function StudentsPage() {
  const [filter, setFilter] = useState<StudentListFilter>(INITIAL_FILTER);
  const [submissionQuery, setSubmissionQuery] = useState("");

  const { homeroomClass, isHomeroomPending } = useHomeroomDefault((next) =>
    // '해당 없음'으로 바뀌면 이전 반 선택을 풀어 직접 고르게 한다.
    setFilter((current) => ({ ...current, ...next })),
  );

  // 필터를 바꾸면 새 결과가 올 때까지 이전 결과를 placeholder로 보여 준다. 그동안은 갱신 중으로 표시한다.
  const { data: students, isError, isPlaceholderData, refetch } = useStudentsQuery({
    grade: filter.grade,
    classNumber: filter.classNumber,
  }, { enabled: !isHomeroomPending });

  // 신청요청순을 고른 동안에만 심사 대기 정보를 받아 온다.
  const {
    data: requestTimes,
    isFetching: isFetchingRequestTimes,
    isError: isRequestTimesError,
    refetch: refetchRequestTimes,
  } = usePendingRequestTimesQuery({ grade: filter.grade, classNumber: filter.classNumber }, filter.sort === "request");

  // 학생 목록에는 제출 내용이 없어 검색어에 맞는 학생을 서버에서 찾아 온다.
  const submissionKeyword = useDebouncedValue(submissionQuery.trim());
  const isSubmissionSearch = submissionKeyword !== "";
  const submissionMembers = useSubmissionMemberIdsQuery(
    { grade: filter.grade, classNumber: filter.classNumber, keyword: submissionKeyword },
    { enabled: !isHomeroomPending && isSubmissionSearch },
  );
  const submissionMemberIds = submissionMembers.data;

  // 이름은 받아 둔 목록에서 바로 거른다. 입력이 잦아 서버 요청 대신 화면에서 처리한다.
  const keyword = useDeferredValue(filter.name.trim());
  const visibleStudents = useMemo(() => {
    if (!students || (isSubmissionSearch && !submissionMemberIds)) return undefined;
    const filtered = students.filter(
      (student) =>
        student.name.includes(keyword) && (!isSubmissionSearch || submissionMemberIds?.has(student.id)),
    );
    return sortStudents(filtered, filter.sort, requestTimes);
  }, [students, keyword, isSubmissionSearch, submissionMemberIds, filter.sort, requestTimes]);

  const isPreviousResult = isPlaceholderData || (isSubmissionSearch && submissionMembers.isPlaceholderData);

  const hasMissingScore = !isPlaceholderData && (students?.some((student) => student.totalScore == null) ?? false);

  return (
    <main className="mx-auto w-full max-w-[1425px] px-4 py-8 sm:px-8">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
        <div className="flex items-center gap-3 whitespace-nowrap">
          <h1 className="text-[20px] leading-[30px] font-semibold text-strong">학생 전체 조회</h1>
          {visibleStudents && !isPreviousResult && (
            <span className="text-[12px] leading-[18px] tracking-[0.08em] text-soft">{visibleStudents.length}명</span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <HomeroomSettingButton />
          <ExportScoreSheetButton grade={filter.grade} classNumber={filter.classNumber} />
        </div>
      </div>

      <div className="pt-6">
        <StudentFilterBar
          filter={filter}
          onFilterChange={setFilter}
          // 담임이면 초기화해도 우리 반으로 돌아온다.
          resetFilter={{ ...INITIAL_FILTER, ...homeroomClass }}
          extraSearch={{
            input: (
              <div className="w-full sm:w-60">
                <Input
                  type="search"
                  aria-label="제출 내용 검색"
                  placeholder="활동명, 증빙 내용 검색"
                  maxLength={MAX_SEARCH_LENGTH}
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

      {filter.sort === "request" && isRequestTimesError && !isFetchingRequestTimes && (
        <p role="status" className="pt-5 text-[13px] leading-[19.5px] break-keep text-caution">
          심사 신청 정보를 불러오지 못해 신청요청순으로 정렬하지 못했어요.{" "}
          <button
            type="button"
            onClick={() => refetchRequestTimes()}
            className="font-medium text-brand hover:underline"
          >
            다시 시도
          </button>
        </p>
      )}

      {hasMissingScore && (
        <p role="status" className="pt-5 text-[13px] leading-[19.5px] break-keep text-caution">
          일부 학생의 점수를 불러오지 못했어요.{" "}
          <button type="button" onClick={() => refetch()} className="font-medium text-brand hover:underline">
            다시 시도
          </button>
        </p>
      )}

      <div className="pt-5">
        <StudentTable
          students={visibleStudents}
          isUpdating={isPreviousResult || isFetchingRequestTimes}
          isError={isError || (isSubmissionSearch && submissionMembers.isError)}
          onRetry={() => {
            if (isError) refetch();
            if (submissionMembers.isError) submissionMembers.refetch();
          }}
        />
      </div>
    </main>
  );
}
