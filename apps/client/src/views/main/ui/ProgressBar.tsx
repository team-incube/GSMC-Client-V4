type ProgressBarProps = {
  value: number;
  max: number;
  label: string;
  // 심사중까지 승인된다고 가정한 값. value보다 크면 그 차이를 노란색으로 이어서 그린다.
  expectedValue?: number;
  className?: string;
};

function toPercent(value: number, max: number) {
  return max > 0 ? Math.min(100, (value / max) * 100) : 0;
}

export function ProgressBar({ value, max, label, expectedValue, className }: ProgressBarProps) {
  const percent = toPercent(value, max);
  const hasExpected = expectedValue != null && expectedValue > value;

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      aria-valuetext={hasExpected ? `${value}점, 심사중 포함 예상 ${expectedValue}점` : undefined}
      className={`relative h-1 overflow-hidden rounded-full bg-line ${className ?? ""}`}
    >
      {hasExpected && (
        <div
          className="absolute inset-y-0 left-0 rounded-full bg-caution/50"
          style={{ width: `${toPercent(expectedValue, max)}%` }}
        />
      )}
      <div className="relative h-full rounded-full bg-brand" style={{ width: `${percent}%` }} />
    </div>
  );
}
