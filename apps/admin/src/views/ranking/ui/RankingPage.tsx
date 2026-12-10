"use client";

import { CERTIFICATION_CATEGORIES, getCategoryName } from "@repo/lib";
import { FilterResetButton, FilterSelect } from "@repo/ui";
import { useState } from "react";
import { type HomeroomClass, useHomeroomDefault } from "@/entities/member";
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
  const criteria = criteriaOf(params.grade);

  // 새 학년에 없는 기준을 보고 있었다면 총점으로 되돌린다.
  const withGrade = (current: RankingParams, grade: number): RankingParams => ({
    ...current,
    grade,
    criterion: criteriaOf(grade).includes(current.criterion) ? current.criterion : "TOTAL",
  });
  const changeGrade = (grade: number) => setParams(withGrade(params, grade));

  // 순위는 학년이 꼭 있어야 해서 담임이 아니면 기본 학년을 쓴다.
  const withHomeroom = (current: RankingParams, { grade, classNumber }: HomeroomClass): RankingParams => ({
    ...withGrade(current, grade ?? INITIAL_PARAMS.grade),
    classNumber,
  });
  const { homeroomClass, isHomeroomPending } = useHomeroomDefault((next) =>
    setParams((current) => withHomeroom(current, next)),
  );
  const resetParams = withHomeroom(INITIAL_PARAMS, homeroomClass);

  const { data: entries, isError, isPlaceholderData, refetch } = useRankingQuery(params, {
    enabled: !isHomeroomPending,
  });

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
            params.grade === resetParams.grade &&
            params.classNumber === resetParams.classNumber &&
            params.criterion === resetParams.criterion
          }
          onClick={() => setParams(resetParams)}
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
