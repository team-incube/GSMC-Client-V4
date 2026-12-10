"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { createPortal } from "react-dom";
import { CheckIcon } from "../icons/CheckIcon";
import { ChevronDownIcon } from "../icons/ChevronDownIcon";

// 목록과 버튼 사이 간격(mt-1)과 목록 최대 높이
const LIST_GAP = 4;
const LIST_MAX_HEIGHT = 400;

// 고정 헤더의 아래쪽 위치. 모달 안의 목록은 헤더보다 위에 보여도 되므로 0이다.
function getHeaderBottom(button: HTMLElement) {
  if (button.closest('[role="dialog"]')) return 0;
  return document.querySelector("[data-site-header]")?.getBoundingClientRect().bottom ?? 0;
}

// 모달 본문은 넘치는 부분을 잘라내므로, 목록은 body에 띄우고 버튼 위치에 맞춰 고정한다.
// 아래 공간이 모자라면 위로 펼친다.
function getListStyle(button: HTMLElement): CSSProperties {
  const rect = button.getBoundingClientRect();
  const spaceBelow = window.innerHeight - rect.bottom - LIST_GAP;
  const headerBottom = getHeaderBottom(button);
  // 위로 펼칠 때는 헤더 아래까지만 쓰고, 아래로 펼친 목록은 헤더에 겹치는 윗부분을 잘라 낸다(그림자는 남긴다).
  const spaceAbove = rect.top - headerBottom - LIST_GAP;
  const openUp = spaceBelow < LIST_MAX_HEIGHT && spaceAbove > spaceBelow;
  const clipTop = openUp ? 0 : Math.max(0, headerBottom - rect.bottom - LIST_GAP);
  return {
    clipPath: `inset(${clipTop}px -100vw -100vw -100vw)`,
    left: rect.left,
    width: rect.width,
    maxHeight: Math.min(LIST_MAX_HEIGHT, openUp ? spaceAbove : spaceBelow - LIST_GAP),
    ...(openUp ? { bottom: window.innerHeight - rect.top + LIST_GAP } : { top: rect.bottom + LIST_GAP }),
  };
}

type SelectProps<T extends string> = {
  label: string;
  placeholder: string;
  options: readonly T[];
  // 값과 보여 줄 이름이 다를 때만 넘긴다.
  getOptionLabel?: (option: T) => string;
  // 아직 고르지 않았으면 null
  value: T | null;
  onChange: (value: T) => void;
  disabled?: boolean;
  // 버튼에 고른 값 대신 흐린 안내 글자를 보일 때 넘긴다(예: 필터의 '전체' → 항목 이름).
  triggerText?: string;
  // 고른 항목에 체크 표시를 한다.
  showCheck?: boolean;
};

export function Select<T extends string>({
  label,
  placeholder,
  options,
  getOptionLabel = (option) => option,
  value,
  onChange,
  disabled,
  triggerText,
  showCheck,
}: SelectProps<T>) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [listStyle, setListStyle] = useState<CSSProperties>();
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const listId = useId();

  useLayoutEffect(() => {
    if (!open) return;
    const updatePosition = () => {
      const button = buttonRef.current;
      if (!button) return;
      const list = listRef.current;
      // 목록이 헤더 뒤로 다 가려지면 닫아, 안 보이는 항목이 Enter로 골라지지 않게 한다.
      // 가려지는 것은 아래로 펼친 목록뿐이다(헤더에 가까워지면 위쪽 공간이 없어 아래로 바뀐다). 그래서 아래 펼침 기준으로 계산한다.
      // 목록의 현재 위치는 아직 스크롤 전 값이라 쓰지 않는다.
      const listBottom = list && button.getBoundingClientRect().bottom + LIST_GAP + list.offsetHeight;
      if (listBottom != null && listBottom <= getHeaderBottom(button)) setOpen(false);
      else setListStyle(getListStyle(button));
    };
    updatePosition();
    // 모달 본문이 스크롤되거나 창 크기가 바뀌면 버튼을 따라간다.
    window.addEventListener("scroll", updatePosition, true);
    window.addEventListener("resize", updatePosition);
    return () => {
      window.removeEventListener("scroll", updatePosition, true);
      window.removeEventListener("resize", updatePosition);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (!rootRef.current?.contains(target) && !listRef.current?.contains(target)) setOpen(false);
    };
    // 모달(Radix)은 document 캡처 단계에서 Esc를 받아 버튼의 onKeyDown보다 먼저 닫힌다.
    // window 캡처 단계에서 먼저 막아 목록만 닫는다.
    const handleEscape = (event: globalThis.KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      setOpen(false);
    };
    document.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("keydown", handleEscape, true);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("keydown", handleEscape, true);
    };
  }, [open]);

  const showActive = (index: number) => {
    const item = document.getElementById(`${listId}-${index}`);
    if (!item || !buttonRef.current) return;
    item.scrollIntoView({ block: "nearest" });
    // scrollIntoView는 헤더에 잘린 영역을 모른다. 목록은 내부 스크롤이 없을 수 있어 페이지를 올려 드러낸다.
    const hiddenHeight = getHeaderBottom(buttonRef.current) - item.getBoundingClientRect().top;
    if (hiddenHeight > 0) window.scrollBy(0, -hiddenHeight);
  };

  // 목록이 열리면 고른 항목이 보이게 한다.
  const isListShown = open && listStyle != null;
  useEffect(() => {
    if (isListShown) showActive(activeIndex);
    // 열릴 때 한 번만 맞춘다. 이후 이동은 키 입력에서 처리한다.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isListShown]);

  const moveActive = (index: number) => {
    setActiveIndex(index);
    showActive(index);
  };

  const openList = () => {
    setActiveIndex(value ? options.indexOf(value) : 0);
    setOpen(true);
  };

  const select = (index: number) => {
    onChange(options[index]);
    setOpen(false);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (!open) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(event.key)) {
        event.preventDefault();
        openList();
      }
      return;
    }
    if (event.key === "ArrowDown") {
      event.preventDefault();
      moveActive(Math.min(activeIndex + 1, options.length - 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      moveActive(Math.max(activeIndex - 1, 0));
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      select(activeIndex);
    } else if (event.key === "Tab") {
      setOpen(false);
    }
  };

  return (
    <div ref={rootRef} className="relative w-full">
      <button
        ref={buttonRef}
        type="button"
        role="combobox"
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-activedescendant={open ? `${listId}-${activeIndex}` : undefined}
        disabled={disabled}
        onClick={() => (open ? setOpen(false) : openList())}
        onKeyDown={handleKeyDown}
        className={`flex h-10 w-full items-center justify-between gap-2 rounded-md border bg-surface px-3.25 text-left text-[13px] leading-[19.5px] text-strong transition-[border-color,box-shadow] duration-200 focus-visible:border-brand focus-visible:shadow-[inset_0_0_0_1px_var(--brand)] focus-visible:outline-none disabled:opacity-50 ${
          open ? "border-brand" : "border-line"
        }`}
      >
        <span className={`truncate ${value && triggerText == null ? "" : "text-faint"}`}>
          {triggerText ?? (value ? getOptionLabel(value) : placeholder)}
        </span>
        <ChevronDownIcon
          aria-hidden="true"
          className={`size-3.5 shrink-0 text-soft transition-transform duration-200 motion-reduce:transition-none ${open ? "rotate-180" : ""}`}
        />
      </button>
      {open &&
        listStyle &&
        createPortal(
          // 모달이 열려 있으면 body의 포인터 이벤트가 꺼지므로 목록에서 다시 켠다.
          <ul
            ref={listRef}
            id={listId}
            role="listbox"
            aria-label={label}
            style={listStyle}
            className="pointer-events-auto fixed z-popover overflow-y-auto rounded-md border border-line bg-surface shadow-lg [scrollbar-color:var(--line)_transparent] [scrollbar-width:thin]"
          >
            {options.map((type, index) => (
              <li
                key={type}
                id={`${listId}-${index}`}
                role="option"
                aria-selected={type === value}
                // 버튼의 포커스를 유지해 키보드 조작이 이어지게 한다.
                onPointerDown={(event) => event.preventDefault()}
                onPointerEnter={() => setActiveIndex(index)}
                onClick={() => select(index)}
                className={`flex cursor-pointer items-center justify-between gap-2 px-3.25 py-2 text-[13px] leading-[19.5px] ${
                  type === value ? "font-semibold text-strong" : "text-body"
                } ${index === activeIndex ? "bg-wash" : ""}`}
              >
                {getOptionLabel(type)}
                {showCheck && type === value && (
                  <CheckIcon aria-hidden="true" className="size-3.5 shrink-0 text-branddark" />
                )}
              </li>
            ))}
          </ul>,
          document.body,
        )}
    </div>
  );
}
