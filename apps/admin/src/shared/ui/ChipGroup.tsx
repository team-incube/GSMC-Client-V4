type ChipGroupBaseProps<T extends string | number> = {
  label: string;
  options: readonly T[];
  getLabel: (option: T) => string;
};

type ChipGroupProps<T extends string | number> = ChipGroupBaseProps<T> &
  (
    // 선택된 칩을 한 번 더 누르면 풀린다(null).
    | { allowDeselect?: true; value: T | null; onChange: (value: T | null) => void }
    // 항상 하나가 선택돼 있어야 한다. 선택된 칩을 눌러도 아무 일도 일어나지 않는다.
    | { allowDeselect: false; value: T; onChange: (value: T) => void }
  );

export function ChipGroup<T extends string | number>({
  label,
  options,
  getLabel,
  value,
  onChange,
  allowDeselect = true,
}: ChipGroupProps<T>) {
  const handleClick = (option: T) => {
    if (option !== value) (onChange as (value: T) => void)(option);
    else if (allowDeselect) (onChange as (value: T | null) => void)(null);
  };

  return (
    <div role="group" aria-label={label} className="flex flex-col gap-3">
      <span className="text-[11px] leading-[16.5px] font-medium tracking-[0.08em] text-soft uppercase">{label}</span>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => {
          const selected = value === option;
          return (
            <button
              key={option}
              type="button"
              aria-pressed={selected}
              onClick={() => handleClick(option)}
              className={`h-8 rounded-md border px-4 text-[13px] leading-[19.5px] font-medium transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-brand focus-visible:outline-none ${
                selected ? "border-brand bg-brand text-white" : "border-line bg-surface text-body hover:bg-wash"
              }`}
            >
              {getLabel(option)}
            </button>
          );
        })}
      </div>
    </div>
  );
}
