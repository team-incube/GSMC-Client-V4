"use client";

import {
  CERTIFICATION_CATEGORIES,
  type CertificationCategoryCode,
  EVIDENCE_CATEGORY_CODES,
  getCategoryName,
  useDocumentTypeOptionsQuery,
} from "@repo/lib";
import { FilterResetButton, FilterSelect, Input } from "@repo/ui";
import { useState } from "react";
import { useHomeroomDefault } from "@/entities/member";
import type { EvidenceDocumentFilter } from "@/entities/document";
import { CLASS_OPTIONS, GRADE_OPTIONS, MAX_SEARCH_LENGTH, SCORE_STATUS_LABEL, type ScoreStatus } from "@/shared/config";
import { Pagination } from "@/shared/ui";
import { useDocumentList } from "../model/useDocumentList";
import { DocumentTable } from "./DocumentTable";

// 증빙 파일을 내는 카테고리만 고를 수 있다.
const CATEGORY_OPTIONS = CERTIFICATION_CATEGORIES.filter((category) => EVIDENCE_CATEGORY_CODES.includes(category.code)).map(
  (category) => category.code,
);

const STATUS_OPTIONS: ScoreStatus[] = ["PENDING", "APPROVED", "REJECTED"];

const INITIAL_FILTER: EvidenceDocumentFilter = {
  grade: null,
  classNumber: null,
  categoryCode: null,
  documentType: null,
  scoreStatus: null,
  page: 1,
};

export function DocumentsPage() {
  const [filter, setFilter] = useState<EvidenceDocumentFilter>(INITIAL_FILTER);
  const [query, setQuery] = useState("");
  const { homeroomClass, isHomeroomPending } = useHomeroomDefault((next) =>
    setFilter((current) => ({ ...current, ...next, page: 1 })),
  );
  const resetFilter: EvidenceDocumentFilter = { ...INITIAL_FILTER, ...homeroomClass };

  const { data, isError, isPlaceholderData, refetch, isSubmissionSearchError, refetchSubmissionSearch } = useDocumentList(
    filter,
    query,
    { enabled: !isHomeroomPending },
  );

  // 목록이 줄어 보던 페이지가 없어지면 마지막 페이지로 옮긴다.
  if (data && !isPlaceholderData && filter.page > data.totalPages) setFilter({ ...filter, page: data.totalPages });

  // 조건이 바뀌면 첫 페이지부터 본다.
  const updateFilter = (patch: Partial<EvidenceDocumentFilter>) => setFilter({ ...filter, ...patch, page: 1 });
  const { data: documentTypes = [] } = useDocumentTypeOptionsQuery(filter.categoryCode);

  return (
    <main className="mx-auto w-full max-w-[1425px] px-4 py-8 sm:px-8">
      <div className="flex items-center gap-3 whitespace-nowrap">
        <h1 className="text-[20px] leading-[30px] font-semibold text-strong">증빙 서류 모아보기</h1>
        {data && !isPlaceholderData && (
          <span className="text-[12px] leading-[18px] tracking-[0.08em] text-soft">{data.totalCount}건</span>
        )}
      </div>

      <div className="flex flex-col items-start gap-3 pt-6">
        <div className="flex flex-wrap gap-3">
          <FilterSelect
            label="학년"
            options={GRADE_OPTIONS}
            getLabel={(grade) => `${grade}학년`}
            value={filter.grade}
            // 학년을 바꾸거나 풀면 반 선택도 푼다.
            onChange={(grade) => updateFilter({ grade, classNumber: null })}
          />
          <FilterSelect
            label="반"
            options={CLASS_OPTIONS}
            getLabel={(classNumber) => `${classNumber}반`}
            value={filter.classNumber}
            disabled={filter.grade == null}
            onChange={(classNumber) => updateFilter({ classNumber })}
          />
          <FilterSelect<CertificationCategoryCode>
            label="카테고리"
            wide
            options={CATEGORY_OPTIONS}
            getLabel={getCategoryName}
            value={filter.categoryCode}
            onChange={(categoryCode) => updateFilter({ categoryCode, documentType: null })}
          />
          {documentTypes.length > 1 && (
            <FilterSelect
              label="서류 종류"
              wide
              options={documentTypes}
              getLabel={(documentType) => documentType}
              value={filter.documentType}
              onChange={(documentType) => updateFilter({ documentType })}
            />
          )}
          <FilterSelect<ScoreStatus>
            label="심사 상태"
            options={STATUS_OPTIONS}
            getLabel={(status) => SCORE_STATUS_LABEL[status]}
            value={filter.scoreStatus}
            onChange={(scoreStatus) => updateFilter({ scoreStatus })}
          />
          <div className="w-full sm:w-72">
            <Input
              type="search"
              aria-label="증빙 서류 검색"
              placeholder="파일 이름, 학생, 활동명, 증빙 내용 검색"
              maxLength={MAX_SEARCH_LENGTH}
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                updateFilter({});
              }}
            />
          </div>
        </div>
        <FilterResetButton
          disabled={
            filter.grade === resetFilter.grade &&
            filter.classNumber === resetFilter.classNumber &&
            !filter.categoryCode &&
            !filter.documentType &&
            !filter.scoreStatus &&
            !query
          }
          onClick={() => {
            setFilter(resetFilter);
            setQuery("");
          }}
        />
      </div>

      {isSubmissionSearchError && !isError && (
        <p role="status" className="pt-5 text-[13px] leading-[19.5px] break-keep text-caution">
          활동명·증빙 내용은 검색하지 못해 파일 이름과 학생으로 찾은 결과만 보여 드려요.{" "}
          <button
            type="button"
            onClick={() => refetchSubmissionSearch()}
            className="font-medium text-brand hover:underline"
          >
            다시 시도
          </button>
        </p>
      )}

      <div className="pt-6">
        <DocumentTable
          documents={data?.documents}
          isUpdating={isPlaceholderData}
          isError={isError}
          onRetry={() => refetch()}
        />
      </div>

      {data && (
        <Pagination
          page={filter.page}
          totalPages={data.totalPages}
          onPageChange={(page) => setFilter({ ...filter, page })}
        />
      )}
    </main>
  );
}
