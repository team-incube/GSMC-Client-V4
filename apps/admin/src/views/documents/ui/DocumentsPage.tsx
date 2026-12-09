"use client";

import { CERTIFICATION_CATEGORIES, DOCUMENT_TYPE_OPTIONS, type CertificationCategoryCode } from "@repo/lib";
import { useState } from "react";
import { type EvidenceDocumentFilter, useEvidenceDocumentsQuery } from "@/entities/document";
import { CLASS_OPTIONS, GRADE_OPTIONS } from "@/shared/config";
import { ChipGroup } from "@/shared/ui";
import { DocumentTable } from "./DocumentTable";

// 증빙 파일을 내는 카테고리만 고를 수 있다.
const CATEGORY_OPTIONS = CERTIFICATION_CATEGORIES.filter((category) => DOCUMENT_TYPE_OPTIONS[category.code]).map(
  (category) => category.code,
);
const CATEGORY_NAME = new Map(CERTIFICATION_CATEGORIES.map((category) => [category.code, category.name]));

const INITIAL_FILTER: EvidenceDocumentFilter = {
  grade: null,
  classNumber: null,
  categoryCode: null,
  documentType: null,
  page: 1,
};

export function DocumentsPage() {
  const [filter, setFilter] = useState<EvidenceDocumentFilter>(INITIAL_FILTER);
  const { data, isError, isPlaceholderData, refetch } = useEvidenceDocumentsQuery(filter);

  // 조건이 바뀌면 첫 페이지부터 본다.
  const updateFilter = (patch: Partial<EvidenceDocumentFilter>) => setFilter({ ...filter, ...patch, page: 1 });
  const documentTypes = filter.categoryCode ? (DOCUMENT_TYPE_OPTIONS[filter.categoryCode] ?? []) : [];

  return (
    <main className="mx-auto w-full max-w-[1425px] px-4 py-8 sm:px-8">
      <div className="flex items-center gap-3 whitespace-nowrap">
        <h1 className="text-[20px] leading-[30px] font-semibold text-strong">증빙 서류 모아보기</h1>
        {data && !isPlaceholderData && (
          <span className="text-[12px] leading-[18px] tracking-[0.08em] text-soft">{data.totalCount}건</span>
        )}
      </div>

      <div className="flex flex-col gap-5 pt-6">
        <div className="flex flex-wrap gap-x-10 gap-y-5">
          <ChipGroup
            label="학년"
            options={GRADE_OPTIONS}
            getLabel={(grade) => `${grade}학년`}
            value={filter.grade}
            // 학년을 바꾸거나 풀면 반 선택도 푼다.
            onChange={(grade) => updateFilter({ grade, classNumber: null })}
          />
          {filter.grade != null && (
            <ChipGroup
              label="반"
              options={CLASS_OPTIONS}
              getLabel={(classNumber) => `${classNumber}반`}
              value={filter.classNumber}
              onChange={(classNumber) => updateFilter({ classNumber })}
            />
          )}
        </div>
        <ChipGroup<CertificationCategoryCode>
          label="카테고리"
          options={CATEGORY_OPTIONS}
          getLabel={(code) => CATEGORY_NAME.get(code) ?? code}
          value={filter.categoryCode}
          onChange={(categoryCode) => updateFilter({ categoryCode, documentType: null })}
        />
        {documentTypes.length > 1 && (
          <ChipGroup
            label="서류 종류"
            options={documentTypes}
            getLabel={(documentType) => documentType}
            value={filter.documentType}
            onChange={(documentType) => updateFilter({ documentType })}
          />
        )}
      </div>

      <div className="pt-6">
        <DocumentTable
          documents={data?.documents}
          getCategoryName={(code) => CATEGORY_NAME.get(code) ?? code}
          isUpdating={isPlaceholderData}
          isError={isError}
          onRetry={() => refetch()}
        />
      </div>

      {data && data.totalPages > 1 && (
        <nav aria-label="페이지" className="flex items-center justify-center gap-3 pt-6">
          <PageButton disabled={filter.page <= 1} onClick={() => setFilter({ ...filter, page: filter.page - 1 })}>
            이전
          </PageButton>
          <span className="text-[13px] leading-[19.5px] text-soft">
            {filter.page} / {data.totalPages}
          </span>
          <PageButton
            disabled={filter.page >= data.totalPages}
            onClick={() => setFilter({ ...filter, page: filter.page + 1 })}
          >
            다음
          </PageButton>
        </nav>
      )}
    </main>
  );
}

function PageButton({ disabled, onClick, children }: { disabled: boolean; onClick: () => void; children: string }) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="h-8 rounded-md border border-line bg-surface px-3.5 text-[13px] leading-[19.5px] font-medium text-body transition-colors hover:bg-wash disabled:pointer-events-none disabled:opacity-50"
    >
      {children}
    </button>
  );
}
