import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { Button, ChevronDownIcon, buttonClassName } from "@repo/ui";
import type { CertificationCategory, CertificationSubmission } from "@/entities/certification";
import {
  ResubmitConfirmModal,
  ScoreEditModal,
  ScoreSubmitModal,
  canEditSubmission,
  canSubmitScore,
  getReplaceableSubmissions,
  replacesBySubType,
} from "@/features/submit-score";
import { ProgressBar } from "./ProgressBar";
import { SubmissionList } from "./SubmissionList";

type CategoryRowProps = {
  category: CertificationCategory;
  // 알림에서 넘어왔을 때 펼치고 화면으로 스크롤한다.
  focused?: boolean;
};

export function CategoryRow({ category, focused = false }: CategoryRowProps) {
  const { code, name, score, expectedScore, maxScore, submissions } = category;
  const [open, setOpen] = useState(focused);
  const [prevFocused, setPrevFocused] = useState(focused);
  const [submitOpen, setSubmitOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [editing, setEditing] = useState<CertificationSubmission | null>(null);
  const panelId = useId();
  const rowRef = useRef<HTMLLIElement>(null);

  // 포커스 요청이 새로 들어오면 펼친다. 렌더 중에 맞춰야 effect에서 setState하지 않는다.
  if (focused !== prevFocused) {
    setPrevFocused(focused);
    if (focused) setOpen(true);
  }

  // 비누적 카테고리는 승인 전 신청이 있으면 다시 제출할 때 그 신청을 덮어쓴다. 먼저 알리고 제출한다.
  // 공인점수는 고른 시험 종류에 따라 교체 대상이 달라 제출 폼 안에서 알린다.
  const hasReplaceable = !replacesBySubType(category) && getReplaceableSubmissions(category).length > 0;
  const submitLabel = hasReplaceable ? "다시 제출" : "제출하기";

  const openSubmit = () => (hasReplaceable ? setConfirmOpen(true) : setSubmitOpen(true));

  useEffect(() => {
    if (!focused) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    rowRef.current?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
  }, [focused]);

  return (
    <li ref={rowRef} className="scroll-mt-20 border-b border-line last:border-b-0">
      <div className="flex items-center gap-3 px-4 py-3.5 sm:gap-4 sm:px-6">
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen(!open)}
          className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 self-stretch text-left sm:gap-4"
        >
          <ChevronDownIcon
            aria-hidden="true"
            className={`size-3.25 shrink-0 text-faint transition-transform duration-200 ease-out motion-reduce:transition-none ${open ? "rotate-180" : ""}`}
          />
          <span className="w-24 shrink-0 truncate text-[13px] leading-[19.5px] text-strong sm:w-28">{name}</span>
          <ProgressBar
            value={score}
            max={maxScore}
            expectedValue={expectedScore}
            label={`${name} 점수`}
            className="min-w-0 flex-1"
          />
          <span className="w-10 shrink-0 text-right text-[12px] leading-[18px] text-soft">
            {score}/{maxScore}
          </span>
        </button>
        {code === "PROJECT" ? (
          <Link href="/projects" className={buttonClassName({ size: "sm" })}>
            바로가기
          </Link>
        ) : canSubmitScore(code) ? (
          <Button size="sm" aria-label={`${name} ${submitLabel}`} onClick={openSubmit}>
            {submitLabel}
          </Button>
        ) : (
          // TODO: 나머지 카테고리의 제출 모달이 생기면 연결한다.
          <Button size="sm" aria-label={`${name} 제출하기`}>
            제출하기
          </Button>
        )}
      </div>
      <div
        id={panelId}
        className={`grid transition-[grid-template-rows] duration-200 ease-out motion-reduce:transition-none ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
      >
        <div className="overflow-hidden" inert={!open}>
          <SubmissionList
            submissions={submissions}
            canEdit={canEditSubmission}
            onEdit={canSubmitScore(code) ? setEditing : undefined}
          />
        </div>
      </div>
      {canSubmitScore(code) && (
        <>
          <ResubmitConfirmModal
            category={category}
            open={confirmOpen}
            onOpenChange={setConfirmOpen}
            onConfirm={() => {
              setConfirmOpen(false);
              setSubmitOpen(true);
            }}
            onEdit={(submission) => {
              setConfirmOpen(false);
              setEditing(submission);
            }}
          />
          <ScoreSubmitModal category={category} open={submitOpen} onOpenChange={setSubmitOpen} />
          <ScoreEditModal category={category} submission={editing} onClose={() => setEditing(null)} />
        </>
      )}
    </li>
  );
}
