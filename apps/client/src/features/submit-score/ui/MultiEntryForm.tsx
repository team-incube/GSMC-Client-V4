import { useState } from "react";
import { toast } from "sonner";
import { Button, Input, ModalFooter, ModalHeader, PlusIcon } from "@repo/ui";
import {
  AWARD_COMPETITION_TYPE_LABEL,
  type AwardCompetitionType,
  type CertificationCategory,
  type CertificationCategoryCode,
  type ScoreCategoryType,
} from "@/entities/certification";
import { EMPTY_DATE, isDateFilled, toActivityDate, type DateParts } from "../lib/format";
import { SUBMIT_ERROR_MESSAGE } from "../model/constants";
import { useSubmitScoreMutation, type EvidenceFile, type ScoreEntry } from "../model/submitScore";
import { AwardTypeSelect } from "./AwardTypeSelect";
import { DateField } from "./DateField";
import { EntryList, type EntryListItem } from "./EntryList";
import { FieldLabel } from "./FieldLabel";
import { FileField } from "./FileField";

// 수상경력과 외부활동은 여러 건을 모아 한 번에 제출하는 같은 흐름이고, 입력 항목과 문구만 다르다.
export type MultiEntryConfig = {
  // 서류 종류 선택지를 고르는 화면 항목
  categoryCode: CertificationCategoryCode;
  categoryType: ScoreCategoryType;
  title: string;
  successMessage: string;
  countUnit: string;
  sectionLabel: string;
  namePlaceholder: string;
  nameLabel: string;
  dateLabel: string;
  filePlaceholder: string;
  withAwardType: boolean;
  showEntryPoints: boolean;
  // 한 건이 인정받는 점수. 기본 1점이고, 자격증은 건당 2점이라 최대 개수가 최대 점수의 절반이다.
  pointsPerEntry?: number;
};

type Entry = ScoreEntry & EntryListItem;

type Draft = {
  // 사용자가 직접 고르게 하려고 null(선택 안 함)로 시작한다.
  awardType: AwardCompetitionType | null;
  name: string;
  date: DateParts;
  file: EvidenceFile | null;
};

const EMPTY_DRAFT: Draft = { awardType: null, name: "", date: EMPTY_DATE, file: null };

type MultiEntryFormProps = {
  config: MultiEntryConfig;
  category: CertificationCategory;
  onClose: () => void;
};

export function MultiEntryForm({ config, category, onClose }: MultiEntryFormProps) {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [draft, setDraft] = useState<Draft>(EMPTY_DRAFT);
  const [dateError, setDateError] = useState(false);
  // 한 건을 추가할 때마다 FileField를 새로 만들어 서류 종류를 기본값으로 되돌린다.
  const [addedCount, setAddedCount] = useState(0);
  const { mutate, isPending } = useSubmitScoreMutation();

  // 반려된 건은 다시 낼 수 있으니 세지 않는다.
  const submittedCount = category.submissions.filter((submission) => submission.status !== "REJECTED").length;
  const count = submittedCount + entries.length;
  const pointsPerEntry = config.pointsPerEntry ?? 1;
  const maxCount = Math.floor(category.maxScore / pointsPerEntry);
  const canAddMore = count < maxCount;
  const draftFilled =
    (!config.withAwardType || draft.awardType !== null) &&
    draft.name.trim() !== "" &&
    isDateFilled(draft.date) &&
    !!draft.file?.documentType;

  const updateDraft = (patch: Partial<Draft>) => setDraft((prev) => ({ ...prev, ...patch }));

  const handleAdd = () => {
    const date = toActivityDate(draft.date);
    if (!date) {
      setDateError(true);
      return;
    }
    const competitionType = config.withAwardType ? draft.awardType : undefined;
    if (!draft.file || competitionType === null) return;

    const name = draft.name.trim();
    setEntries((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        value: name,
        file: draft.file!,
        activityDate: date,
        competitionType,
        title: name,
        description: competitionType
          ? `${AWARD_COMPETITION_TYPE_LABEL[competitionType]} · ${date}`
          : `${date} · ${draft.file!.file.name}`,
        points: config.showEntryPoints ? pointsPerEntry : undefined,
      },
    ]);
    setDraft({ ...EMPTY_DRAFT, awardType: draft.awardType });
    setAddedCount((prev) => prev + 1);
  };

  const handleSubmit = () => {
    mutate(
      {
        categoryType: config.categoryType,
        entries,
        onEntrySubmitted: (id) => setEntries((prev) => prev.filter((entry) => entry.id !== id)),
      },
      {
        onSuccess: () => {
          toast.success(config.successMessage);
          onClose();
        },
        onError: () => toast.error(SUBMIT_ERROR_MESSAGE),
      },
    );
  };

  return (
    <>
      <ModalHeader
        title={config.title}
        meta={`${count} / ${maxCount}${config.countUnit}`}
        metaSub={`${Math.min(count * pointsPerEntry, category.maxScore)}점 / 최대 ${category.maxScore}점`}
      />
      <div className="flex-1 overflow-y-auto">
        {entries.length > 0 && (
          <EntryList
            items={entries}
            disabled={isPending}
            onRemove={(id) => setEntries((prev) => prev.filter((entry) => entry.id !== id))}
          />
        )}
        <div className="flex flex-col gap-3 px-6 py-5">
          <FieldLabel>{config.sectionLabel}</FieldLabel>
          {config.withAwardType && (
            <AwardTypeSelect
              value={draft.awardType}
              disabled={isPending}
              onChange={(awardType) => updateDraft({ awardType })}
            />
          )}
          <Input
            aria-label={config.nameLabel}
            placeholder={config.namePlaceholder}
            value={draft.name}
            disabled={isPending}
            onChange={(event) => updateDraft({ name: event.target.value })}
          />
          <div className="flex flex-col gap-1.5">
            <DateField
              label={config.dateLabel}
              value={draft.date}
              invalid={dateError}
              disabled={isPending}
              onChange={(date) => {
                setDateError(false);
                updateDraft({ date });
              }}
            />
            {dateError && (
              <p role="alert" className="text-[12px] leading-[18px] text-danger">
                오늘까지의 올바른 날짜를 입력해 주세요.
              </p>
            )}
          </div>
          <FileField
            key={addedCount}
            categoryCode={config.categoryCode}
            placeholder={config.filePlaceholder}
            file={draft.file}
            disabled={isPending}
            onChange={(file) => updateDraft({ file })}
          />
          <button
            type="button"
            disabled={!draftFilled || !canAddMore || isPending}
            onClick={handleAdd}
            className="flex h-9 w-full items-center justify-center gap-1.5 rounded-md border border-line text-[13px] leading-[19.5px] font-medium text-body transition-colors hover:bg-wash disabled:pointer-events-none disabled:opacity-50"
          >
            <PlusIcon aria-hidden="true" className="size-3.25" />
            추가하기
          </button>
          {!canAddMore && (
            <p className="text-[12px] leading-[18px] text-soft">
              최대 {maxCount}
              {config.countUnit}까지 제출할 수 있습니다.
            </p>
          )}
        </div>
      </div>
      <ModalFooter>
        <Button variant="secondary" disabled={isPending} onClick={onClose}>
          취소
        </Button>
        <Button disabled={entries.length === 0 || isPending} onClick={handleSubmit}>
          {isPending
            ? "제출 중…"
            : entries.length > 0
              ? `제출하기 (${entries.length}${config.countUnit} · ${entries.length * pointsPerEntry}점)`
              : "제출하기"}
        </Button>
      </ModalFooter>
    </>
  );
}
