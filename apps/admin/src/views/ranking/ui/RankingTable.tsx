import type { ReactNode } from "react";
import type { RankingEntry } from "@/entities/ranking";

type RankingTableProps = {
  caption: string;
  scoreLabel: string;
  entries: RankingEntry[] | undefined;
  // 이전 조건의 결과를 보여 주는 중이면 true
  isUpdating: boolean;
  isError: boolean;
  onRetry: () => void;
};

// 모바일에서 숨는 열과 상관없이 colSpan은 넉넉히 잡는다.
const COLUMN_COUNT = 4;

const formatClassInfo = ({ grade, classNumber, number }: RankingEntry) => `${grade}학년 ${classNumber}반 ${number}번`;

export function RankingTable({ caption, scoreLabel, entries, isUpdating, isError, onRetry }: RankingTableProps) {
  return (
    <div className="overflow-hidden rounded-[10px] border border-line bg-surface">
      <table aria-busy={isUpdating} className="w-full table-fixed border-collapse text-left">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-b border-line bg-wash text-[11px] leading-[16.5px] font-medium tracking-[0.08em] text-soft uppercase">
            <th scope="col" className="w-[64px] px-4 py-4 text-center font-medium sm:w-[12%] sm:px-5">
              순위
            </th>
            <th scope="col" className="px-4 py-4 font-medium sm:w-[30%] sm:px-5">
              이름
            </th>
            <th scope="col" className="hidden px-5 py-4 font-medium sm:table-cell">
              학년·반·번호
            </th>
            <th scope="col" className="w-[96px] truncate px-4 py-4 text-right font-medium sm:w-[20%] sm:px-5">
              {scoreLabel}
            </th>
          </tr>
        </thead>
        <tbody
          inert={isUpdating}
          className={`transition-opacity duration-200 motion-reduce:transition-none ${isUpdating ? "opacity-40" : ""}`}
        >
          {entries ? (
            entries.length > 0 ? (
              entries.map((entry) => (
                <tr key={entry.memberId} className="border-b border-line text-[13px] leading-[19.5px] last:border-b-0">
                  <td
                    className={`h-[52px] px-4 text-center font-semibold sm:px-5 ${entry.rank <= 3 ? "text-brand" : "text-soft"}`}
                  >
                    {entry.rank}
                  </td>
                  <td className="px-4 py-2 sm:px-5">
                    <span className="block truncate font-medium text-strong">{entry.name}</span>
                    <span className="block truncate text-[11px] leading-[16.5px] text-soft sm:hidden">
                      {formatClassInfo(entry)}
                    </span>
                  </td>
                  <td className="hidden px-5 tracking-[0.08em] text-body sm:table-cell">{formatClassInfo(entry)}</td>
                  <td className="px-4 text-right font-semibold whitespace-nowrap text-strong sm:px-5">{entry.score}점</td>
                </tr>
              ))
            ) : (
              <MessageRow>조건에 맞는 학생이 없어요.</MessageRow>
            )
          ) : isError ? (
            <MessageRow>
              순위를 불러오지 못했어요.{" "}
              <button type="button" onClick={onRetry} className="font-medium text-brand hover:underline">
                다시 시도
              </button>
            </MessageRow>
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
  { width: 20, className: "text-center" },
  { width: 48, className: "" },
  { width: 90, className: "hidden sm:table-cell" },
  { width: 36, className: "text-right" },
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
