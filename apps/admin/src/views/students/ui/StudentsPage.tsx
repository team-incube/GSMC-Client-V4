"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { useMyHomeroomQuery } from "@/entities/member";
import { usePendingRequestTimesQuery } from "@/entities/score";
import { useStudentsQuery } from "@/entities/student";
import { ExportScoreSheetButton } from "@/features/export-score-sheet";
import { HomeroomSettingButton } from "@/features/homeroom-setup";
import { INITIAL_FILTER, StudentFilterBar, type StudentListFilter } from "@/features/student-filter";
import { sortStudents } from "../lib/sortStudents";
import { StudentTable } from "./StudentTable";

export function StudentsPage() {
  const [filter, setFilter] = useState<StudentListFilter>(INITIAL_FILTER);

  // 담임 학급이 정해지거나 바뀌면 그 반을 기본으로 보여 준다. 조회에 실패해도 전체 학생은 볼 수 있다.
  const { data: myHomeroom, isPending: isHomeroomPending } = useMyHomeroomQuery();
  const homeroom = myHomeroom?.homeroom ?? null;
  const homeroomKey = homeroom ? `${homeroom.grade}-${homeroom.classNumber}` : null;
  const [appliedHomeroomKey, setAppliedHomeroomKey] = useState<string | null>(null);
  if (homeroomKey !== appliedHomeroomKey) {
    setAppliedHomeroomKey(homeroomKey);
    // '해당 없음'으로 바뀌면 이전 반 선택을 풀어 직접 고르게 한다.
    setFilter({ ...filter, grade: homeroom?.grade ?? null, classNumber: homeroom?.classNumber ?? null });
  }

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

  // 이름은 받아 둔 목록에서 바로 거른다. 입력이 잦아 서버 요청 대신 화면에서 처리한다.
  const keyword = useDeferredValue(filter.name.trim());
  const visibleStudents = useMemo(() => {
    if (!students) return undefined;
    const filtered = keyword ? students.filter((student) => student.name.includes(keyword)) : students;
    return sortStudents(filtered, filter.sort, requestTimes);
  }, [students, keyword, filter.sort, requestTimes]);

  const hasMissingScore = !isPlaceholderData && (students?.some((student) => student.totalScore == null) ?? false);

  return (
    <main className="mx-auto w-full max-w-[1425px] px-4 py-8 sm:px-8">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
        <div className="flex items-center gap-3 whitespace-nowrap">
          <h1 className="text-[20px] leading-[30px] font-semibold text-strong">학생 전체 조회</h1>
          {visibleStudents && !isPlaceholderData && (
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
          resetFilter={{ ...INITIAL_FILTER, grade: homeroom?.grade ?? null, classNumber: homeroom?.classNumber ?? null }}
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
          isUpdating={isPlaceholderData || isFetchingRequestTimes}
          isError={isError}
          onRetry={() => refetch()}
        />
      </div>
    </main>
  );
}
