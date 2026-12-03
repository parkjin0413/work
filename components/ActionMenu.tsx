"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { MoreHorizontal } from "lucide-react";

export type ActionMenuItem = {
  label: string;
  onSelect: () => void;
  icon?: ReactNode;
  danger?: boolean;
  disabled?: boolean;
};

/**
 * 항목마다 연필·휴지통·핀 아이콘을 늘어놓는 대신 "⋯" 하나로 모은 메뉴.
 * 아이콘 자리를 하나만 차지해 이름 칸이 넓어지고, 휴대폰에서도 줄마다 빨간 휴지통이 보이지 않는다.
 * 바깥을 누르거나 Esc 를 누르면 닫힌다. 열려 있는 동안 감싼 요소에 data-open="true" 가 붙는다.
 */
export function ActionMenu({
  label,
  items,
  align = "right",
  className = "",
}: {
  /** 버튼 이름 (예: "DS925+ 메뉴") */
  label: string;
  items: ActionMenuItem[];
  /** 메뉴를 버튼의 어느 쪽 끝에 맞춰 펼칠지 (left = 버튼 왼쪽 끝에서 오른쪽으로) */
  align?: "left" | "right";
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onPointerDown(e: PointerEvent) {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  if (items.length === 0) return null;

  return (
    <div ref={ref} data-open={open} className={`relative ${className}`}>
      <button
        type="button"
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        title="메뉴"
        onClick={() => setOpen((v) => !v)}
        className={`rounded p-1 hover:bg-bg hover:text-foreground ${open ? "bg-bg text-foreground" : "text-muted"}`}
      >
        <MoreHorizontal size={15} aria-hidden="true" />
      </button>
      {open ? (
        <div
          role="menu"
          className={`absolute top-full z-30 mt-1 min-w-[8.5rem] rounded-lg border border-border bg-surface p-1 shadow-lg ${
            align === "left" ? "left-0" : "right-0"
          }`}
        >
          {items.map((item) => (
            <button
              key={item.label}
              type="button"
              role="menuitem"
              disabled={item.disabled}
              onClick={() => {
                setOpen(false);
                item.onSelect();
              }}
              className={`flex w-full items-center gap-2 whitespace-nowrap rounded-md px-2.5 py-1.5 text-left text-[0.75rem] disabled:opacity-50 ${
                item.danger ? "text-danger hover:bg-danger-bg" : "text-foreground hover:bg-surface-hover"
              }`}
            >
              {item.icon}
              {item.label}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
