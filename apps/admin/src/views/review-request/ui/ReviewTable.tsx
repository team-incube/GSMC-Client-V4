import { toKstDateTime } from "@repo/lib";
import type { ReactNode } from "react";
import type { PendingScore, ReviewedScore } from "@/entities/score";
import { toSubmissionSummary } from "@/features/review-score";
import { SCORE_STATUS_CLASS, SCORE_STATUS_LABEL } from "@/shared/config";
import type { ReviewTab } from "./ReviewTabs";

type Score = PendingScore | ReviewedScore;

type ReviewTableProps = {
  scores: Score[] | undefined;
  tab: ReviewTab;
  // 이전 필터의 결과를 보여 주는 중이면 true. 새 결과로 오인하거나 조작하지 않게 막는다.
  isUpdating: boolean;
  isError: boolean;
  emptyMessage: string;
  onRetry: () => void;
  onSelect: (score: Score) => void;
};

const DATE_LABEL: Record<ReviewTab, string> = {
  pending: "제출일",
  reviewed: "최근 변경일",
  recent: "심사 시각",
};

const formatClassInfo = ({ grade, classNumber, number }: PendingScore["student"]) =>
  grade == null || classNumber == null || number == null ? "-" : `${grade}학년 ${classNumber}반 ${number}번`;

export function ReviewTable({
  scores,
  tab,
  isUpdating,
  isError,
  emptyMessage,
  onRetry,
  onSelect,
}: ReviewTableProps) {
  const reviewed = tab !== "pending";
  const skeletonWidths = reviewed ? REVIEWED_SKELETON_WIDTHS : SKELETON_WIDTHS;
  const columnCount = skeletonWidths.length;

  return (
    <div className="overflow-x-auto rounded-[10px] border border-line bg-surface">
      <table aria-busy={isUpdating} className="w-full min-w-[720px] table-fixed border-collapse text-left">
        <thead>
          <tr className="border-b border-line bg-wash text-[11px] leading-[16.5px] font-medium tracking-[0.08em] text-soft uppercase">
            <th scope="col" className="w-[15%] px-5 py-4 font-medium">
              학생
            </th>
            <th scope="col" className="w-[13%] px-4 py-4 font-medium">
              카테고리
            </th>
            <th scope="col" className={`px-4 py-4 font-medium ${tab === "recent" ? "w-[25%]" : "w-[32%]"}`}>
              제출 내용
            </th>
            <th scope="col" className={`px-4 py-4 font-medium ${reviewed ? "w-[17%]" : "w-[25%]"}`}>
              파일
            </th>
            {reviewed && (
              <th scope="col" className="w-[10%] px-4 py-4 font-medium">
                결과
              </th>
            )}
            <th scope="col" className="px-4 py-4 font-medium">
              {DATE_LABEL[tab]}
            </th>
          </tr>
        </thead>
        <tbody
          inert={isUpdating}
          className={`transition-opacity duration-200 motion-reduce:transition-none ${isUpdating ? "opacity-40" : ""}`}
        >
          {scores ? (
            scores.length > 0 ? (
              scores.map((score) => (
                <ReviewRow key={score.scoreId} score={score} tab={tab} onSelect={onSelect} />
              ))
            ) : (
              <MessageRow columnCount={columnCount}>{emptyMessage}</MessageRow>
            )
          ) : isError ? (
            <MessageRow columnCount={columnCount}>
              {reviewed ? "심사 내역을" : "심사 요청을"} 불러오지 못했어요.{" "}
              <button type="button" onClick={onRetry} className="font-medium text-brand hover:underline">
                다시 시도
              </button>
            </MessageRow>
          ) : (
            Array.from({ length: 8 }, (_, i) => <SkeletonRow key={i} widths={skeletonWidths} />)
          )}
        </tbody>
      </table>
    </div>
  );
}

type ReviewRowProps = { score: Score; tab: ReviewTab; onSelect: (score: Score) => void };

function ReviewRow({ score, tab, onSelect }: ReviewRowProps) {
  const summary = toSubmissionSummary(score);
  const status = "status" in score ? score.status : undefined;
  const reviewedAt = tab === "recent" && "reviewedAt" in score ? score.reviewedAt : null;

  return (
    <tr
      onClick={() => onSelect(score)}
      className="cursor-pointer border-b border-line transition-colors last:border-b-0 hover:bg-wash"
    >
      <td className="h-[63px] px-5 py-2">
        <span className="block truncate text-[13px] leading-[19.5px] font-medium text-strong">{score.student.name}</span>
        <span className="block truncate text-[11px] leading-[16.5px] tracking-[0.08em] text-faint">
          {formatClassInfo(score.student)}
        </span>
      </td>
      <td className="px-4">
        <span className="inline-block max-w-full truncate rounded-full bg-wash px-2 py-0.5 align-middle text-[11px] leading-[16.5px] font-medium text-body">
          {score.categoryName}
        </span>
      </td>
      <td className="px-4">
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            onSelect(score);
          }}
          aria-label={`${score.student.name} ${score.categoryName} ${summary} ${status ? "심사 내역 보기" : "심사하기"}`}
          className="block max-w-full truncate rounded text-left text-[13px] leading-[19.5px] text-body focus-visible:ring-2 focus-visible:ring-brand focus-visible:outline-none"
        >
          {summary}
        </button>
      </td>
      <td className="truncate px-4 text-[12px] leading-[18px] text-soft">
        {score.files.length === 0
          ? "-"
          : score.files.length === 1
            ? score.files[0].displayName
            : `${score.files[0].displayName} 외 ${score.files.length - 1}개`}
      </td>
      {status && (
        <td className={`px-4 text-[13px] leading-[19.5px] font-medium whitespace-nowrap ${SCORE_STATUS_CLASS[status]}`}>
          {SCORE_STATUS_LABEL[status]}
        </td>
      )}
      <td className="px-4 text-[12px] leading-[18px] whitespace-nowrap text-soft">
        {reviewedAt ? toKstDateTime(reviewedAt) : score.updatedDate}
      </td>
    </tr>
  );
}

function MessageRow({ columnCount, children }: { columnCount: number; children: ReactNode }) {
  return (
    <tr>
      <td colSpan={columnCount} className="px-5 py-16 text-center text-[13px] break-keep text-soft">
        {children}
      </td>
    </tr>
  );
}

const SKELETON_WIDTHS = [48, 56, 160, 120, 72];
const REVIEWED_SKELETON_WIDTHS = [48, 56, 160, 120, 40, 72];

function SkeletonRow({ widths }: { widths: number[] }) {
  return (
    <tr aria-hidden className="border-b border-line last:border-b-0">
      {widths.map((width, i) => (
        <td key={i} className="h-[63px] px-4 first:px-5">
          <span className="inline-block h-3 max-w-full animate-pulse rounded bg-wash" style={{ width }} />
        </td>
      ))}
    </tr>
  );
}
