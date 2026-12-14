import { FieldLabel } from "./FieldLabel";

type ToggleGroupProps<T extends string> = {
  label: string;
  options: readonly T[];
  // null이면 아직 아무것도 고르지 않은 상태다.
  value: T | null;
  onChange: (value: T) => void;
  disabled?: boolean;
};

export function ToggleGroup<T extends string>({ label, options, value, onChange, disabled }: ToggleGroupProps<T>) {
  return (
    <div className="flex flex-col gap-2">
      <FieldLabel>{label}</FieldLabel>
      <div role="group" aria-label={label} className="flex gap-2">
        {options.map((option) => {
          const selected = option === value;
          return (
            <button
              key={option}
              type="button"
              aria-pressed={selected}
              disabled={disabled}
              onClick={() => onChange(option)}
              className={`h-9 min-w-0 flex-1 rounded-md border text-[13px] leading-[19.5px] font-medium transition-colors focus-visible:ring-2 focus-visible:ring-brand focus-visible:outline-none disabled:opacity-50 ${
                selected ? "border-transparent bg-brand text-white" : "border-line bg-surface text-body hover:bg-wash"
              }`}
            >
              {option}
            </button>
          );
        })}
      </div>
    </div>
  );
}
