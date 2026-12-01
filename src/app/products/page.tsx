import type { Metadata } from "next";
import { BRAND } from "@/data/brand";
import ProductCatalog from "@/components/products/ProductCatalog";
import RecentlyViewed from "@/components/products/RecentlyViewed";
import Breadcrumbs from "@/components/ui/Breadcrumbs";

export const metadata: Metadata = {
  title: "사과구매",
  description: `${BRAND.name} 정품·가정용·선물세트 전체 상품`,
};

export default function ProductsPage() {
  return (
    <div className="bg-warm-beige/40 px-4 py-12 sm:px-6 sm:py-16">
      <div className="mx-auto max-w-6xl">
        <Breadcrumbs
          items={[{ label: "홈", href: "/" }, { label: "사과구매" }]}
        />
        <div className="mt-4">
          <ProductCatalog heading="전체 상품 둘러보기" />
        </div>
        <RecentlyViewed />
      </div>
    </div>
  );
}
