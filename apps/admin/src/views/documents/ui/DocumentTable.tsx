import { formatStudentNumber } from "@repo/lib";
import { buttonClassName, FileTextIcon } from "@repo/ui";
import type { ReactNode } from "react";
import { DOCUMENT_STATUS_LABEL, type DocumentScoreStatus, type EvidenceDocument } from "@/entities/document";

type DocumentTableProps = {
  documents: EvidenceDocument[] | undefined;
  // 이전 조건의 결과를 보여 주는 중이면 true
  isUpdating: boolean;
  isError: boolean;
  onRetry: () => void;
};

// 모바일에서 숨는 열과 상관없이 colSpan은 넉넉히 잡는다.
const COLUMN_COUNT = 6;

const STATUS_CLASS: Record<DocumentScoreStatus, string> = {
  INCOMPLETE: "text-soft",
  PENDING: "text-caution",
  APPROVED: "text-brand",
  REJECTED: "text-danger",
  SUPERSEDED: "text-soft",
};

export function DocumentTable({ documents, isUpdating, isError, onRetry }: DocumentTableProps) {
  return (
    <div className="overflow-hidden rounded-[10px] border border-line bg-surface">
      <table aria-busy={isUpdating} className="w-full table-fixed border-collapse text-left">
        <caption className="sr-only">증빙 서류 목록</caption>
        <thead>
          <tr className="border-b border-line bg-wash text-[11px] leading-[16.5px] font-medium tracking-[0.08em] text-soft uppercase">
            <th scope="col" className="px-4 py-4 font-medium sm:px-5">
              파일 이름
            </th>
            <th scope="col" className="hidden px-5 py-4 font-medium sm:table-cell sm:w-[22%]">
              학생
            </th>
            <th scope="col" className="hidden px-5 py-4 font-medium md:table-cell md:w-[14%]">
              카테고리
            </th>
            <th scope="col" className="hidden px-5 py-4 font-medium md:table-cell md:w-[14%]">
              서류 종류
            </th>
            <th scope="col" className="hidden w-[92px] px-5 py-4 font-medium sm:table-cell">
              상태
            </th>
            <th scope="col" className="w-[96px] px-4 py-4 text-right font-medium sm:px-5">
              <span className="sr-only">내려받기</span>
            </th>
          </tr>
        </thead>
        <tbody
          inert={isUpdating}
          className={`transition-opacity duration-200 motion-reduce:transition-none ${isUpdating ? "opacity-40" : ""}`}
        >
          {isError ? (
            <MessageRow>
              증빙 서류를 불러오지 못했어요.{" "}
              <button type="button" onClick={onRetry} className="font-medium text-brand hover:underline">
                다시 시도
              </button>
            </MessageRow>
          ) : documents ? (
            documents.length > 0 ? (
              documents.map((document) => {
                const student = document.studentNumber
                  ? `${document.studentName} · ${formatStudentNumber(document.studentNumber)}`
                  : document.studentName;
                return (
                  <tr key={document.fileId} className="border-b border-line text-[13px] leading-[19.5px] last:border-b-0">
                    <td className="h-[52px] px-4 py-2 sm:px-5">
                      <span className="flex items-center gap-2">
                        <FileTextIcon aria-hidden className="size-[15px] shrink-0 text-soft" />
                        <span className="min-w-0 truncate font-medium text-strong">{document.displayName}</span>
                      </span>
                      <span className="block truncate pl-[23px] text-[11px] leading-[16.5px] text-soft sm:hidden">
                        <span className={`font-medium ${STATUS_CLASS[document.scoreStatus]}`}>
                          {DOCUMENT_STATUS_LABEL[document.scoreStatus]}
                        </span>{" "}
                        · {student}
                      </span>
                    </td>
                    <td className="hidden truncate px-5 text-body sm:table-cell">{student}</td>
                    <td className="hidden truncate px-5 text-body md:table-cell">
                      {document.categoryName}
                    </td>
                    <td className="hidden truncate px-5 text-body md:table-cell">{document.documentType}</td>
                    <td
                      className={`hidden px-5 font-medium whitespace-nowrap sm:table-cell ${STATUS_CLASS[document.scoreStatus]}`}
                    >
                      {DOCUMENT_STATUS_LABEL[document.scoreStatus]}
                    </td>
                    <td className="px-4 text-right sm:px-5">
                      <a
                        href={document.downloadUri}
                        aria-label={`${document.displayName} 내려받기`}
                        className={buttonClassName({
                          variant: "secondary",
                          size: "md",
                          className: "whitespace-nowrap focus-visible:ring-2 focus-visible:ring-brand focus-visible:outline-none",
                        })}
                      >
                        내려받기
                      </a>
                    </td>
                  </tr>
                );
              })
            ) : (
              <MessageRow>조건에 맞는 증빙 서류가 없어요.</MessageRow>
            )
          ) : (
            Array.from({ length: 8 }, (_, i) => <SkeletonRow key={i} />)
          )}
        </tbody>
      </table>
    </div>
  );
}

function MessageRow({ children }: { children: ReactNode }) {
  return (
    <tr>
      <td colSpan={COLUMN_COUNT} className="px-5 py-16 text-center text-[13px] break-keep text-soft">
        {children}
      </td>
    </tr>
  );
}

const SKELETON_CELLS = [
  { width: 160, className: "" },
  { width: 90, className: "hidden sm:table-cell" },
  { width: 48, className: "hidden md:table-cell" },
  { width: 48, className: "hidden md:table-cell" },
  { width: 36, className: "hidden sm:table-cell" },
  { width: 56, className: "text-right" },
];

function SkeletonRow() {
  return (
    <tr aria-hidden className="border-b border-line last:border-b-0">
      {SKELETON_CELLS.map(({ width, className }, i) => (
        <td key={i} className={`h-[52px] px-4 sm:px-5 ${className}`}>
          <span className="inline-block h-3 max-w-full animate-pulse rounded bg-wash" style={{ width }} />
        </td>
      ))}
    </tr>
  );
}
