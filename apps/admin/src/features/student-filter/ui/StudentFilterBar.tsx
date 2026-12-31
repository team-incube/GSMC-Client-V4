"use client";

import type { ReactNode } from "react";
import { FilterResetButton, FilterSelect, Input } from "@repo/ui";
import { CLASS_OPTIONS, GRADE_OPTIONS, MAX_SEARCH_LENGTH } from "@/shared/config";
import { INITIAL_FILTER, SORT_OPTIONS, type StudentListFilter } from "../model/filter";

type StudentFilterBarProps = {
  filter: StudentListFilter;
  onFilterChange: (filter: StudentListFilter) => void;
  // 정렬이 필요 없는 화면(심사 요청)에서는 끈다.
  showSort?: boolean;
  // '필터 초기화'로 돌아갈 상태
  resetFilter?: StudentListFilter;
  // 화면별 추가 검색창. 값은 화면이 들고 있으므로 '필터 초기화'에 필요한 상태와 동작을 함께 받는다.
  extraSearch?: { input: ReactNode; isDirty: boolean; onReset: () => void };
};

const SORT_VALUES = SORT_OPTIONS.map((option) => option.value);

export function StudentFilterBar({
  filter,
  onFilterChange,
  showSort = true,
  resetFilter = INITIAL_FILTER,
  extraSearch,
}: StudentFilterBarProps) {
  const isReset = (Object.keys(resetFilter) as (keyof StudentListFilter)[]).every(
    (key) => filter[key] === resetFilter[key],
  );

  return (
    <div className="flex flex-col items-start gap-3">
      <div className="flex flex-wrap gap-3">
        <FilterSelect
          label="학년"
          options={GRADE_OPTIONS}
          getLabel={(grade) => `${grade}학년`}
          value={filter.grade}
          onChange={(grade) => onFilterChange({ ...filter, grade, classNumber: null })}
        />
        <FilterSelect
          label="반"
          options={CLASS_OPTIONS}
          getLabel={(classNumber) => `${classNumber}반`}
          value={filter.classNumber}
          // 반만으로는 조회하지 않아 학년을 먼저 고르게 한다.
          disabled={filter.grade == null}
          onChange={(classNumber) => onFilterChange({ ...filter, classNumber })}
        />
        {showSort && (
          <FilterSelect
            label="정렬"
            required
            options={SORT_VALUES}
            getLabel={(value) => SORT_OPTIONS.find((option) => option.value === value)!.label}
            value={filter.sort}
            onChange={(sort) => onFilterChange({ ...filter, sort })}
          />
        )}
        <div className="w-full sm:w-60">
          <Input
            type="search"
            aria-label="이름 검색"
            placeholder="이름 검색"
            maxLength={MAX_SEARCH_LENGTH}
            value={filter.name}
            onChange={(event) => onFilterChange({ ...filter, name: event.target.value })}
          />
        </div>
        {extraSearch?.input}
      </div>

      <FilterResetButton
        disabled={isReset && !extraSearch?.isDirty}
        onClick={() => {
          onFilterChange(resetFilter);
          extraSearch?.onReset();
        }}
      />
    </div>
  );
}
