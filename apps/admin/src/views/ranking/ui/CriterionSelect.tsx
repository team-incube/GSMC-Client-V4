import { ChevronDownIcon } from "@repo/ui";
import type { RankingCriterion } from "@/entities/ranking";

type CriterionSelectProps = {
  options: readonly RankingCriterion[];
  getLabel: (criterion: RankingCriterion) => string;
  value: RankingCriterion;
  onChange: (criterion: RankingCriterion) => void;
};

export function CriterionSelect({ options, getLabel, value, onChange }: CriterionSelectProps) {
  return (
    <label className="group flex w-full flex-col items-start gap-3 sm:w-[220px]">
      <span className="text-[11px] leading-[16.5px] font-medium tracking-[0.08em] text-soft uppercase transition-colors duration-200 group-focus-within:text-brand">
        기준
      </span>
      <span className="relative h-8 w-full">
        <select
          value={value}
          onChange={(event) => onChange(event.target.value as RankingCriterion)}
          className="h-8 w-full cursor-pointer appearance-none rounded-md border border-line bg-surface pr-9 pl-3.5 text-[13px] leading-[19.5px] font-medium text-body outline-none transition-[border-color,box-shadow] duration-200 hover:bg-wash focus:border-brand focus:shadow-[inset_0_0_0_1px_var(--brand)]"
        >
          {options.map((option) => (
            <option key={option} value={option}>
              {getLabel(option)}
            </option>
          ))}
        </select>
        <ChevronDownIcon aria-hidden className="pointer-events-none absolute top-1/2 right-3 size-3 -translate-y-1/2 text-soft" />
      </span>
    </label>
  );
}
