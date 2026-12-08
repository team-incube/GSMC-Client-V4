"use client";

import { Input } from "@repo/ui";
import type { ReactNode } from "react";
import { CLASS_SCOPES, SORT_OPTIONS, type StudentListFilter } from "../model/filter";

type StudentFilterBarProps = {
  filter: StudentListFilter;
  onFilterChange: (filter: StudentListFilter) => void;
  // 정렬이 필요 없는 화면(심사 요청)에서는 끈다.
  showSort?: boolean;
};

export function StudentFilterBar({ filter, onFilterChange, showSort = true }: StudentFilterBarProps) {
  const isAllSelected = filter.grade == null && filter.classNumber == null;

  return (
    <div className="flex flex-col gap-4">
      <div role="group" aria-label="학급 선택" className="flex flex-wrap gap-2">
        <ChipButton
          selected={isAllSelected}
          onClick={() => onFilterChange({ ...filter, grade: null, classNumber: null })}
        >
          전체
        </ChipButton>
        {CLASS_SCOPES.map(({ grade, classNumber }) => (
          <ChipButton
            key={`${grade}-${classNumber ?? "all"}`}
            label={classNumber == null ? `${grade}학년 전체` : `${grade}학년 ${classNumber}반`}
            selected={filter.grade === grade && filter.classNumber === classNumber}
            onClick={() => onFilterChange({ ...filter, grade, classNumber })}
          >
            {classNumber == null ? `${grade}학년` : `${grade}-${classNumber}`}
          </ChipButton>
        ))}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="w-full sm:max-w-[240px]">
          <Input
            aria-label="이름 검색"
            placeholder="이름 검색"
            value={filter.name}
            onChange={(event) => onFilterChange({ ...filter, name: event.target.value })}
          />
        </div>

        {showSort && (
          <div role="group" aria-label="정렬 기준" className="flex flex-wrap gap-2">
            {SORT_OPTIONS.map((option) => (
              <ChipButton
                key={option.value}
                selected={filter.sort === option.value}
                onClick={() => onFilterChange({ ...filter, sort: option.value })}
              >
                {option.label}
              </ChipButton>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

type ChipButtonProps = {
  selected: boolean;
  // 화면에 줄여 쓴 버튼(예: 1-1)의 전체 이름을 읽어 주기 위한 값
  label?: string;
  onClick: () => void;
  children: ReactNode;
};

function ChipButton({ selected, label, onClick, children }: ChipButtonProps) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      aria-label={label}
      onClick={onClick}
      className={`h-8 rounded-md border px-4 text-[13px] leading-[19.5px] font-medium transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-brand focus-visible:outline-none ${
        selected ? "border-brand bg-brand text-white" : "border-line bg-surface text-body hover:bg-wash"
      }`}
    >
      {children}
    </button>
  );
}
