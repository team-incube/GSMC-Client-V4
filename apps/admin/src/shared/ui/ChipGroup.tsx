type ChipGroupProps = {
  label: string;
  options: readonly number[];
  unit: string;
  value: number | null;
  onChange: (value: number | null) => void;
  // true면 라벨을 화면에서 숨기고 스크린 리더에만 읽힌다.
  hideLabel?: boolean;
};

// 한 번 더 누르면 선택이 풀리는 단일 선택 칩 목록
export function ChipGroup({ label, options, unit, value, onChange, hideLabel = false }: ChipGroupProps) {
  return (
    <div role="group" aria-label={label} className="flex flex-col gap-3">
      {!hideLabel && (
        <span className="text-[11px] leading-[16.5px] font-medium tracking-[0.08em] text-soft uppercase">{label}</span>
      )}
      <div className="flex flex-wrap gap-2">
        {options.map((option) => {
          const selected = value === option;
          return (
            <button
              key={option}
              type="button"
              aria-pressed={selected}
              onClick={() => onChange(selected ? null : option)}
              className={`h-8 rounded-md border px-4 text-[13px] leading-[19.5px] font-medium transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-brand focus-visible:outline-none ${
                selected ? "border-brand bg-brand text-white" : "border-line bg-surface text-body hover:bg-wash"
              }`}
            >
              {option}
              {unit}
            </button>
          );
        })}
      </div>
    </div>
  );
}
