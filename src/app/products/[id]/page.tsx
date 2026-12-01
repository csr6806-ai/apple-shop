import Image from "next/image";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { BRAND } from "@/data/brand";
import { formatPrice, getProductById, products } from "@/data/products";
import Breadcrumbs from "@/components/ui/Breadcrumbs";
import ProductDetailTabs from "@/components/products/ProductDetailTabs";
import ProductPurchasePanel from "@/components/products/ProductPurchasePanel";
import ProductShareButton from "@/components/products/ProductShareButton";
import ProductViewTracker from "@/components/products/ProductViewTracker";
import RecentlyViewed from "@/components/products/RecentlyViewed";
import RelatedProducts from "@/components/products/RelatedProducts";

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateStaticParams() {
  return products.map((p) => ({ id: p.id }));
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { id } = await params;
  const product = getProductById(id);
  if (!product) return { title: "상품 없음" };
  return {
    title: product.name,
    description: product.shortDescription,
    openGraph: {
      title: `${product.name} | ${BRAND.name}`,
      description: product.shortDescription,
      images: [{ url: product.image, width: 1200, height: 800 }],
    },
  };
}

export default async function ProductDetailPage({ params }: PageProps) {
  const { id } = await params;
  const product = getProductById(id);
  if (!product) notFound();

  const related = products
    .filter((p) => p.id !== product.id && p.category === product.category)
    .slice(0, 4);

  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
    "https://apple-shop.local";
  const productLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.shortDescription,
    image: product.image.startsWith("http")
      ? product.image
      : `${siteUrl}${product.image}`,
    brand: { "@type": "Brand", name: BRAND.name },
    category: product.category,
    offers: {
      "@type": "Offer",
      priceCurrency: "KRW",
      price: product.price,
      availability: "https://schema.org/InStock",
      url: `${siteUrl}/products/${product.id}`,
    },
  };

  return (
    <div className="bg-cream">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productLd) }}
      />
      <ProductViewTracker productId={product.id} />
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Breadcrumbs
            items={[
              { label: "홈", href: "/" },
              { label: "사과구매", href: "/products" },
              { label: product.name },
            ]}
          />
          <ProductShareButton
            title={product.name}
            text={product.shortDescription}
          />
        </div>

        <div className="mt-6 grid gap-8 lg:grid-cols-2 lg:gap-12">
          <div className="relative aspect-[4/3] overflow-hidden border border-border bg-white">
            <Image
              src={product.image}
              alt={product.name}
              fill
              priority
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 50vw"
            />
            {product.badge && (
              <span
                className={`absolute left-4 top-4 rounded px-2.5 py-1 text-xs font-bold text-white ${
                  product.badge === "BEST" ? "bg-deep-red" : "bg-forest-green"
                }`}
              >
                {product.badge}
              </span>
            )}
          </div>

          <div>
            <p className="text-sm font-semibold text-forest-green">
              {product.category}
            </p>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              {product.name}
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
              {product.shortDescription}
            </p>
            <p className="mt-5 text-2xl font-bold text-deep-red">
              {formatPrice(product.price)}
            </p>

            <dl className="mt-6 grid gap-3 border border-border bg-white p-4 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-xs text-muted">당도</dt>
                <dd className="mt-0.5 font-semibold text-foreground">
                  {product.brix}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted">구성</dt>
                <dd className="mt-0.5 font-semibold text-foreground">
                  {product.size}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted">중량</dt>
                <dd className="mt-0.5 font-semibold text-foreground">
                  {product.weight}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted">배송</dt>
                <dd className="mt-0.5 font-semibold text-foreground">
                  {product.shipping}
                </dd>
              </div>
            </dl>

            <ProductPurchasePanel product={product} />
          </div>
        </div>

        <ProductDetailTabs product={product} />

        <RelatedProducts products={related} />
        <RecentlyViewed excludeId={product.id} />
      </div>
    </div>
  );
}
