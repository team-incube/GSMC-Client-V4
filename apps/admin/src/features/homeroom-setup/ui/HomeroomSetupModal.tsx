"use client";

import { useState } from "react";
import { toast } from "sonner";
import { GraphqlRequestError } from "@repo/lib";
import { Button, Modal, ModalBody, ModalFooter, ModalHeader } from "@repo/ui";
import { type Homeroom, useMyHomeroomMutation } from "@/entities/member";
import { ChipGroup } from "./ChipGroup";

const GRADE_OPTIONS = [1, 2] as const;
const CLASS_OPTIONS = [1, 2, 3, 4] as const;

type HomeroomSetupModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  // 처음 로그인했을 때 띄우는지. 닫으면 건너뛴 것으로 저장한다.
  isFirstPrompt?: boolean;
  initialHomeroom?: Homeroom | null;
};

export function HomeroomSetupModal({
  open,
  onOpenChange,
  isFirstPrompt = false,
  initialHomeroom = null,
}: HomeroomSetupModalProps) {
  const [grade, setGrade] = useState<number | null>(initialHomeroom?.grade ?? null);
  const [classNumber, setClassNumber] = useState<number | null>(initialHomeroom?.classNumber ?? null);
  const { mutate, isPending } = useMyHomeroomMutation();

  const submit = (input: Parameters<typeof mutate>[0]) =>
    mutate(input, {
      onSuccess: () => onOpenChange(false),
      onError: (error) =>
        toast.error(
          error instanceof GraphqlRequestError && error.code === "HOMEROOM_ALREADY_ASSIGNED"
            ? "이미 다른 선생님이 담임으로 등록한 반이에요."
            : "담임 학급을 저장하지 못했어요. 다시 시도해 주세요.",
        ),
    });

  const handleOpenChange = (next: boolean) => {
    // 저장 중에는 닫지 않는다. 결과가 오면 onSuccess에서 닫는다.
    if (isPending) return;
    if (next) return onOpenChange(true);
    if (isFirstPrompt) submit({ skip: true });
    else onOpenChange(false);
  };

  return (
    <Modal
      open={open}
      onOpenChange={handleOpenChange}
      size="sm"
      // 처음 뜬 화면은 실수로 바깥을 눌러 건너뛴 것으로 저장되지 않게 막는다.
      onInteractOutside={isFirstPrompt ? (event) => event.preventDefault() : undefined}
    >
      <ModalHeader title="담임 학급 설정" subtitle="담임 학급을 설정하면 학생 조회에서 그 반이 먼저 보여요." />
      <ModalBody className="flex flex-col gap-5">
        <ChipGroup label="학년" options={GRADE_OPTIONS} unit="학년" value={grade} onChange={setGrade} />
        <ChipGroup label="반" options={CLASS_OPTIONS} unit="반" value={classNumber} onChange={setClassNumber} />
      </ModalBody>
      <ModalFooter>
        {isFirstPrompt && (
          <Button variant="secondary" disabled={isPending} onClick={() => submit({ skip: true })}>
            건너뛰기
          </Button>
        )}
        <Button variant="secondary" disabled={isPending} onClick={() => submit({ homeroom: null })}>
          해당 없음
        </Button>
        <Button
          disabled={isPending || grade == null || classNumber == null}
          onClick={() => grade != null && classNumber != null && submit({ homeroom: { grade, classNumber } })}
        >
          저장
        </Button>
      </ModalFooter>
    </Modal>
  );
}
