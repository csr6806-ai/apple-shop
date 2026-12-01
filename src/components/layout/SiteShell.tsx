"use client";

import { usePathname } from "next/navigation";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";

export default function SiteShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdmin = pathname.startsWith("/admin");

  if (isAdmin) {
    return (
      <main id="main-content" className="flex-1">
        {children}
      </main>
    );
  }

  return (
    <>
      <div className="absolute left-4 top-4 z-[100] flex flex-col gap-1">
        <a
          href="#main-content"
          className="-translate-y-[200%] rounded-lg bg-forest-green px-4 py-2 text-sm font-semibold text-white opacity-0 transition focus:translate-y-0 focus:opacity-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          본문으로 건너뛰기
        </a>
        <a
          href="/#products"
          className="-translate-y-[200%] rounded-lg bg-white px-4 py-2 text-sm font-semibold text-forest-green opacity-0 shadow focus:translate-y-0 focus:opacity-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-forest-green"
        >
          상품 목록으로
        </a>
        <a
          href="/#faq"
          className="-translate-y-[200%] rounded-lg bg-white px-4 py-2 text-sm font-semibold text-forest-green opacity-0 shadow focus:translate-y-0 focus:opacity-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-forest-green"
        >
          FAQ로
        </a>
      </div>
      <Header />
      <main id="main-content" className="flex-1" tabIndex={-1}>
        {children}
      </main>
      <Footer />
    </>
  );
}
