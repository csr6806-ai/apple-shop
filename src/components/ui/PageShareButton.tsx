"use client";

import ProductShareButton from "@/components/products/ProductShareButton";

/** 콘텐츠 페이지용 공유 (상품 공유 버튼 재사용) */
export default function PageShareButton({
  title,
  text,
}: {
  title: string;
  text: string;
}) {
  return <ProductShareButton title={title} text={text} />;
}
