"use client";

import { CERTIFICATION_CATEGORIES, getCategoryName, toKstDate } from "@repo/lib";
import { Button } from "@repo/ui";
import { useState } from "react";
import { type RejectionCaseParams, useRejectionCasesQuery } from "@/entities/rejection-case";
import { ChipGroup } from "@/shared/ui";
import { RejectionCaseList } from "./RejectionCaseList";

// 한 번에 그리는 카드 수. 연도 전체를 그리면 수천 건에서 화면이 무거워진다.
const PAGE_SIZE = 20;

const CATEGORY_OPTIONS = CERTIFICATION_CATEGORIES.map((category) => category.code);

export function RejectionCasesPage() {
  // 서버(UTC)와 브라우저가 같은 연도를 보도록 KST로 계산한다. 모듈 최상단에 두면 서버 시작 시점의 연도로 굳는다.
  const thisYear = Number(toKstDate(new Date().toISOString()).slice(0, 4));
  const yearOptions = [thisYear, thisYear - 1];
  const [params, setParams] = useState<RejectionCaseParams>({ year: thisYear, category: null });
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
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
          options={yearOptions}
          getLabel={(year) => `${year}년`}
          allowDeselect={false}
          value={params.year}
          onChange={(year) => {
            setParams({ ...params, year });
            setVisibleCount(PAGE_SIZE);
          }}
        />
        <ChipGroup
          label="영역 (선택하지 않으면 전체)"
          options={CATEGORY_OPTIONS}
          getLabel={getCategoryName}
          value={params.category}
          onChange={(category) => {
            setParams({ ...params, category });
            setVisibleCount(PAGE_SIZE);
          }}
        />
      </div>

      <div className="pt-6">
        <RejectionCaseList
          cases={cases?.slice(0, visibleCount)}
          isUpdating={isPlaceholderData}
          isError={isError}
          onRetry={() => refetch()}
        />
      </div>

      {cases && cases.length > visibleCount && (
        <div className="flex justify-center pt-6">
          <Button variant="secondary" size="md" onClick={() => setVisibleCount(visibleCount + PAGE_SIZE)}>
            더 보기 ({visibleCount} / {cases.length})
          </Button>
        </div>
      )}
    </main>
  );
}
