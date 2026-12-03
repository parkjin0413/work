import type { ReactNode } from "react";

/**
 * 페이지 머리: 왼쪽 제목(+ 한 줄 설명), 오른쪽 그 페이지의 주요 버튼·검색.
 * 모든 메뉴가 같은 모양·간격을 써서 페이지마다 머리 구조가 달라 보이지 않게 한다.
 */
export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
      <div className="min-w-0">
        <h1 className="text-lg font-semibold text-foreground">{title}</h1>
        {description ? <p className="mt-1 break-keep text-sm text-muted">{description}</p> : null}
      </div>
      {/* 휴대폰에서는 제목 아래 한 줄을 통째로 쓴다 (검색칸이 좁아지지 않게) */}
      {actions ? <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">{actions}</div> : null}
    </div>
  );
}

/** 페이지를 못 불러왔을 때 제목 아래에 보여주는 안내 상자 */
export function PageErrorBox({ children }: { children: ReactNode }) {
  return (
    <div className="mt-6 rounded-2xl border border-border bg-surface p-6">
      <p className="text-sm text-muted">{children}</p>
    </div>
  );
}
