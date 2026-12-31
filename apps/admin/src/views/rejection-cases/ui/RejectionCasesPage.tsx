"use client";

import { CERTIFICATION_CATEGORIES, getCategoryName, toKstDate } from "@repo/lib";
import { Button, FilterResetButton, FilterSelect, Input } from "@repo/ui";
import { useState } from "react";
import { type RejectionCase, type RejectionCaseParams, useRejectionCasesQuery } from "@/entities/rejection-case";
import { RejectionCaseList } from "./RejectionCaseList";
import { RejectionCaseModal } from "./RejectionCaseModal";

// 한 번에 그리는 카드 수. 연도 전체를 그리면 수천 건에서 화면이 무거워진다.
const PAGE_SIZE = 20;

const CATEGORY_OPTIONS = CERTIFICATION_CATEGORIES.map((category) => category.code);

export function RejectionCasesPage() {
  // 서버(UTC)와 브라우저가 같은 연도를 보도록 KST로 계산한다. 모듈 최상단에 두면 서버 시작 시점의 연도로 굳는다.
  const thisYear = Number(toKstDate(new Date().toISOString()).slice(0, 4));
  const yearOptions = [thisYear, thisYear - 1];
  const [params, setParams] = useState<RejectionCaseParams>({ year: thisYear, category: null, keyword: "" });
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [selected, setSelected] = useState<RejectionCase | null>(null);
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
        반려된 제출물의 영역, 활동명, 반려 사유를 모아 봅니다. 학생 이름과 학번은 표시하지 않습니다. 반려 당시 기록이라
        이후 재제출되거나 승인된 건도 포함되며, 그 신청 건의 현재 상태는 상세에서 볼 수 있습니다.
        자격증·봉사·수상·외부활동은 다시 제출하면 새 신청으로 등록되어 현재 상태에 반영되지 않습니다.
      </p>

      <div className="flex flex-col items-start gap-3 pt-6">
        <div className="flex flex-wrap gap-3">
          <FilterSelect
            label="연도"
            required
            options={yearOptions}
            getLabel={(year) => `${year}년`}
            value={params.year}
            onChange={(year) => {
              setParams({ ...params, year });
              setVisibleCount(PAGE_SIZE);
            }}
          />
          <FilterSelect
            label="영역"
            wide
            options={CATEGORY_OPTIONS}
            getLabel={getCategoryName}
            value={params.category}
            onChange={(category) => {
              setParams({ ...params, category });
              setVisibleCount(PAGE_SIZE);
            }}
          />
          <div className="w-full sm:w-60">
            <Input
              type="search"
              aria-label="반려 사례 검색"
              placeholder="활동명, 반려 사유, 영역 검색"
              value={params.keyword}
              onChange={(event) => {
                setParams({ ...params, keyword: event.target.value });
                setVisibleCount(PAGE_SIZE);
              }}
            />
          </div>
        </div>
        <FilterResetButton
          disabled={params.year === thisYear && !params.category && !params.keyword}
          onClick={() => {
            setParams({ year: thisYear, category: null, keyword: "" });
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
          onSelect={setSelected}
        />
      </div>

      {cases && cases.length > visibleCount && (
        <div className="flex justify-center pt-6">
          <Button variant="secondary" size="md" onClick={() => setVisibleCount(visibleCount + PAGE_SIZE)}>
            더 보기 ({visibleCount} / {cases.length})
          </Button>
        </div>
      )}

      {selected && <RejectionCaseModal item={selected} onClose={() => setSelected(null)} />}
    </main>
  );
}
