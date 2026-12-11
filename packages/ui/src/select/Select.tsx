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

// 버튼이 모달 본문처럼 스크롤되는 영역 밖으로 완전히 밀려났는지. 페이지 스크롤은 보지 않는다.
function isClipped(button: HTMLElement) {
  const rect = button.getBoundingClientRect();
  for (let el = button.parentElement; el && el !== document.body; el = el.parentElement) {
    if (getComputedStyle(el).overflowY === "visible") continue;
    const box = el.getBoundingClientRect();
    if (rect.bottom <= box.top || rect.top >= box.bottom) return true;
  }
  return false;
}

// 모달 본문은 넘치는 부분을 잘라내므로, 목록은 body에 띄운다. 아래 공간이 모자라면 위로 펼친다.
// 문서 기준 좌표(absolute)로 버튼 자리에 붙여, 페이지를 스크롤해도 브라우저가 페이지와 한 덩어리로 움직인다(JS로 따라가면 한 프레임씩 늦는다).
// body와 html에 position·transform이 없다는 전제다. 생기면 좌표 기준이 달라져 목록이 어긋난다.
// keep을 넘기면 펼친 방향과 높이는 그대로 두고 자리만 옮긴다.
function getListStyle(button: HTMLElement, keep?: CSSProperties): CSSProperties {
  const rect = button.getBoundingClientRect();
  const headerBottom = getHeaderBottom(button);
  // 포커스한 채 스크롤해 버튼이 화면 밖(헤더 위·화면 아래)에 있어도 Enter로 열 수 있으므로, 목록은 보이는 영역 안에 붙인다.
  const clamp = (y: number) => Math.min(Math.max(y, headerBottom), window.innerHeight);
  const top = clamp(rect.top);
  const bottom = clamp(rect.bottom);
  const spaceBelow = window.innerHeight - bottom - LIST_GAP;
  // 위로 펼칠 때는 헤더 아래까지만 쓴다.
  const spaceAbove = top - headerBottom - LIST_GAP;
  const openUp = keep ? keep.transform !== undefined : spaceBelow < LIST_MAX_HEIGHT && spaceAbove > spaceBelow;
  return {
    left: rect.left + window.scrollX,
    width: rect.width,
    maxHeight: keep?.maxHeight ?? Math.min(LIST_MAX_HEIGHT, openUp ? spaceAbove : spaceBelow - LIST_GAP),
    // 위로 펼칠 때는 버튼 위쪽에 목록 아래 끝을 맞춘다.
    top: (openUp ? top - LIST_GAP : bottom + LIST_GAP) + window.scrollY,
    transform: openUp ? "translateY(-100%)" : undefined,
    // 닫지 않고 숨겨 두었다가, 버튼이 다시 보이면 함께 보여 준다.
    visibility: isClipped(button) ? "hidden" : undefined,
    // 페이지에서는 헤더 밑으로 들어가게 헤더보다 낮게, 모달 안에서는 모달 위에 둔다.
    zIndex: button.closest('[role="dialog"]') ? "var(--z-index-popover)" : "calc(var(--z-index-header) - 1)",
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
    // 처음 위치는 openList에서 잡는다. 이 함수는 창 크기가 바뀔 때만 쓴다.
    const updatePosition = () => {
      if (buttonRef.current) setListStyle(getListStyle(buttonRef.current));
    };
    // 페이지 스크롤은 absolute인 목록이 알아서 따라간다. 모달 본문처럼 안쪽 영역이 스크롤될 때만 다시 맞춘다.
    const followInnerScroll = (event: Event) => {
      const button = buttonRef.current;
      if (!button || event.target === document || listRef.current?.contains(event.target as Node)) return;
      setListStyle((current) => getListStyle(button, current));
    };
    window.addEventListener("scroll", followInnerScroll, true);
    window.addEventListener("resize", updatePosition);
    return () => {
      window.removeEventListener("scroll", followInnerScroll, true);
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
    document.getElementById(`${listId}-${index}`)?.scrollIntoView({ block: "nearest" });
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
    // 지난번 위치가 남아 있으면 첫 화면이 그 자리에 그려지고, 고른 항목을 보이려는 scrollIntoView가 페이지를 그쪽으로 스크롤한다.
    const button = buttonRef.current;
    if (button) {
      // 가려진 버튼을 키보드로 열면 목록이 숨은 채 열리므로 버튼부터 보이게 한다.
      if (isClipped(button)) button.scrollIntoView({ block: "nearest" });
      setListStyle(getListStyle(button));
    }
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
            // 모달은 document에서 모달 밖의 휠을 막아 스크롤을 잠근다. body에 띄운 목록은 모달 밖이라, 휠이 document까지 가지 않게 멈춰 목록이 스크롤되게 한다.
            // React가 portal 대상(body)에서 이벤트를 받아 가능한 방식이라, portal 대상을 바꾸면 다시 확인한다.
            onWheel={(event) => event.stopPropagation()}
            className="pointer-events-auto absolute overflow-y-auto overscroll-contain rounded-md border border-line bg-surface shadow-lg [scrollbar-color:var(--line)_transparent] [scrollbar-width:thin]"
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
