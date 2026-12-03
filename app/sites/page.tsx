export const dynamic = "force-dynamic";

import { PageErrorBox, PageHeader } from "@/components/layout/PageHeader";
import { PageShell } from "@/components/layout/PageShell";
import { withRetry } from "@/lib/supabase/withRetry";
import { listCategoriesWithAccounts } from "@/lib/accounts/accountsStore";
import { listCategoriesWithFavorites } from "@/lib/favorites/favoritesStore";
import type { SiteCategory, SiteItem } from "@/lib/sites/merge";
import { getKstTodayISO } from "@/lib/tasks/week";
import { SitesPreview } from "./SitesPreview";

export default async function SitesPage() {
  let accounts;
  let favorites;

  try {
    [accounts, favorites] = await Promise.all([
      withRetry(() => listCategoriesWithAccounts(), "sites/accounts"),
      withRetry(() => listCategoriesWithFavorites(), "sites/favorites"),
    ]);
  } catch (error) {
    console.error("[sites] 조회 실패:", error);
    return (
      <PageShell>
        <PageHeader title="어카운트" />
        <PageErrorBox>계정관리·즐겨찾기 데이터를 불러오지 못했습니다.</PageErrorBox>
      </PageShell>
    );
  }

  // 계정과 즐겨찾기는 화면에서 영역을 나눠 보여주므로 같은 주소가 양쪽에 있어도 합치지 않는다.
  const items: SiteItem[] = [
    ...accounts.flatMap((category) =>
      category.accounts.map((a) => ({
        id: `a-${a.id}`,
        rawId: a.id,
        categoryId: category.id,
        source: "account" as const,
        name: a.name,
        url: a.url,
        username: a.username || null,
        password: a.password || null,
        memo: a.memo,
        originalCategory: category.name,
        pinned: a.pinned,
        pinOrder: a.pinOrder,
        passwordChangedAt: a.passwordChangedAt,
      }))
    ),
    ...favorites.flatMap((category) =>
      category.favorites.map((f) => ({
        id: `f-${f.id}`,
        rawId: f.id,
        categoryId: category.id,
        source: "favorite" as const,
        name: f.name,
        url: f.url,
        username: null,
        password: null,
        memo: null,
        originalCategory: category.name,
        pinned: f.pinned,
        pinOrder: f.pinOrder,
      }))
    ),
  ];

  const categories: SiteCategory[] = [
    ...accounts.map((c) => ({ id: c.id, name: c.name, source: "account" as const })),
    ...favorites.map((c) => ({ id: c.id, name: c.name, source: "favorite" as const })),
  ];

  // 제목·검색칸은 검색 상태를 가진 SitesPreview 가 함께 그린다.
  return (
    <PageShell>
      <SitesPreview items={items} categories={categories} todayISO={getKstTodayISO()} />
    </PageShell>
  );
}
