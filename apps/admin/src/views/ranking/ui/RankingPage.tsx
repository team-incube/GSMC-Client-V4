"use client";

import { CERTIFICATION_CATEGORIES, getCategoryName } from "@repo/lib";
import { FilterResetButton, FilterSelect } from "@repo/ui";
import { useState } from "react";
import { type RankingCriterion, type RankingParams, useRankingQuery } from "@/entities/ranking";
import { CLASS_OPTIONS, GRADE_OPTIONS } from "@/shared/config";
import { RankingTable } from "./RankingTable";

const criterionLabelOf = (criterion: RankingCriterion) =>
  criterion === "TOTAL" ? "총점" : getCategoryName(criterion);

// 1학년 전용 항목은 2학년부터 기준에서 뺀다.
const criteriaOf = (grade: number): RankingCriterion[] => [
  "TOTAL",
  ...CERTIFICATION_CATEGORIES.filter((category) => grade === 1 || !category.firstGradeOnly).map(
    (category) => category.code,
  ),
];

const INITIAL_PARAMS: RankingParams = { grade: 1, classNumber: null, criterion: "TOTAL" };

export function RankingPage() {
  const [params, setParams] = useState(INITIAL_PARAMS);
  const { data: entries, isError, isPlaceholderData, refetch } = useRankingQuery(params);
  const criteria = criteriaOf(params.grade);

  const changeGrade = (grade: number) => {
    const criterion = criteriaOf(grade).includes(params.criterion) ? params.criterion : "TOTAL";
    setParams({ ...params, grade, criterion });
  };

  const scopeLabel = `${params.grade}학년${params.classNumber == null ? " 전체" : ` ${params.classNumber}반`}`;
  const criterionLabel = criterionLabelOf(params.criterion);

  return (
    <main className="mx-auto w-full max-w-[1425px] px-4 py-8 sm:px-8">
      <div className="flex items-center gap-3 whitespace-nowrap">
        <h1 className="text-[20px] leading-[30px] font-semibold text-strong">순위 조회</h1>
        {entries && !isPlaceholderData && (
          <span className="text-[12px] leading-[18px] tracking-[0.08em] text-soft">{entries.length}명</span>
        )}
      </div>

      <div className="flex flex-col items-start gap-3 pt-6">
        <div className="flex flex-wrap gap-3">
          <FilterSelect
            label="학년"
            required
            options={GRADE_OPTIONS}
            getLabel={(grade) => `${grade}학년`}
            value={params.grade}
            onChange={changeGrade}
          />
          <FilterSelect
            label="반"
            options={CLASS_OPTIONS}
            getLabel={(classNumber) => `${classNumber}반`}
            value={params.classNumber}
            onChange={(classNumber) => setParams({ ...params, classNumber })}
          />
          <FilterSelect
            label="기준"
            required
            wide
            options={criteria}
            getLabel={criterionLabelOf}
            value={params.criterion}
            onChange={(criterion) => setParams({ ...params, criterion })}
          />
        </div>
        <FilterResetButton
          disabled={
            params.grade === INITIAL_PARAMS.grade &&
            params.classNumber === INITIAL_PARAMS.classNumber &&
            params.criterion === INITIAL_PARAMS.criterion
          }
          onClick={() => setParams(INITIAL_PARAMS)}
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
