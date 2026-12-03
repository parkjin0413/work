import Link from "next/link";
import { BookOpen, ChevronDown, Search, Table2 } from "lucide-react";
import { PageErrorBox, PageHeader } from "@/components/layout/PageHeader";
import { PageShell } from "@/components/layout/PageShell";
import { SECTION_BUTTON_CLASS, SectionHeader } from "@/components/layout/SectionHeader";
import {
  getAllProducts,
  getCatalog,
  getCatalogRows,
  getMarkdownBundle,
  type Product,
} from "@/lib/products/productsStore";
import {
  CATEGORY_ORDER,
  slugToLabel,
} from "@/lib/products/categories";
import { presentBadgeLabels } from "@/lib/products/attributes";
import { CERT_STANDARDS } from "@/lib/products/certStandards";
import { RollupTable } from "@/components/products/RollupTable";
import { CertStandards } from "@/components/products/CertStandards";
import { CatalogCopyBar } from "@/components/products/CatalogCopyBar";
import { ProductSearch, type ProductListItem } from "@/components/products/ProductSearch";

const HEADER_LINK_CLASS =
  "rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-foreground hover:bg-surface-hover";

function toListItem(p: Product): ProductListItem {
  return {
    slug: p.slug,
    categorySlug: p.categorySlug,
    category: p.category,
    name: p.name,
    productType: p.productType,
    material: p.material,
    summary: p.summary,
    certLabels: p.certifications.map((c) => c.name),
    typeCount: p.types.length,
    badges: presentBadgeLabels(p).slice(0, 4),
    discontinued: p.status === "discontinued",
  };
}

export default function ProductsPage() {
  let products: Product[];
  try {
    products = getAllProducts();
  } catch (error) {
    console.error("[products] getAllProducts 실패:", error);
    return (
      <PageShell>
        <PageHeader title="제품" />
        <PageErrorBox>
          제품 데이터를 불러오지 못했습니다. content/products/ 파일 구조와 frontmatter 형식을 확인해주세요.
        </PageErrorBox>
      </PageShell>
    );
  }

  const rows = getCatalogRows();
  const catalogJson = JSON.stringify(getCatalog(), null, 2);
  const catalogMarkdown = getMarkdownBundle();
  const countByCategory = new Map(
    CATEGORY_ORDER.map(slugToLabel).map((label) => [
      label,
      products.filter((p) => p.category === label).length,
    ])
  );

  return (
    <PageShell>
      <PageHeader
        title="제품"
        description="벽재 / 바닥재 / 천장재를 같은 양식으로 정리한 참고 카탈로그입니다."
        actions={
          <>
            <Link href="/products/print/rollup" className={HEADER_LINK_CLASS}>
              총괄표 인쇄
            </Link>
            <Link href="/products/print" className={HEADER_LINK_CLASS}>
              제품별 데이터시트 인쇄
            </Link>
            <CatalogCopyBar catalogJson={catalogJson} catalogMarkdown={catalogMarkdown} />
          </>
        }
      />

      <div className="mt-6 space-y-10">
        {/* 가장 자주 쓰는 "찾기"를 맨 위에. 분류별 비교 페이지로 가는 링크는 구역 머리 오른쪽에 */}
        <section aria-label="제품 찾기">
          <SectionHeader icon={Search} title="제품 찾기" count={`${products.length}종`}>
            <span className="text-xs text-muted">분류별 비교</span>
            {CATEGORY_ORDER.map((slug) => {
              const label = slugToLabel(slug);
              return (
                <Link key={slug} href={`/products/${slug}`} className={SECTION_BUTTON_CLASS}>
                  {label} <span className="font-normal text-muted">{countByCategory.get(label) ?? 0}종</span>
                </Link>
              );
            })}
          </SectionHeader>
          <ProductSearch products={products.map(toListItem)} />
        </section>

        <section aria-label="제품 규격 총괄표">
          <SectionHeader icon={Table2} title="제품 규격 총괄표" />
          <RollupTable rows={rows} />
          <p className="mt-2 text-[0.61rem] leading-relaxed text-muted">
            채운 점 = 해당 시험성적서 보유 · 빈 점 = 성적서 없음(해당없음 확정 아님) ·
            화재는 국내 불연 / 준불연 / 방염만 표시 · 미끄럼저항·흡음·차음 등은 성적서
            실측값 · 모든 값은 각 제품 <code className="font-mono">certifications</code> 에서
            파생됩니다.
          </p>
        </section>

        {/* 참고용 긴 설명이라 평소에는 접어 둔다 */}
        <details className="group">
          <summary className="mb-3 flex cursor-pointer list-none flex-wrap items-center gap-2 border-b border-border pb-2 [&::-webkit-details-marker]:hidden">
            <BookOpen className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
            <h2 className="text-base font-semibold text-foreground">인증·성능 항목의 국내 기준 (요약)</h2>
            <span className="text-sm text-muted">{CERT_STANDARDS.length}개 항목</span>
            <span className="ml-auto inline-flex items-center gap-1 text-sm text-muted group-hover:text-accent">
              <span className="group-open:hidden">펼치기</span>
              <span className="hidden group-open:inline">접기</span>
              <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" aria-hidden="true" />
            </span>
          </summary>
          <CertStandards />
        </details>

        <p className="border-t border-border pt-4 text-xs text-muted">
          편집은 <code className="font-mono">content/products/</code> 파일에서 합니다 · 전체 데이터는{" "}
          <code className="rounded bg-surface-hover px-1.5 py-0.5 font-mono text-foreground">/products/catalog.json</code>{" "}
          주소로도 볼 수 있습니다.
        </p>
      </div>
    </PageShell>
  );
}
