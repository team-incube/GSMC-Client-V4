"use client";

import { CERTIFICATION_CATEGORIES, type CertificationCategoryCode } from "@repo/lib";
import { useState } from "react";
import { type RejectionCaseParams, useRejectionCasesQuery } from "@/entities/rejection-case";
import { ChipGroup } from "@/shared/ui";
import { RejectionCaseList } from "./RejectionCaseList";

const THIS_YEAR = new Date().getFullYear();
const YEAR_OPTIONS = [THIS_YEAR, THIS_YEAR - 1] as const;

const CATEGORY_NAME = new Map<CertificationCategoryCode, string>(
  CERTIFICATION_CATEGORIES.map((category) => [category.code, category.name]),
);
const CATEGORY_OPTIONS = CERTIFICATION_CATEGORIES.map((category) => category.code);

export function RejectionCasesPage() {
  const [params, setParams] = useState<RejectionCaseParams>({ year: THIS_YEAR, category: null });
  const { data: cases, isError, isPlaceholderData, refetch } = useRejectionCasesQuery(params);

  return (
    <main className="mx-auto w-full max-w-[1425px] px-4 py-8 sm:px-8">
      <div className="flex items-center gap-3 whitespace-nowrap">
        <h1 className="text-[20px] leading-[30px] font-semibold text-strong">반려 사례</h1>
        {cases && !isPlaceholderData && (
          <span className="text-[12px] leading-[18px] tracking-[0.08em] text-soft">{cases.length}건</span>
        )}
      </div>
      <p className="pt-2 text-[13px] leading-[19.5px] break-keep text-soft">
        반려된 제출물의 영역, 활동명, 반려 사유를 모아 봅니다. 학생 정보는 표시하지 않습니다.
      </p>

      <div className="flex flex-wrap gap-x-10 gap-y-5 pt-6">
        <ChipGroup
          label="연도"
          options={YEAR_OPTIONS}
          getLabel={(year) => `${year}년`}
          allowDeselect={false}
          value={params.year}
          onChange={(year) => setParams({ ...params, year })}
        />
        <ChipGroup
          label="영역 (선택하지 않으면 전체)"
          options={CATEGORY_OPTIONS}
          getLabel={(code) => CATEGORY_NAME.get(code) ?? code}
          value={params.category}
          onChange={(category) => setParams({ ...params, category })}
        />
      </div>

      <div className="pt-6">
        <RejectionCaseList
          cases={cases}
          getCategoryName={(code) => CATEGORY_NAME.get(code) ?? code}
          isUpdating={isPlaceholderData}
          isError={isError}
          onRetry={() => refetch()}
        />
      </div>
    </main>
  );
}
