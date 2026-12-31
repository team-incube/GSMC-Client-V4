export type ReviewTab = "pending" | "reviewed" | "recent";

const TABS: { value: ReviewTab; label: string }[] = [
  { value: "pending", label: "대기" },
  { value: "reviewed", label: "완료" },
  { value: "recent", label: "최근 심사" },
];

type ReviewTabsProps = {
  value: ReviewTab;
  onChange: (tab: ReviewTab) => void;
};

export function ReviewTabs({ value, onChange }: ReviewTabsProps) {
  return (
    <div role="group" aria-label="심사 단계" className="flex gap-5 border-b border-line">
      {TABS.map((tab) => {
        const selected = tab.value === value;
        return (
          <button
            key={tab.value}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(tab.value)}
            className={`-mb-px border-b-2 px-1 pb-2.5 text-[14px] leading-[21px] transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-brand focus-visible:outline-none ${
              selected ? "border-brand font-semibold text-strong" : "border-transparent font-medium text-soft hover:text-body"
            }`}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
