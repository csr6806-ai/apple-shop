import Link from "next/link";
import { BRAND } from "@/data/brand";

export default function NotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center bg-cream px-4 py-20 text-center">
      <p className="text-sm font-semibold tracking-wide text-deep-red">404</p>
      <h1 className="mt-2 text-3xl font-bold text-foreground">
        페이지를 찾을 수 없습니다
      </h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-muted">
        주소가 바뀌었거나 잘못 입력된 것 같습니다. {BRAND.name} 홈에서 다시
        시작해 보세요.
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
      </div>
    </div>
  );
}
