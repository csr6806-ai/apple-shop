import Image from "next/image";
import Link from "next/link";
import { BRAND } from "@/data/brand";
import { formatPrice, products } from "@/data/products";

const recommended = products
  .filter((p) => p.badge === "BEST" || p.badge === "추천")
  .slice(0, 3);

export default function NotFound() {
  return (
    <div className="bg-cream px-4 py-16 sm:px-6 sm:py-20">
      <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
        <p className="text-sm font-semibold tracking-wide text-deep-red">404</p>
        <h1 className="mt-2 text-3xl font-bold text-foreground">
          페이지를 찾을 수 없습니다
        </h1>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-muted">
          주소가 바뀌었거나 잘못 입력된 것 같습니다. {BRAND.name} 인기 상품으로
          다시 시작해 보세요.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-2">
          <Link
            href="/"
            className="inline-flex h-11 items-center rounded-lg bg-deep-red px-5 text-sm font-semibold text-white"
          >
            홈으로
          </Link>
          <Link
            href="/products"
            className="inline-flex h-11 items-center rounded-lg border border-border bg-white px-5 text-sm font-semibold"
          >
            사과 구매
          </Link>
          <Link
            href="/support"
            className="inline-flex h-11 items-center rounded-lg border border-border bg-white px-5 text-sm font-semibold"
          >
            고객센터
          </Link>
          <Link
            href="/gifts"
            className="inline-flex h-11 items-center rounded-lg border border-border bg-white px-5 text-sm font-semibold"
          >
            선물추천
          </Link>
        </div>
      </div>

      {recommended.length > 0 && (
        <div className="mx-auto mt-14 max-w-4xl">
          <h2 className="text-center text-lg font-bold text-foreground">
            지금 인기 사과
          </h2>
          <ul className="mt-6 grid gap-4 sm:grid-cols-3">
            {recommended.map((product) => (
              <li key={product.id}>
                <Link
                  href={`/products/${product.id}`}
                  className="block overflow-hidden border border-border bg-white transition-shadow hover:shadow-md"
                >
                  <div className="relative aspect-[4/3] bg-warm-beige">
                    <Image
                      src={product.image}
                      alt={product.name}
                      fill
                      className="object-cover"
                      sizes="(max-width: 640px) 100vw, 33vw"
                    />
                  </div>
                  <div className="p-3 text-left">
                    <p className="line-clamp-2 text-sm font-semibold text-foreground">
                      {product.name}
                    </p>
                    <p className="mt-1 text-sm font-bold text-deep-red">
                      {formatPrice(product.price)}
                    </p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
