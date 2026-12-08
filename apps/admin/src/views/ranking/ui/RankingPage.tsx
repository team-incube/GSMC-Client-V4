"use client";

import { CERTIFICATION_CATEGORIES } from "@repo/lib";
import { useState } from "react";
import { ChipGroup, CLASS_OPTIONS, GRADE_OPTIONS } from "@/features/student-filter";
import { useRankingQuery } from "../model/queries";
import type { RankingCriterion, RankingParams } from "../model/types";
import { RankingTable } from "./RankingTable";

const CRITERION_LABEL = new Map<RankingCriterion, string>([
  ["TOTAL", "총점"],
  ...CERTIFICATION_CATEGORIES.map((category) => [category.code, category.name] as const),
]);

export function RankingPage() {
  const [params, setParams] = useState<RankingParams>({ grade: 1, classNumber: null, criterion: "TOTAL" });
  const { data: entries, isError, isPlaceholderData, refetch } = useRankingQuery(params);

  // 1학년 전용 항목은 2학년부터 기준에서 뺀다.
  const criteria: RankingCriterion[] = [
    "TOTAL",
    ...CERTIFICATION_CATEGORIES.filter((category) => params.grade === 1 || !category.firstGradeOnly).map(
      (category) => category.code,
    ),
  ];

  const changeGrade = (grade: number | null) => {
    if (grade == null) return;
    const firstGradeOnly = CERTIFICATION_CATEGORIES.some(
      (category) => category.code === params.criterion && category.firstGradeOnly,
    );
    setParams({ ...params, grade, criterion: grade !== 1 && firstGradeOnly ? "TOTAL" : params.criterion });
  };

  const scopeLabel = `${params.grade}학년${params.classNumber == null ? " 전체" : ` ${params.classNumber}반`}`;
  const criterionLabel = CRITERION_LABEL.get(params.criterion) ?? "";

  return (
    <main className="mx-auto w-full max-w-[1425px] px-4 py-8 sm:px-8">
      <div className="flex items-center gap-3 whitespace-nowrap">
        <h1 className="text-[20px] leading-[30px] font-semibold text-strong">순위 조회</h1>
        {entries && !isPlaceholderData && (
          <span className="text-[12px] leading-[18px] tracking-[0.08em] text-soft">{entries.length}명</span>
        )}
      </div>

      <div className="flex flex-col gap-5 pt-6">
        <div className="flex flex-wrap gap-x-10 gap-y-5">
          <ChipGroup
            label="학년"
            options={GRADE_OPTIONS}
            getLabel={(grade) => `${grade}학년`}
            value={params.grade}
            onChange={changeGrade}
          />
          <ChipGroup
            label="반 (선택하지 않으면 학년 전체)"
            options={CLASS_OPTIONS}
            getLabel={(classNumber) => `${classNumber}반`}
            value={params.classNumber}
            onChange={(classNumber) => setParams({ ...params, classNumber })}
          />
        </div>
        <ChipGroup
          label="기준"
          options={criteria}
          getLabel={(criterion) => CRITERION_LABEL.get(criterion) ?? criterion}
          value={params.criterion}
          onChange={(criterion) => criterion && setParams({ ...params, criterion })}
        />
      </div>

      <div className="pt-6">
        <RankingTable
          caption={`${scopeLabel} ${criterionLabel} 순위`}
          scoreLabel={criterionLabel}
          entries={entries}
          isUpdating={isPlaceholderData}
          isError={isError}
          onRetry={() => refetch()}
        />
      </div>
    </main>
  );
}
