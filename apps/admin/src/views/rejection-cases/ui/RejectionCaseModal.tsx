"use client";

import { useState } from "react";
import { toKstDateTime } from "@repo/lib";
import { Button, Modal, ModalBody, ModalFooter, ModalHeader } from "@repo/ui";
import { type RejectionCase, type RejectionCaseDetail, useRejectionCaseDetailQuery } from "@/entities/rejection-case";
import { EvidenceText, FileLink, Section, SubmissionRows } from "@/features/review-score";
import { SCORE_STATUS_CLASS, SCORE_STATUS_LABEL } from "@/shared/config";

type RejectionCaseModalProps = {
  item: RejectionCase;
  onClose: () => void;
};

export function RejectionCaseModal({ item, onClose }: RejectionCaseModalProps) {
  const { data: detail, isError, refetch } = useRejectionCaseDetailQuery(item.id);
  // 모달을 연 버튼. 닫을 때 포커스를 되돌린다.
  const [opener] = useState(() => document.activeElement);

  return (
    <Modal
      open
      onOpenChange={(open) => !open && onClose()}
      onCloseAutoFocus={(event) => {
        if (!(opener instanceof HTMLElement) || !opener.isConnected) return;
        event.preventDefault();
        opener.focus();
      }}
    >
      <ModalHeader eyebrow="반려 사례" title={item.categoryName} subtitle={item.activityName} />
      <ModalBody>
        {detail ? (
          <DetailContent detail={detail} />
        ) : isError ? (
          <p role="alert" className="py-10 text-center text-[13px] text-soft">
            반려 사례를 불러오지 못했어요.{" "}
            <button type="button" onClick={() => refetch()} className="font-medium text-brand hover:underline">
              다시 시도
            </button>
          </p>
        ) : (
          <div role="status" aria-label="불러오는 중" className="flex flex-col gap-3">
            <span className="h-16 animate-pulse rounded-lg bg-wash" />
            <span className="h-32 animate-pulse rounded-lg bg-wash" />
          </div>
        )}
      </ModalBody>
      <ModalFooter>
        <Button variant="secondary" onClick={onClose}>
          닫기
        </Button>
      </ModalFooter>
    </Modal>
  );
}

function DetailContent({ detail }: { detail: RejectionCaseDetail }) {
  const { submission, currentStatus } = detail;

  return (
    <>
      <div className="rounded-lg bg-wash px-4 py-3 text-[13px]">
        <p className="leading-[19.5px] font-semibold text-danger">
          반려 사유
          <time dateTime={detail.rejectedAt} className="pl-2 text-[12px] font-normal text-soft">
            {toKstDateTime(detail.rejectedAt)}
          </time>
        </p>
        <p className="pt-1 leading-[22px] break-words whitespace-pre-wrap text-body">{detail.reason}</p>
      </div>

      {submission ? (
        <>
          {submission.evidence && <EvidenceText evidence={submission.evidence} />}
          <SubmissionRows label="반려 당시 제출 내용" submission={submission} />
          <Section label="반려 당시 증빙서류">
            {submission.files.length > 0 ? (
              <ul className="flex flex-col gap-2">
                {submission.files.map((file, index) => {
                  const name = `${submission.files.length > 1 ? `${index + 1}. ` : ""}${file.documentType}`;
                  return (
                    <li key={file.id}>
                      {file.uri ? (
                        <FileLink name={name} uri={file.uri} />
                      ) : (
                        <p className="rounded-lg border border-line bg-wash px-[17px] py-[13px] text-[13px] leading-[19.5px] text-body">
                          {name} · 삭제된 파일이에요
                        </p>
                      )}
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="rounded-lg bg-wash px-4 py-3 text-[13px] leading-[19.5px] text-soft">첨부한 파일이 없어요.</p>
            )}
          </Section>
        </>
      ) : (
        <Section label="반려 당시 제출 내용">
          <p className="rounded-lg bg-wash px-4 py-3 text-[13px] leading-[19.5px] break-keep text-soft">
            제출 내용을 보존하기 전에 반려된 사례라 당시 내용과 증빙서류를 볼 수 없어요.
          </p>
        </Section>
      )}

      <Section label="현재 심사 상태">
        <div className="rounded-lg bg-wash px-4 py-3 text-[13px] leading-[19.5px]">
          {currentStatus ? (
            <>
              <p className={`font-semibold ${SCORE_STATUS_CLASS[currentStatus]}`}>{SCORE_STATUS_LABEL[currentStatus]}</p>
              <p className="pt-1 text-[12px] leading-[18px] break-keep text-soft">
                이 신청 건의 현재 상태예요. 자격증·봉사·수상·외부활동은 다시 제출하면 새 신청으로 등록되어 여기에 반영되지
                않아요.
              </p>
            </>
          ) : (
            <p className="text-soft">신청이 삭제되어 현재 상태를 확인할 수 없어요.</p>
          )}
        </div>
      </Section>
    </>
  );
}
