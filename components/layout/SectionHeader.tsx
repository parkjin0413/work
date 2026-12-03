import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

/** 구역 머리 오른쪽에 두는 버튼 (예: + 새 거래처). 모든 페이지가 같은 모양을 쓴다. */
export const SECTION_BUTTON_CLASS =
  "inline-flex items-center gap-1 rounded-lg border border-border bg-surface px-2.5 py-1 text-sm font-medium text-foreground hover:border-accent hover:text-accent";

/**
 * 페이지 안 큰 구역의 머리: 아이콘·제목·개수, 오른쪽에 그 구역의 버튼.
 * 아래 얇은 선으로 구역을 나눈다 (넓은 색 면 대신 선과 작은 포인트 색).
 */
export function SectionHeader({
  icon: Icon,
  title,
  count,
  children,
}: {
  icon?: LucideIcon;
  title: string;
  /** 제목 옆에 흐리게 붙는 개수 (제목 글자에는 포함하지 않는다) */
  count?: number | string;
  children?: ReactNode;
}) {
  return (
    <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-border pb-2">
      <div className="flex min-w-0 items-center gap-2">
        {Icon ? <Icon className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" /> : null}
        <h2 className="text-base font-semibold text-foreground">{title}</h2>
        {count !== undefined ? <span className="text-sm text-muted">{count}</span> : null}
      </div>
      {children ? <div className="flex flex-wrap items-center gap-2">{children}</div> : null}
    </div>
  );
}
