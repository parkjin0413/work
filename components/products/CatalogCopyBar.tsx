"use client";

import { CopyButton } from "@/components/CopyButton";
import { DownloadButton } from "./DownloadButton";

/**
 * 전체 카탈로그를 한 번에 가져가는 버튼 두 개 (페이지 머리 오른쪽에 인쇄 버튼과 함께 둔다).
 *  1) 전체 MD 다운로드 (product.md 원문 묶음 — Claude 디자인 등에 첨부용)
 *  2) catalog.json 복사 (클립보드)
 * 고정 주소 /products/catalog.json 안내는 페이지 맨 아래에 있다.
 */
export function CatalogCopyBar({
  catalogJson,
  catalogMarkdown,
}: {
  catalogJson: string;
  catalogMarkdown: string;
}) {
  return (
    <>
      <DownloadButton
        text={catalogMarkdown}
        filename="강산이엔지_제품정보_전체.md"
        label="전체 MD 다운로드"
      />
      <CopyButton text={catalogJson} label="catalog.json 복사" copiedLabel="복사됨" />
    </>
  );
}
