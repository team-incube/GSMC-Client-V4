import { toKstDate } from "@repo/lib";
import type { ReactNode } from "react";
import type { RejectionCase } from "@/entities/rejection-case";

type RejectionCaseListProps = {
  cases: RejectionCase[] | undefined;
  // 이전 조건의 결과를 보여 주는 중이면 true
  isUpdating: boolean;
  isError: boolean;
  onRetry: () => void;
  onSelect: (item: RejectionCase) => void;
};

const CARD = "rounded-[10px] border border-line bg-surface";

export function RejectionCaseList({ cases, isUpdating, isError, onRetry, onSelect }: RejectionCaseListProps) {
  if (isError) {
    return (
      <Message>
        반려 사례를 불러오지 못했어요.{" "}
        <button type="button" onClick={onRetry} className="font-medium text-brand hover:underline">
          다시 시도
        </button>
      </Message>
    );
  }

  if (!cases) {
    return (
      <ul aria-hidden className="flex flex-col gap-3">
        {Array.from({ length: 4 }, (_, i) => (
          <li key={i} className={`${CARD} flex flex-col gap-3 px-5 py-4`}>
            <span className="h-3 w-24 animate-pulse rounded bg-wash" />
            <span className="h-3 w-full max-w-[480px] animate-pulse rounded bg-wash" />
          </li>
        ))}
      </ul>
    );
  }

  if (cases.length === 0) return <Message>조건에 맞는 반려 사례가 없어요.</Message>;

  return (
    <ul
      aria-busy={isUpdating}
      inert={isUpdating}
      className={`flex flex-col gap-3 transition-opacity duration-200 motion-reduce:transition-none ${isUpdating ? "opacity-40" : ""}`}
    >
      {cases.map((item) => (
        <li
          key={item.id}
          className={`${CARD} relative px-5 py-4 transition-colors focus-within:border-brand hover:border-brand`}
        >
          <article className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] leading-[18px]">
              <span className="rounded-md bg-brandwash px-2 py-0.5 font-medium text-branddark">
                {item.categoryName}
              </span>
              <time dateTime={item.rejectedAt} className="tracking-[0.04em] text-soft">
                {toKstDate(item.rejectedAt)}
              </time>
              <button
                type="button"
                aria-label={`${item.activityName ?? item.categoryName} 반려 사례 상세 보기`}
                onClick={() => onSelect(item)}
                className="ml-auto rounded font-medium text-soft after:absolute after:inset-0 after:rounded-[10px] focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-brand"
              >
                상세 보기
              </button>
            </div>
            {item.activityName && (
              <h2 className="text-[15px] leading-[22.5px] font-semibold break-keep text-strong">{item.activityName}</h2>
            )}
            <p className="text-[13px] leading-[19.5px] break-keep whitespace-pre-line text-body">{item.reason}</p>
          </article>
        </li>
      ))}
    </ul>
  );
}

function Message({ children }: { children: ReactNode }) {
  return <div className={`${CARD} px-5 py-16 text-center text-[13px] break-keep text-soft`}>{children}</div>;
}
