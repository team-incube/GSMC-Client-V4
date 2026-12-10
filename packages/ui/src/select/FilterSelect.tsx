"use client";

import { Select } from "./Select";

type FilterSelectBaseProps<T extends string | number> = {
  label: string;
  options: readonly T[];
  getLabel: (option: T) => string;
  disabled?: boolean;
  // 긴 이름을 담는 필터만 넓힌다.
  wide?: boolean;
};

type FilterSelectProps<T extends string | number> = FilterSelectBaseProps<T> &
  (
    // '전체'를 고를 수 있다(null). 이때 버튼에는 항목 이름을 보여 준다.
    | { required?: false; value: T | null; onChange: (value: T | null) => void }
    // 항상 하나가 선택돼 있어야 한다.
    | { required: true; value: T; onChange: (value: T) => void }
  );

// 서버가 주는 선택지 문자열과 겹치지 않는 값
const ALL = "__all__";

export function FilterSelect<T extends string | number>({
  label,
  options,
  getLabel,
  value,
  onChange,
  required,
  disabled,
  wide,
}: FilterSelectProps<T>) {
  const keys = options.map(String);
  const find = (key: string) => options.find((option) => String(option) === key);

  return (
    <div className={wide ? "w-48" : "w-36"}>
      <Select
        label={label}
        placeholder={label}
        showCheck
        disabled={disabled}
        options={required ? keys : [ALL, ...keys]}
        getOptionLabel={(key) => (key === ALL ? "전체" : getLabel(find(key)!))}
        triggerText={value == null ? label : undefined}
        value={value == null ? ALL : String(value)}
        onChange={(key) => {
          const next = find(key) ?? null;
          // 같은 값을 다시 고르면 딸린 선택(반, 서류 종류, 페이지)이 풀리지 않게 무시한다.
          if (next !== value) (onChange as (value: T | null) => void)(next);
        }}
      />
    </div>
  );
}
