import type { ReactNode } from "react";
import { Sidebar } from "@/components/layout/Sidebar";

/**
 * 본문 폭: 상단 메뉴와 같은 좌우 여백. 큰 모니터에서는 106.67rem(FHD 1920px 화면 폭)까지만 넓히고 가운데 둔다.
 * 모든 메뉴 페이지가 이 틀을 같이 써서, 페이지를 오가도 제목·내용의 시작 위치가 그대로다.
 */
const MAIN_CLASS = "min-w-0 flex-1 px-4 py-6 sm:px-8 lg:px-12 2xl:px-[max(4rem,calc((100%-106.6667rem)/2))]";

/** 메뉴 페이지의 바깥 틀: 상단 메뉴 + 본문 */
export function PageShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-bg">
      <Sidebar />
      <main className={MAIN_CLASS}>{children}</main>
    </div>
  );
}
