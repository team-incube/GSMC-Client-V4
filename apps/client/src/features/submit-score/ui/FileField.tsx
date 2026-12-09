import { useState, type ChangeEvent } from "react";
import { toast } from "sonner";
import { CloseIcon, Input, UploadIcon } from "@repo/ui";
import { CUSTOM_DOCUMENT_TYPE, useDocumentTypeOptionsQuery } from "@repo/lib";
import type { CertificationCategoryCode } from "@/entities/certification";
import { MAX_FILE_SIZE_BYTES } from "@/entities/file";
import type { EvidenceFile } from "../model/submitScore";
import { Select } from "./Select";

type FileFieldProps = {
  // 서류 종류 선택지를 고르는 데 쓴다.
  categoryCode: CertificationCategoryCode;
  placeholder: string;
  file: EvidenceFile | null;
  onChange: (file: EvidenceFile | null) => void;
  disabled?: boolean;
};

export function FileField({ categoryCode, placeholder, file, onChange, disabled }: FileFieldProps) {
  // 비활성 쿼리는 isPending이 계속 true라서 isLoading(받는 중일 때만 true)을 쓴다.
  const { data: presets, isLoading: isLoadingOptions, isError, refetch } = useDocumentTypeOptionsQuery(categoryCode);
  // 서버에 선택지가 없는 영역은 서류 종류를 묻지 않는다. 빈 직접 입력이 기본값이 되어 제출이 이유 없이 막히지 않게 한다.
  const options = presets?.length ? [...presets, CUSTOM_DOCUMENT_TYPE] : ["증빙 서류"];
  // 파일을 지우거나 다시 골라도 고른 서류 종류는 유지한다. 고르기 전에는 첫 선택지가 기본값이다.
  const [picked, setPicked] = useState<string | null>(null);
  const option = picked !== null && options.includes(picked) ? picked : options[0];
  const [customType, setCustomType] = useState("");

  const toDocumentType = (nextOption: string, nextCustom: string) =>
    nextOption === CUSTOM_DOCUMENT_TYPE ? nextCustom.trim() : nextOption;

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const selected = event.target.files?.[0];
    // 같은 파일을 다시 고를 때도 change가 일어나도록 비운다.
    event.target.value = "";
    if (!selected) return;
    if (selected.size > MAX_FILE_SIZE_BYTES) {
      toast.error("20MB 이하의 파일만 첨부할 수 있습니다.");
      return;
    }
    onChange({ file: selected, documentType: toDocumentType(option, customType) });
  };

  if (file) {
    const fileName = file.file.name;
    return (
      <div className="flex flex-col gap-2">
        <div className="flex w-full items-center gap-2 rounded-md bg-wash px-3 py-2.5">
          <span className="min-w-0 flex-1 truncate text-[13px] leading-[19.5px] text-body">{fileName}</span>
          <button
            type="button"
            aria-label={`${fileName} 첨부 취소`}
            disabled={disabled}
            onClick={() => onChange(null)}
            className="shrink-0 rounded text-soft transition-colors hover:text-body disabled:opacity-50"
          >
            <CloseIcon aria-hidden="true" className="size-3.25" />
          </button>
        </div>
        {!!presets?.length && (
          <Select
            label="서류 종류"
            placeholder="서류 종류를 선택해 주세요"
            options={options}
            value={option}
            disabled={disabled}
            onChange={(nextOption) => {
              setPicked(nextOption);
              onChange({ ...file, documentType: toDocumentType(nextOption, customType) });
            }}
          />
        )}
        {option === CUSTOM_DOCUMENT_TYPE && (
          <Input
            aria-label="서류 종류 직접 입력"
            placeholder="서류 종류를 입력해 주세요 (예: 출석 확인서)"
            value={customType}
            maxLength={30}
            disabled={disabled}
            onChange={(event) => {
              setCustomType(event.target.value);
              onChange({ ...file, documentType: toDocumentType(option, event.target.value) });
            }}
          />
        )}
      </div>
    );
  }

  // 선택지를 받지 못했는데 그대로 올리면 서류 종류가 잘못 정해지므로, 안내하고 다시 받게 한다.
  if (isError && !presets) {
    return (
      <p role="alert" className="flex items-center gap-2 text-[13px] leading-[19.5px] text-danger">
        서류 종류를 불러오지 못했어요.
        <button
          type="button"
          onClick={() => refetch()}
          className="rounded underline focus-visible:ring-2 focus-visible:ring-brand focus-visible:outline-none"
        >
          다시 시도
        </button>
      </p>
    );
  }

  // 선택지를 받기 전에 파일을 고르면 서류 종류가 잘못 정해지므로 받는 동안은 막는다.
  const blocked = disabled || isLoadingOptions;
  return (
    <label
      className={`flex h-[42px] w-full items-center gap-2 rounded-md border border-dashed border-line px-3.25 text-[13px] leading-[19.5px] text-soft transition-colors focus-within:border-brand ${
        blocked ? "opacity-50" : "cursor-pointer hover:bg-wash"
      }`}
    >
      <UploadIcon aria-hidden="true" className="size-3.25 shrink-0" />
      {isLoadingOptions ? "서류 종류를 불러오는 중이에요" : placeholder}
      <input type="file" accept="image/*,.pdf" disabled={blocked} onChange={handleChange} className="sr-only" />
    </label>
  );
}
