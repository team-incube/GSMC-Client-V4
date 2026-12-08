"use client";

import { Button, Input, Modal, ModalBody, ModalFooter, ModalHeader } from "@repo/ui";
import { CLASS_OPTIONS, GRADE_OPTIONS } from "@/shared/config";
import { ChipGroup } from "@/shared/ui";
import type { StudentListFilter } from "../model/filter";

type StudentFilterModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  filter: StudentListFilter;
  onFilterChange: (filter: StudentListFilter) => void;
  onReset: () => void;
};

export function StudentFilterModal({ open, onOpenChange, filter, onFilterChange, onReset }: StudentFilterModalProps) {
  return (
    <Modal open={open} onOpenChange={onOpenChange} size="sm">
      <ModalHeader title="필터" />
      <ModalBody className="flex flex-col gap-5">
        <ChipGroup
          label="학년"
          options={GRADE_OPTIONS}
          unit="학년"
          value={filter.grade}
          onChange={(grade) => onFilterChange({ ...filter, grade })}
        />
        <ChipGroup
          label="반"
          options={CLASS_OPTIONS}
          unit="반"
          value={filter.classNumber}
          onChange={(classNumber) => onFilterChange({ ...filter, classNumber })}
        />
        <Input
          label="이름"
          placeholder="이름 검색"
          value={filter.name}
          onChange={(event) => onFilterChange({ ...filter, name: event.target.value })}
        />
      </ModalBody>
      <ModalFooter>
        <Button variant="secondary" onClick={onReset}>
          초기화
        </Button>
        <Button onClick={() => onOpenChange(false)}>닫기</Button>
      </ModalFooter>
    </Modal>
  );
}
