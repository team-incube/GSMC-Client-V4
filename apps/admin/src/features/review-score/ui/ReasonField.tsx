import { useId } from "react";

const MAX_REASON_LENGTH = 500;

type ReasonFieldProps = {
  label: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  description?: string;
};

export function ReasonField({ label, placeholder, value, onChange, description }: ReasonFieldProps) {
  const id = useId();
  const descriptionId = useId();

  return (
    <div className="pt-5">
      <label
        htmlFor={id}
        className="block pb-2 text-[11px] leading-[16.5px] font-semibold tracking-[0.08em] text-danger"
      >
        {label} (필수)
      </label>
      <textarea
        id={id}
        autoFocus
        maxLength={MAX_REASON_LENGTH}
        placeholder={placeholder}
        value={value}
        aria-describedby={description ? descriptionId : undefined}
        onChange={(event) => onChange(event.target.value)}
        className="block h-[76.5px] w-full resize-none rounded-md border border-line bg-surface px-[13px] py-[9px] text-base text-body outline-none transition-[border-color,box-shadow] duration-200 placeholder:text-faint focus:border-brand focus:shadow-[inset_0_0_0_1px_var(--brand)] md:text-[13px] md:leading-[19.5px]"
      />
      {description && (
        <p id={descriptionId} className="pt-2 text-[12px] leading-[18px] break-keep text-soft">
          {description}
        </p>
      )}
    </div>
  );
}
