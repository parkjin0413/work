import {
  CATEGORY_ORDER,
  slugToLabel,
  CATEGORY_GROUP_HEADING,
  type CategoryLabel,
} from "@/lib/products/categories";
import { usedAttrsForCategory } from "@/lib/products/attributeSchema";
import type { CatalogRow, ProductAttributeValue } from "@/lib/products/productsStore";

/** 값이 "표시됨"으로 볼 수 있는지 (null/false/"" 는 아님). */
function isPresent(v: ProductAttributeValue): boolean {
  return v !== null && v !== false && v !== "";
}

// 분류별 포인트 색 — 분류 제목 옆 작은 점과 성적서 점에만 쓴다 (넓은 색 띠는 쓰지 않는다). JIT 안전하게 인라인 스타일.
const CATEGORY_COLOR: Record<CategoryLabel, string> = {
  벽재: "#3B5F8A",
  바닥재: "#C2410C",
  천장재: "#0F766E",
};

function Dot({ on, color }: { on: boolean; color: string }) {
  return (
    <span
      aria-hidden="true"
      className="inline-block h-2.5 w-2.5 rounded-full border"
      style={on ? { background: color, borderColor: color } : { borderColor: "var(--color-border)" }}
    />
  );
}

/**
 * 제품 규격 총괄표. 분류(벽재/바닥재/천장재) 그룹마다 제목 줄(작은 색 점) + 열 머리를 다시 그린다
 * (확장 컬럼 세트가 분류마다 달라서). 성능값은 각 제품 `certifications` 에서 파생됨.
 * 휴대폰에서는 표가 좁아 글자가 한 자씩 꺾이지 않게 가로로 밀어 보고, 품목 칸은 왼쪽에 붙여 둔다.
 *
 * `categories` 를 주면 그 분류 그룹만 렌더 (분류 페이지용). 생략하면 전 분류(랜딩용).
 */
export function RollupTable({
  rows,
  categories,
}: {
  rows: CatalogRow[];
  categories?: CategoryLabel[];
}) {
  const byCategory = new Map<CategoryLabel, CatalogRow[]>();
  for (const row of rows) {
    const list = byCategory.get(row.category) ?? [];
    list.push(row);
    byCategory.set(row.category, list);
  }

  const labels = categories ?? CATEGORY_ORDER.map(slugToLabel);

  return (
    <div className="overflow-x-auto rounded-xl border border-border bg-surface">
      <table className="w-full border-collapse text-sm">
        {labels.map((label, groupIdx) => {
          const group = byCategory.get(label) ?? [];
          const color = CATEGORY_COLOR[label];
          const defs = usedAttrsForCategory(label, (key) =>
            group.some((row) => isPresent(row.attributes[key] ?? null))
          );
          const colCount = 2 + defs.length;
          return (
            <tbody key={label}>
              {/* 분류 사이 여백 — 첫 그룹 제외 */}
              {groupIdx > 0 ? (
                <tr aria-hidden="true">
                  <td colSpan={colCount} className="h-5 border-y border-border bg-bg p-0" />
                </tr>
              ) : null}
              {/* 분류 제목 줄 — 작은 색 점 */}
              <tr>
                <td colSpan={colCount} className="px-3 pb-2 pt-3 text-xs font-semibold tracking-widest text-foreground">
                  <span
                    aria-hidden="true"
                    className="mr-2 inline-block h-2 w-2 rounded-full align-middle"
                    style={{ background: color }}
                  />
                  {CATEGORY_GROUP_HEADING[label]}
                </td>
              </tr>
              {/* 컬럼 헤더 */}
              <tr className="border-y border-border bg-bg text-left text-[0.61rem] uppercase tracking-wide text-muted">
                <th className="whitespace-nowrap bg-bg px-3 py-2 font-semibold max-sm:sticky max-sm:left-0">품목</th>
                <th className="whitespace-nowrap px-3 py-2 font-semibold">규격 (W×H×T)</th>
                {defs.map((d) => (
                  <th key={d.key} className="whitespace-nowrap px-3 py-2 text-center font-semibold">
                    {d.label}
                  </th>
                ))}
              </tr>

              {group.length === 0 ? (
                <tr>
                  <td colSpan={colCount} className="px-3 py-4 text-xs italic text-muted">
                    등록된 제품이 없습니다.
                  </td>
                </tr>
              ) : (
                group.map((row, i) => (
                  <tr
                    key={`${row.slug}-${row.group ?? ""}-${row.typeName}-${i}`}
                    className="border-t border-border hover:bg-surface-hover"
                  >
                    <td className="min-w-[10rem] break-keep bg-surface px-3 py-2 text-foreground max-sm:sticky max-sm:left-0">
                      {row.group ? `[${row.group}] ` : ""}
                      {row.productName} {row.typeName}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2 font-mono text-xs text-muted">
                      {row.size || "-"}
                    </td>
                    {defs.map((d) => {
                      const v = row.attributes[d.key] ?? null;
                      if (d.format === "text") {
                        return (
                          <td key={d.key} className="whitespace-nowrap px-3 py-2 text-center">
                            <span className={isPresent(v) ? "font-semibold text-foreground" : "text-muted"}>
                              {isPresent(v) ? String(v) : "-"}
                            </span>
                          </td>
                        );
                      }
                      return (
                        <td key={d.key} className="px-3 py-2 text-center">
                          <Dot on={isPresent(v)} color={color} />
                        </td>
                      );
                    })}
                  </tr>
                ))
              )}
            </tbody>
          );
        })}
      </table>
    </div>
  );
}
