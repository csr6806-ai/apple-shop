"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Heart, LogOut, Menu, ShoppingBag, UserRound, X } from "lucide-react";
import { useEffect, useState } from "react";
import { BRAND, SITE_NAV } from "@/data/brand";
import { useAuth } from "@/contexts/AuthContext";
import { useCartStore } from "@/store/cartStore";
import { useWishlistStore } from "@/store/wishlistStore";

export default function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { isLoggedIn, profile, signOut, loading } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const openCart = useCartStore((s) => s.openCart);
  const itemCount = useCartStore((s) =>
    s.items.reduce((sum, item) => sum + item.quantity, 0),
  );
  const wishCount = useWishlistStore((s) => s.ids.length);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileOpen]);

  const badgeCount = mounted ? itemCount : 0;

  const handleNavClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string,
  ) => {
    setMobileOpen(false);
    if (pathname === "/" && href.startsWith("/#")) {
      e.preventDefault();
      const id = href.slice(2);
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    }
  };

  const handleLogout = async () => {
    setMobileOpen(false);
    await signOut();
    router.push("/");
  };

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-cream/95 backdrop-blur-md safe-pt">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-2 px-4 sm:h-16 sm:px-6">
        <Link
          href="/"
          className="flex min-w-0 items-center gap-2 text-forest-green transition-opacity hover:opacity-80"
          onClick={() => setMobileOpen(false)}
          aria-label={`${BRAND.name} 홈`}
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-deep-red text-sm font-bold text-white">
            {BRAND.mark}
          </span>
          <span className="truncate text-base font-bold tracking-tight sm:text-xl">
            {BRAND.name}
          </span>
        </Link>

        <nav className="hidden items-center gap-5 xl:flex">
          {SITE_NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={(e) => handleNavClick(e, item.href)}
              className="text-sm font-medium text-foreground/80 transition-colors hover:text-deep-red"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-0.5 sm:gap-1">
          {!loading &&
            (isLoggedIn ? (
              <>
                <Link
                  href="/mypage"
                  className="hidden h-11 items-center gap-1.5 rounded-full px-3 text-sm font-medium text-foreground transition-colors hover:bg-warm-beige sm:inline-flex"
                >
                  <UserRound className="h-4 w-4" />
                  <span className="max-w-20 truncate">
                    {profile?.name || "마이페이지"}
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  aria-label="로그아웃"
                  className="hidden h-11 w-11 items-center justify-center rounded-full text-foreground transition-colors hover:bg-warm-beige sm:inline-flex"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </>
            ) : (
              <Link
                href="/login"
                className="hidden h-11 items-center rounded-full px-3 text-sm font-semibold text-forest-green transition-colors hover:bg-warm-beige sm:inline-flex"
              >
                로그인
              </Link>
            ))}

          <Link
            href="/wishlist"
            aria-label="찜 목록"
            className="relative flex h-11 w-11 items-center justify-center rounded-full text-foreground transition-colors hover:bg-warm-beige"
            onClick={() => setMobileOpen(false)}
          >
            <Heart className="h-5 w-5" />
            {mounted && wishCount > 0 && (
              <span className="absolute right-1 top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-forest-green px-1 text-[11px] font-bold text-white">
                {wishCount > 99 ? "99+" : wishCount}
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              openCart();
            }}
            aria-label="장바구니 열기"
            className="relative flex h-11 w-11 items-center justify-center rounded-full text-foreground transition-colors hover:bg-warm-beige"
          >
            <ShoppingBag className="h-5 w-5" />
            {badgeCount > 0 && (
              <span className="absolute right-1 top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-deep-red px-1 text-[11px] font-bold text-white">
                {badgeCount > 99 ? "99+" : badgeCount}
              </span>
            )}
          </button>

          <button
            type="button"
            className="flex h-11 w-11 items-center justify-center rounded-full text-foreground transition-colors hover:bg-warm-beige xl:hidden"
            onClick={() => setMobileOpen((v) => !v)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? "메뉴 닫기" : "메뉴 열기"}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav className="border-t border-border bg-cream px-4 py-3 xl:hidden">
          <ul className="flex flex-col gap-1 pb-[max(0.5rem,var(--safe-bottom))]">
            {SITE_NAV.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={(e) => handleNavClick(e, item.href)}
                  className="block rounded-lg px-3 py-3.5 text-base font-medium text-foreground transition-colors hover:bg-warm-beige active:bg-warm-beige"
                >
                  {item.label}
                </Link>
              </li>
            ))}
            <li className="my-1 border-t border-border" />
            {isLoggedIn ? (
              <>
                <li>
                  <Link
                    href="/mypage"
                    onClick={() => setMobileOpen(false)}
                    className="block rounded-lg px-3 py-3.5 text-base font-medium text-foreground hover:bg-warm-beige"
                  >
                    마이페이지
                  </Link>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="block w-full rounded-lg px-3 py-3.5 text-left text-base font-medium text-foreground hover:bg-warm-beige"
                  >
                    로그아웃
                  </button>
                </li>
              </>
            ) : (
              <>
                <li>
                  <Link
                    href="/login"
                    onClick={() => setMobileOpen(false)}
                    className="block rounded-lg px-3 py-3.5 text-base font-semibold text-forest-green hover:bg-warm-beige"
                  >
                    로그인
                  </Link>
                </li>
                <li>
                  <Link
                    href="/signup"
                    onClick={() => setMobileOpen(false)}
                    className="block rounded-lg px-3 py-3.5 text-base font-medium text-foreground hover:bg-warm-beige"
                  >
                    회원가입
                  </Link>
                </li>
                <li>
                  <Link
                    href="/checkout"
                    onClick={() => setMobileOpen(false)}
                    className="block rounded-lg px-3 py-3.5 text-base font-medium text-deep-red hover:bg-warm-beige"
                  >
                    비회원 구매하기
                  </Link>
                </li>
              </>
            )}
          </ul>
        </nav>
      )}
    </header>
  );
}
