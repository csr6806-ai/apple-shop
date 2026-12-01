"use client";

import { ArrowUp } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useCartStore } from "@/store/cartStore";

export default function BackToTop() {
  const pathname = usePathname();
  const [show, setShow] = useState(false);
  const cartCount = useCartStore((s) =>
    s.items.reduce((sum, item) => sum + item.quantity, 0),
  );
  const cartOpen = useCartStore((s) => s.isOpen);

  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 480);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!show || cartOpen) return null;

  const onProductDetail = /^\/products\/[^/]+$/.test(pathname);
  const hideBannerPages =
    onProductDetail ||
    pathname.startsWith("/checkout") ||
    pathname.startsWith("/order-complete");
  const liftForCartChip = cartCount > 0 && !hideBannerPages;

  return (
    <button
      type="button"
      aria-label="맨 위로"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      className={`fixed right-4 z-40 flex h-11 w-11 items-center justify-center rounded-full border border-border bg-white text-foreground shadow-md transition hover:bg-warm-beige lg:right-8 ${
        liftForCartChip
          ? "bottom-[max(7.5rem,calc(var(--safe-bottom)+7rem))] lg:bottom-24"
          : "bottom-[max(5.5rem,calc(var(--safe-bottom)+5rem))] lg:bottom-8"
      }`}
    >
      <ArrowUp className="h-4 w-4" />
    </button>
  );
}
