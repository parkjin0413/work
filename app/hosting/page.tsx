export const dynamic = "force-dynamic";

import { PageErrorBox, PageHeader } from "@/components/layout/PageHeader";
import { PageShell } from "@/components/layout/PageShell";
import { listHostingSites } from "@/lib/hosting/hostingStore";
import { withRetry } from "@/lib/supabase/withRetry";
import { getKstTodayISO } from "@/lib/tasks/week";
import { HostingBoard } from "./HostingBoard";

export default async function HostingPage() {
  let sites;

  try {
    sites = await withRetry(() => listHostingSites(), "hosting");
  } catch (error) {
    console.error("[hosting] listHostingSites 실패:", error);
    return (
      <PageShell>
        <PageHeader title="웹" />
        <PageErrorBox>
          호스팅 정보를 불러오지 못했습니다. Supabase 연결 상태와 0012_hosting_sites.sql 마이그레이션 실행 여부를
          확인해주세요.
        </PageErrorBox>
      </PageShell>
    );
  }

  return (
    <PageShell>
      <PageHeader
        title="웹"
        description="홈페이지별 호스팅·도메인·SSL·계정 정보를 한곳에서 관리합니다. 항목을 클릭하면 복사됩니다."
      />

      <HostingBoard sites={sites} today={getKstTodayISO()} />
    </PageShell>
  );
}
